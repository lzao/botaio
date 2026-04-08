"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Play } from "lucide-react";
import type { FlowNodeData } from "@/store/agent-store";

export function ActionNode({ data, selected }: NodeProps & { data: FlowNodeData }) {
  return (
    <div
      className={`rounded-lg border-2 bg-white px-4 py-3 shadow-sm min-w-[160px] ${
        selected ? "border-blue-500 shadow-md" : "border-blue-300"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-blue-400 !bg-white"
      />
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-100">
          <Play className="h-4 w-4 text-blue-600" />
        </div>
        <div>
          <p className="text-xs font-medium text-blue-600">액션</p>
          <p className="text-sm font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-blue-400 !bg-white"
      />
    </div>
  );
}
