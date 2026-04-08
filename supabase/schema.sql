-- AgentFlow Database Schema
-- Run this in your Supabase SQL Editor

-- Agents table
create table if not exists public.agents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null default '새 에이전트',
  description text default '',
  nodes jsonb default '[]'::jsonb,
  edges jsonb default '[]'::jsonb,
  status text default 'draft' check (status in ('draft', 'active', 'paused')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Execution logs table
create table if not exists public.execution_logs (
  id uuid default gen_random_uuid() primary key,
  agent_id uuid references public.agents(id) on delete cascade not null,
  status text default 'running' check (status in ('running', 'completed', 'failed')),
  steps jsonb default '[]'::jsonb,
  error text,
  started_at timestamptz default now(),
  completed_at timestamptz
);

-- Enable RLS
alter table public.agents enable row level security;
alter table public.execution_logs enable row level security;

-- RLS Policies: users can only access their own agents
create policy "Users can view own agents"
  on public.agents for select
  using (auth.uid() = user_id);

create policy "Users can create own agents"
  on public.agents for insert
  with check (auth.uid() = user_id);

create policy "Users can update own agents"
  on public.agents for update
  using (auth.uid() = user_id);

create policy "Users can delete own agents"
  on public.agents for delete
  using (auth.uid() = user_id);

-- RLS for execution logs (through agent ownership)
create policy "Users can view own execution logs"
  on public.execution_logs for select
  using (
    agent_id in (
      select id from public.agents where user_id = auth.uid()
    )
  );

create policy "Users can create execution logs for own agents"
  on public.execution_logs for insert
  with check (
    agent_id in (
      select id from public.agents where user_id = auth.uid()
    )
  );

-- Indexes
create index if not exists idx_agents_user_id on public.agents(user_id);
create index if not exists idx_execution_logs_agent_id on public.execution_logs(agent_id);
