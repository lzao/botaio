import { TriggerNode } from "./trigger-node";
import { LLMNode } from "./llm-node";
import { ConditionNode } from "./condition-node";
import { ActionNode } from "./action-node";

export const nodeTypes = {
  trigger: TriggerNode,
  llm: LLMNode,
  condition: ConditionNode,
  action: ActionNode,
};
