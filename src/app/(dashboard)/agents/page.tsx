"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Zap, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import type { Agent } from "@/types/agent";

const statusLabels: Record<Agent["status"], string> = {
  draft: "초안",
  active: "활성",
  paused: "일시중지",
};

const statusColors: Record<Agent["status"], string> = {
  draft: "bg-gray-100 text-gray-700",
  active: "bg-green-100 text-green-700",
  paused: "bg-yellow-100 text-yellow-700",
};

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("agents")
      .select("*")
      .order("updated_at", { ascending: false });
    setAgents(data ?? []);
    setLoading(false);
  };

  const deleteAgent = async (id: string) => {
    const supabase = createClient();
    await supabase.from("agents").delete().eq("id", id);
    setAgents((prev) => prev.filter((a) => a.id !== id));
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">내 에이전트</h1>
          <p className="text-sm text-muted-foreground">
            AI 에이전트를 만들고 관리하세요
          </p>
        </div>
        <Link href="/agents/new/edit">
          <Button>
            <Plus className="mr-1 h-4 w-4" />
            새 에이전트
          </Button>
        </Link>
      </div>

      {agents.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16">
          <Zap className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">아직 에이전트가 없습니다</h3>
          <p className="mb-6 text-sm text-muted-foreground">
            첫 번째 AI 에이전트를 만들어보세요!
          </p>
          <Link href="/agents/new/edit">
            <Button>
              <Plus className="mr-1 h-4 w-4" />
              에이전트 만들기
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id} className="group relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base">{agent.name}</CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {agent.description || "설명 없음"}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon" className="h-8 w-8" />}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        render={<Link href={`/agents/${agent.id}/edit`} />}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        편집
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteAgent(agent.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        삭제
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className={statusColors[agent.status]}>
                    {statusLabels[agent.status]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    노드 {agent.nodes?.length ?? 0}개
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
