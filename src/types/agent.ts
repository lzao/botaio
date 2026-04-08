export type NodeType = "trigger" | "llm" | "condition" | "action";

export interface TriggerConfig {
  type: "manual" | "webhook" | "schedule";
  schedule?: string; // cron expression
  webhookPath?: string;
}

export interface LLMConfig {
  provider: "anthropic" | "openai";
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
}

export interface ConditionConfig {
  field: string;
  operator: "equals" | "contains" | "gt" | "lt" | "exists";
  value: string;
}

export interface ActionConfig {
  type: "http_request" | "send_email" | "send_slack" | "transform_data";
  url?: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, string>;
  body?: string;
  template?: string;
}

export type NodeConfig = TriggerConfig | LLMConfig | ConditionConfig | ActionConfig;

export interface AgentNode {
  id: string;
  type: NodeType;
  label: string;
  config: NodeConfig;
  position: { x: number; y: number };
}

export interface AgentEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  label?: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  nodes: AgentNode[];
  edges: AgentEdge[];
  status: "draft" | "active" | "paused";
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface ExecutionLog {
  id: string;
  agent_id: string;
  status: "running" | "completed" | "failed";
  started_at: string;
  completed_at?: string;
  steps: ExecutionStep[];
  error?: string;
}

export interface ExecutionStep {
  node_id: string;
  node_type: NodeType;
  input: unknown;
  output: unknown;
  started_at: string;
  completed_at: string;
  status: "success" | "error";
  error?: string;
}
