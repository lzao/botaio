import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import type {
  AgentNode,
  AgentEdge,
  LLMConfig,
  ConditionConfig,
  ActionConfig,
  ExecutionStep,
} from "@/types/agent";
import type { FlowNode } from "@/store/agent-store";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: agent } = await supabase
    .from("agents")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  try {
    const result = await executeAgent(agent.nodes, agent.edges);
    return NextResponse.json({ success: true, steps: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function executeAgent(nodes: FlowNode[], edges: AgentEdge[]) {
  const steps: ExecutionStep[] = [];
  const outputs = new Map<string, unknown>();

  // Find trigger node (entry point)
  const triggerNode = nodes.find(
    (n) => n.data?.nodeType === "trigger" || n.type === "trigger"
  );
  if (!triggerNode) throw new Error("트리거 노드가 없습니다");

  // BFS execution
  const queue: string[] = [triggerNode.id];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);

    const node = nodes.find((n) => n.id === nodeId);
    if (!node) continue;

    const nodeType = node.data?.nodeType ?? node.type;
    const config = node.data?.config;
    const startedAt = new Date().toISOString();

    // Gather inputs from parent nodes
    const parentEdges = edges.filter((e) => e.target === nodeId);
    const input = parentEdges.length > 0
      ? Object.fromEntries(parentEdges.map((e) => [e.source, outputs.get(e.source)]))
      : {};

    try {
      let output: unknown = null;

      switch (nodeType) {
        case "trigger":
          output = { triggered: true, timestamp: startedAt };
          break;

        case "llm":
          output = await executeLLM(config as LLMConfig, input);
          break;

        case "condition":
          output = evaluateCondition(config as ConditionConfig, input);
          break;

        case "action":
          output = await executeAction(config as ActionConfig, input);
          break;
      }

      outputs.set(nodeId, output);
      steps.push({
        node_id: nodeId,
        node_type: nodeType as AgentNode["type"],
        input,
        output,
        started_at: startedAt,
        completed_at: new Date().toISOString(),
        status: "success",
      });

      // Find next nodes
      const outEdges = edges.filter((e) => e.source === nodeId);
      for (const edge of outEdges) {
        // For condition nodes, only follow the matching branch
        if (nodeType === "condition") {
          const condResult = output as boolean;
          if (
            (edge.sourceHandle === "true" && condResult) ||
            (edge.sourceHandle === "false" && !condResult) ||
            !edge.sourceHandle
          ) {
            queue.push(edge.target);
          }
        } else {
          queue.push(edge.target);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      steps.push({
        node_id: nodeId,
        node_type: nodeType as AgentNode["type"],
        input,
        output: null,
        started_at: startedAt,
        completed_at: new Date().toISOString(),
        status: "error",
        error: message,
      });
      break;
    }
  }

  return steps;
}

async function executeLLM(config: LLMConfig, input: unknown) {
  const model =
    config.provider === "anthropic"
      ? anthropic(config.model)
      : openai(config.model);

  const { text } = await generateText({
    model,
    system: config.systemPrompt,
    prompt: JSON.stringify(input),
    temperature: config.temperature,
    maxOutputTokens: config.maxTokens,
  });

  return { text };
}

function evaluateCondition(config: ConditionConfig, input: unknown): boolean {
  const value = getNestedValue(input, config.field);

  switch (config.operator) {
    case "equals":
      return String(value) === config.value;
    case "contains":
      return String(value).includes(config.value);
    case "gt":
      return Number(value) > Number(config.value);
    case "lt":
      return Number(value) < Number(config.value);
    case "exists":
      return value !== undefined && value !== null;
    default:
      return false;
  }
}

function getNestedValue(obj: unknown, path: string): unknown {
  return path.split(".").reduce((current: unknown, key: string) => {
    if (current && typeof current === "object" && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

async function executeAction(config: ActionConfig, input: unknown) {
  switch (config.type) {
    case "http_request": {
      const body = config.body
        ? interpolateTemplate(config.body, input)
        : JSON.stringify(input);

      const res = await fetch(config.url!, {
        method: config.method ?? "POST",
        headers: {
          "Content-Type": "application/json",
          ...config.headers,
        },
        body: config.method !== "GET" ? body : undefined,
      });

      const responseText = await res.text();
      try {
        return JSON.parse(responseText);
      } catch {
        return { response: responseText, status: res.status };
      }
    }

    case "transform_data": {
      return { result: interpolateTemplate(config.template ?? "", input) };
    }

    case "send_email":
    case "send_slack":
      return { status: "not_implemented", message: `${config.type} is not yet configured` };

    default:
      return { status: "unknown_action" };
  }
}

function interpolateTemplate(template: string, data: unknown): string {
  return template.replace(/\{\{(.+?)\}\}/g, (_match, path: string) => {
    const value = getNestedValue(data, path.trim());
    return value !== undefined ? String(value) : "";
  });
}
