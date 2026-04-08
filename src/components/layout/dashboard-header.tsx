"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Zap, LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function DashboardHeader() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/agents" className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-green-500" />
          <span className="text-lg font-bold">AgentFlow</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/agents/new/edit">
            <Button size="sm">
              <Plus className="mr-1 h-4 w-4" />
              새 에이전트
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
