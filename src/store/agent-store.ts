import { create } from "zustand";
import {
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from "@xyflow/react";
import type { NodeConfig, NodeType } from "@/types/agent";

export interface FlowNodeData {
  label: string;
  nodeType: NodeType;
  config: NodeConfig;
  [key: string]: unknown;
}

export type FlowNode = Node<FlowNodeData>;
export type FlowEdge = Edge;

interface AgentState {
  agentId: string | null;
  agentName: string;
  agentDescription: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedNodeId: string | null;
  isDirty: boolean;

  setAgentMeta: (name: string, description: string) => void;
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: FlowEdge[]) => void;
  onNodesChange: OnNodesChange<FlowNode>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNodeConfig: (nodeId: string, config: NodeConfig) => void;
  updateNodeLabel: (nodeId: string, label: string) => void;
  selectNode: (nodeId: string | null) => void;
  deleteNode: (nodeId: string) => void;
  loadAgent: (
    id: string,
    name: string,
    description: string,
    nodes: FlowNode[],
    edges: FlowEdge[]
  ) => void;
  reset: () => void;
}

let nodeCounter = 0;

const defaultConfigs: Record<NodeType, NodeConfig> = {
  trigger: { type: "manual" },
  llm: {
    provider: "anthropic",
    model: "claude-sonnet-4-20250514",
    systemPrompt: "",
    temperature: 0.7,
    maxTokens: 1024,
  },
  condition: { field: "", operator: "equals", value: "" },
  action: { type: "http_request", method: "POST", url: "" },
};

const nodeLabels: Record<NodeType, string> = {
  trigger: "트리거",
  llm: "AI 처리",
  condition: "조건 분기",
  action: "액션",
};

export const useAgentStore = create<AgentState>((set, get) => ({
  agentId: null,
  agentName: "새 에이전트",
  agentDescription: "",
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isDirty: false,

  setAgentMeta: (name, description) =>
    set({ agentName: name, agentDescription: description, isDirty: true }),

  setNodes: (nodes) => set({ nodes }),

  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
      isDirty: true,
    });
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
      isDirty: true,
    });
  },

  onConnect: (connection) => {
    set({
      edges: addEdge(connection, get().edges),
      isDirty: true,
    });
  },

  addNode: (type, position) => {
    const id = `node_${++nodeCounter}_${Date.now()}`;
    const newNode: FlowNode = {
      id,
      type,
      position,
      data: {
        label: nodeLabels[type],
        nodeType: type,
        config: { ...defaultConfigs[type] },
      },
    };
    set({
      nodes: [...get().nodes, newNode],
      isDirty: true,
    });
  },

  updateNodeConfig: (nodeId, config) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, config } }
          : node
      ),
      isDirty: true,
    });
  },

  updateNodeLabel: (nodeId, label) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, label } }
          : node
      ),
      isDirty: true,
    });
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== nodeId),
      edges: get().edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      ),
      selectedNodeId:
        get().selectedNodeId === nodeId ? null : get().selectedNodeId,
      isDirty: true,
    });
  },

  loadAgent: (id, name, description, nodes, edges) => {
    set({
      agentId: id,
      agentName: name,
      agentDescription: description,
      nodes,
      edges,
      selectedNodeId: null,
      isDirty: false,
    });
  },

  reset: () => {
    nodeCounter = 0;
    set({
      agentId: null,
      agentName: "새 에이전트",
      agentDescription: "",
      nodes: [],
      edges: [],
      selectedNodeId: null,
      isDirty: false,
    });
  },
}));
