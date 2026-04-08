"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAgentStore } from "@/store/agent-store";
import type {
  TriggerConfig,
  LLMConfig,
  ConditionConfig,
  ActionConfig,
} from "@/types/agent";

export function NodeConfigPanel() {
  const { nodes, selectedNodeId, selectNode, updateNodeConfig, updateNodeLabel, deleteNode } =
    useAgentStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  if (!selectedNode) return null;

  const { data } = selectedNode;

  return (
    <div className="absolute right-0 top-0 z-10 h-full w-80 border-l bg-white shadow-lg overflow-y-auto">
      <div className="flex items-center justify-between border-b p-4">
        <h3 className="font-semibold">노드 설정</h3>
        <Button variant="ghost" size="icon" onClick={() => selectNode(null)}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <Label>이름</Label>
          <Input
            value={data.label}
            onChange={(e) => updateNodeLabel(selectedNode.id, e.target.value)}
          />
        </div>

        <Separator />

        {data.nodeType === "trigger" && (
          <TriggerConfigForm
            config={data.config as TriggerConfig}
            onChange={(c) => updateNodeConfig(selectedNode.id, c)}
          />
        )}
        {data.nodeType === "llm" && (
          <LLMConfigForm
            config={data.config as LLMConfig}
            onChange={(c) => updateNodeConfig(selectedNode.id, c)}
          />
        )}
        {data.nodeType === "condition" && (
          <ConditionConfigForm
            config={data.config as ConditionConfig}
            onChange={(c) => updateNodeConfig(selectedNode.id, c)}
          />
        )}
        {data.nodeType === "action" && (
          <ActionConfigForm
            config={data.config as ActionConfig}
            onChange={(c) => updateNodeConfig(selectedNode.id, c)}
          />
        )}

        <Separator />

        <Button
          variant="destructive"
          size="sm"
          className="w-full"
          onClick={() => deleteNode(selectedNode.id)}
        >
          노드 삭제
        </Button>
      </div>
    </div>
  );
}

function TriggerConfigForm({
  config,
  onChange,
}: {
  config: TriggerConfig;
  onChange: (c: TriggerConfig) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label>트리거 유형</Label>
        <Select value={config.type} onValueChange={(v) => v && onChange({ ...config, type: v as TriggerConfig["type"] })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="manual">수동 실행</SelectItem>
            <SelectItem value="webhook">웹훅</SelectItem>
            <SelectItem value="schedule">스케줄</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {config.type === "schedule" && (
        <div className="space-y-2">
          <Label>Cron 표현식</Label>
          <Input
            placeholder="*/5 * * * *"
            value={config.schedule ?? ""}
            onChange={(e) => onChange({ ...config, schedule: e.target.value })}
          />
        </div>
      )}
      {config.type === "webhook" && (
        <div className="space-y-2">
          <Label>웹훅 경로</Label>
          <Input
            placeholder="/api/webhook/my-agent"
            value={config.webhookPath ?? ""}
            onChange={(e) => onChange({ ...config, webhookPath: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}

function LLMConfigForm({
  config,
  onChange,
}: {
  config: LLMConfig;
  onChange: (c: LLMConfig) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label>제공자</Label>
        <Select value={config.provider} onValueChange={(v) => v && onChange({ ...config, provider: v as LLMConfig["provider"] })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
            <SelectItem value="openai">OpenAI (GPT)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>모델</Label>
        <Select value={config.model} onValueChange={(v) => v && onChange({ ...config, model: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {config.provider === "anthropic" ? (
              <>
                <SelectItem value="claude-sonnet-4-20250514">Claude Sonnet 4</SelectItem>
                <SelectItem value="claude-haiku-4-5-20251001">Claude Haiku 4.5</SelectItem>
              </>
            ) : (
              <>
                <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
              </>
            )}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>시스템 프롬프트</Label>
        <Textarea
          rows={4}
          placeholder="AI에게 역할과 지시사항을 작성하세요..."
          value={config.systemPrompt}
          onChange={(e) => onChange({ ...config, systemPrompt: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>Temperature ({config.temperature})</Label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={config.temperature}
          onChange={(e) => onChange({ ...config, temperature: parseFloat(e.target.value) })}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label>최대 토큰</Label>
        <Input
          type="number"
          value={config.maxTokens}
          onChange={(e) => onChange({ ...config, maxTokens: parseInt(e.target.value) || 1024 })}
        />
      </div>
    </div>
  );
}

function ConditionConfigForm({
  config,
  onChange,
}: {
  config: ConditionConfig;
  onChange: (c: ConditionConfig) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label>필드</Label>
        <Input
          placeholder="response.sentiment"
          value={config.field}
          onChange={(e) => onChange({ ...config, field: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>연산자</Label>
        <Select value={config.operator} onValueChange={(v) => v && onChange({ ...config, operator: v as ConditionConfig["operator"] })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="equals">같음 (==)</SelectItem>
            <SelectItem value="contains">포함</SelectItem>
            <SelectItem value="gt">크다 (&gt;)</SelectItem>
            <SelectItem value="lt">작다 (&lt;)</SelectItem>
            <SelectItem value="exists">존재함</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>비교 값</Label>
        <Input
          placeholder="positive"
          value={config.value}
          onChange={(e) => onChange({ ...config, value: e.target.value })}
        />
      </div>
    </div>
  );
}

function ActionConfigForm({
  config,
  onChange,
}: {
  config: ActionConfig;
  onChange: (c: ActionConfig) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label>액션 유형</Label>
        <Select value={config.type} onValueChange={(v) => v && onChange({ ...config, type: v as ActionConfig["type"] })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="http_request">HTTP 요청</SelectItem>
            <SelectItem value="send_email">이메일 전송</SelectItem>
            <SelectItem value="send_slack">Slack 전송</SelectItem>
            <SelectItem value="transform_data">데이터 변환</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {config.type === "http_request" && (
        <>
          <div className="space-y-2">
            <Label>HTTP 메서드</Label>
            <Select value={config.method ?? "POST"} onValueChange={(v) => v && onChange({ ...config, method: v as ActionConfig["method"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>URL</Label>
            <Input
              placeholder="https://api.example.com/endpoint"
              value={config.url ?? ""}
              onChange={(e) => onChange({ ...config, url: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Body (JSON)</Label>
            <Textarea
              rows={3}
              placeholder='{"key": "{{previous_output}}"}'
              value={config.body ?? ""}
              onChange={(e) => onChange({ ...config, body: e.target.value })}
            />
          </div>
        </>
      )}
      {config.type === "transform_data" && (
        <div className="space-y-2">
          <Label>변환 템플릿</Label>
          <Textarea
            rows={3}
            placeholder="결과: {{input.text}}"
            value={config.template ?? ""}
            onChange={(e) => onChange({ ...config, template: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
