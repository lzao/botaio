import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Zap, Brain, GitBranch, Play } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-green-500" />
            <span className="text-xl font-bold">AgentFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">로그인</Button>
            </Link>
            <Link href="/login">
              <Button>무료로 시작하기</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <h1 className="max-w-3xl text-5xl font-bold tracking-tight">
          코딩 없이
          <br />
          <span className="text-green-500">AI 에이전트</span>를 만드세요
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          드래그 앤 드롭으로 AI 에이전트를 설계하고, 원클릭으로 배포하세요.
          반복 업무를 자동화하고, 고객 응대를 AI에게 맡기세요.
        </p>
        <div className="mt-8 flex gap-4">
          <Link href="/login">
            <Button size="lg" className="h-12 px-8 text-base">
              무료로 시작하기
            </Button>
          </Link>
          <Link href="/agents">
            <Button size="lg" variant="outline" className="h-12 px-8 text-base">
              데모 체험
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="mt-20 grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <Zap className="h-8 w-8 text-green-500" />, title: "트리거", desc: "웹훅, 스케줄, 수동 실행으로 에이전트를 시작" },
            { icon: <Brain className="h-8 w-8 text-purple-500" />, title: "AI 처리", desc: "Claude, GPT 등 최신 AI로 데이터를 분석하고 생성" },
            { icon: <GitBranch className="h-8 w-8 text-amber-500" />, title: "조건 분기", desc: "AI 결과에 따라 다른 경로로 분기" },
            { icon: <Play className="h-8 w-8 text-blue-500" />, title: "액션", desc: "이메일, Slack, API 호출 등 자동 실행" },
          ].map((f) => (
            <div key={f.title} className="flex flex-col items-center gap-3 rounded-xl border p-6">
              {f.icon}
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        &copy; 2026 AgentFlow. All rights reserved.
      </footer>
    </div>
  );
}
