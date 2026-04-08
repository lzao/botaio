"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Save, ArrowLeft, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FlowEditor } from "@/components/flow/flow-editor";
import { useAgentStore } from "@/store/agent-store";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function AgentEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    agentName,
    agentDescription,
    nodes,
    edges,
    isDirty,
    setAgentMeta,
    loadAgent,
    reset,
  } = useAgentStore();
  const [saving, setSaving] = useState(false);
  const isNew = id === "new";

  useEffect(() => {
    if (isNew) {
      reset();
      return;
    }

    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("agents")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        loadAgent(data.id, data.name, data.description, data.nodes, data.edges);
      }
    };
    load();
  }, [id, isNew, loadAgent, reset]);

  const handleSave = async () => {
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("로그인이 필요합니다");
      setSaving(false);
      return;
    }

    const agentData = {
      name: agentName,
      description: agentDescription,
      nodes,
      edges,
      status: "draft" as const,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    if (isNew) {
      const { data, error } = await supabase
        .from("agents")
        .insert(agentData)
        .select()
        .single();

      if (error) {
        toast.error("저장 실패: " + error.message);
      } else if (data) {
        toast.success("에이전트가 생성되었습니다");
        router.push(`/agents/${data.id}/edit`);
      }
    } else {
      const { error } = await supabase
        .from("agents")
        .update(agentData)
        .eq("id", id);

      if (error) {
        toast.error("저장 실패: " + error.message);
      } else {
        toast.success("저장되었습니다");
      }
    }

    setSaving(false);
  };

  const handleExecute = async () => {
    if (isNew) {
      toast.error("먼저 에이전트를 저장해주세요");
      return;
    }

    try {
      const res = await fetch(`/api/agents/${id}/execute`, { method: "POST" });
      const result = await res.json();
      if (res.ok) {
        toast.success("에이전트가 실행되었습니다");
        console.log("Execution result:", result);
      } else {
        toast.error("실행 실패: " + result.error);
      }
    } catch {
      toast.error("실행 중 오류가 발생했습니다");
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-3 border-b bg-white px-4 py-2">
        <Button variant="ghost" size="icon" onClick={() => router.push("/agents")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Input
          value={agentName}
          onChange={(e) => setAgentMeta(e.target.value, agentDescription)}
          className="max-w-xs border-none text-lg font-semibold shadow-none focus-visible:ring-0"
          placeholder="에이전트 이름"
        />
        <Input
          value={agentDescription}
          onChange={(e) => setAgentMeta(agentName, e.target.value)}
          className="max-w-sm border-none text-sm text-muted-foreground shadow-none focus-visible:ring-0"
          placeholder="설명을 입력하세요..."
        />
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExecute}
            disabled={isNew}
          >
            <PlayCircle className="mr-1 h-4 w-4" />
            실행
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving || !isDirty}>
            <Save className="mr-1 h-4 w-4" />
            {saving ? "저장 중..." : "저장"}
          </Button>
        </div>
      </div>

      {/* Flow editor */}
      <div className="flex-1">
        <FlowEditor />
      </div>
    </div>
  );
}
