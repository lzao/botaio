"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Zap } from "lucide-react";
import type { FlowNodeData } from "@/store/agent-store";

export function TriggerNode({ data, selected }: NodeProps & { data: FlowNodeData }) {
  return (
    <div
      className={`rounded-lg border-2 bg-white px-4 py-3 shadow-sm min-w-[160px] ${
        selected ? "border-green-500 shadow-md" : "border-green-300"
      }`}
    >
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-green-100">
          <Zap className="h-4 w-4 text-green-600" />
        </div>
        <div>
          <p className="text-xs font-medium text-green-600">트리거</p>
          <p className="text-sm font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-green-400 !bg-white"
      />
    </div>
  );
}
