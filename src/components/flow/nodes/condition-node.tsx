"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { GitBranch } from "lucide-react";
import type { FlowNodeData } from "@/store/agent-store";

export function ConditionNode({ data, selected }: NodeProps & { data: FlowNodeData }) {
  return (
    <div
      className={`rounded-lg border-2 bg-white px-4 py-3 shadow-sm min-w-[160px] ${
        selected ? "border-amber-500 shadow-md" : "border-amber-300"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-amber-400 !bg-white"
      />
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-100">
          <GitBranch className="h-4 w-4 text-amber-600" />
        </div>
        <div>
          <p className="text-xs font-medium text-amber-600">조건 분기</p>
          <p className="text-sm font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={{ left: "30%" }}
        className="!h-3 !w-3 !border-2 !border-green-400 !bg-white"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={{ left: "70%" }}
        className="!h-3 !w-3 !border-2 !border-red-400 !bg-white"
      />
    </div>
  );
}
