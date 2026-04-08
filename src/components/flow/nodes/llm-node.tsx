"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Brain } from "lucide-react";
import type { FlowNodeData } from "@/store/agent-store";

export function LLMNode({ data, selected }: NodeProps & { data: FlowNodeData }) {
  return (
    <div
      className={`rounded-lg border-2 bg-white px-4 py-3 shadow-sm min-w-[160px] ${
        selected ? "border-purple-500 shadow-md" : "border-purple-300"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-purple-400 !bg-white"
      />
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-purple-100">
          <Brain className="h-4 w-4 text-purple-600" />
        </div>
        <div>
          <p className="text-xs font-medium text-purple-600">AI 처리</p>
          <p className="text-sm font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-purple-400 !bg-white"
      />
    </div>
  );
}
