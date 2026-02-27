export type VariableType = 'int' | 'float';

export interface Variable {
  id: string;
  name: string;
  type: VariableType;
  value: number;
}

// ── Node Types ────────────────────────────────────────────────────────────────

export interface VariableNode {
  id: string;
  type: 'variable';
  name: string; // references Variable.name
}

export interface ValueNode {
  id: string;
  type: 'value';
  value: number;
}

export type Operator = '+' | '-' | '*' | '/';

export interface OperationNode {
  id: string;
  type: 'operation';
  operator: Operator;
  a: ExpressionNode | null;
  b: ExpressionNode | null;
}

export type ExpressionNode = VariableNode | ValueNode | OperationNode;

// ── JSON Schema ───────────────────────────────────────────────────────────────

// Serialised form (no internal IDs, pure data)
export type NodeSchema =
  | { type: 'variable'; name: string }
  | { type: 'value'; value: number }
  | { type: 'operation'; operator: Operator; a: NodeSchema | null; b: NodeSchema | null };

export interface ExpressionSchema {
  variables: { name: string; type: VariableType; value: number }[];
  expression: NodeSchema | null;
}

// ── Drag-and-drop payload types ───────────────────────────────────────────────

export type DragData =
  | { kind: 'palette-operation'; operator: Operator }
  | { kind: 'palette-variable'; variableId: string }
  | { kind: 'node'; nodeId: string };
