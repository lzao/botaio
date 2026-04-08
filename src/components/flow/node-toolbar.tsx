"use client";

import { Zap, Brain, GitBranch, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAgentStore } from "@/store/agent-store";
import type { NodeType } from "@/types/agent";

const nodeItems: { type: NodeType; label: string; icon: React.ReactNode; color: string }[] = [
  { type: "trigger", label: "트리거", icon: <Zap className="h-4 w-4" />, color: "text-green-600 hover:bg-green-50" },
  { type: "llm", label: "AI 처리", icon: <Brain className="h-4 w-4" />, color: "text-purple-600 hover:bg-purple-50" },
  { type: "condition", label: "조건 분기", icon: <GitBranch className="h-4 w-4" />, color: "text-amber-600 hover:bg-amber-50" },
  { type: "action", label: "액션", icon: <Play className="h-4 w-4" />, color: "text-blue-600 hover:bg-blue-50" },
];

export function NodeToolbar() {
  const addNode = useAgentStore((s) => s.addNode);

  const handleAdd = (type: NodeType) => {
    const x = 250 + Math.random() * 200;
    const y = 100 + Math.random() * 300;
    addNode(type, { x, y });
  };

  return (
    <div className="absolute left-4 top-4 z-10 flex flex-col gap-1 rounded-lg border bg-white p-1.5 shadow-md">
      {nodeItems.map((item) => (
        <Tooltip key={item.type}>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className={`h-9 w-9 ${item.color}`}
                onClick={() => handleAdd(item.type)}
              />
            }
          >
            {item.icon}
          </TooltipTrigger>
          <TooltipContent side="right">{item.label} 추가</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
