import { create } from 'zustand';
import type { Variable, VariableType, ExpressionNode, OperationNode, Operator } from '../types';

// Simple uuid fallback
const genId = () => Math.random().toString(36).slice(2, 10);

interface ExpressionStore {
    variables: Variable[];
    root: ExpressionNode | null;

    // Variable actions
    addVariable: (name: string, type: VariableType, value: number) => void;
    updateVariable: (id: string, patch: Partial<Pick<Variable, 'name' | 'type' | 'value'>>) => void;
    removeVariable: (id: string) => void;

    // Expression tree actions
    setRoot: (node: ExpressionNode) => void;
    setChild: (parentId: string, slot: 'a' | 'b', node: ExpressionNode) => void;
    updateValue: (nodeId: string, value: number) => void;
    removeNode: (nodeId: string) => void;
    clearExpression: () => void;
}

/** Recursively find a node by id and run a mutator on its parent */
function mapTree(
    node: ExpressionNode | null,
    targetId: string,
    slot: 'a' | 'b',
    replacement: ExpressionNode
): ExpressionNode | null {
    if (!node) return null;
    if (node.type !== 'operation') return node;

    if (node.id === targetId) {
        return { ...node, [slot]: replacement } as OperationNode;
    }
    return {
        ...node,
        a: mapTree(node.a, targetId, slot, replacement),
        b: mapTree(node.b, targetId, slot, replacement),
    } as OperationNode;
}

function updateValueInTree(
    node: ExpressionNode | null,
    targetId: string,
    value: number
): ExpressionNode | null {
    if (!node) return null;
    if (node.id === targetId && node.type === 'value') return { ...node, value };
    if (node.type !== 'operation') return node;
    return {
        ...node,
        a: updateValueInTree(node.a, targetId, value),
        b: updateValueInTree(node.b, targetId, value),
    } as OperationNode;
}

function removeNodeFromTree(
    node: ExpressionNode | null,
    targetId: string
): ExpressionNode | null {
    if (!node) return null;
    if (node.id === targetId) return null;
    if (node.type !== 'operation') return node;
    return {
        ...node,
        a: removeNodeFromTree(node.a, targetId),
        b: removeNodeFromTree(node.b, targetId),
    } as OperationNode;
}

export const useExpressionStore = create<ExpressionStore>((set) => ({
    variables: [],
    root: null,

    addVariable: (name, type, value) =>
        set((s) => ({
            variables: [...s.variables, { id: genId(), name, type, value }],
        })),

    updateVariable: (id, patch) =>
        set((s) => ({
            variables: s.variables.map((v) => (v.id === id ? { ...v, ...patch } : v)),
        })),

    removeVariable: (id) =>
        set((s) => ({ variables: s.variables.filter((v) => v.id !== id) })),

    setRoot: (node) => set({ root: node }),

    setChild: (parentId, slot, node) =>
        set((s) => ({ root: mapTree(s.root, parentId, slot, node) as ExpressionNode })),

    updateValue: (nodeId, value) =>
        set((s) => ({ root: updateValueInTree(s.root, nodeId, value) as ExpressionNode })),

    removeNode: (nodeId) =>
        set((s) => {
            const next = removeNodeFromTree(s.root, nodeId);
            return { root: next };
        }),

    clearExpression: () => set({ root: null }),
}));

// ── Schema serialiser ──────────────────────────────────────────────────────────
import type { NodeSchema, ExpressionSchema } from '../types';

export function serializeNode(node: ExpressionNode | null): NodeSchema | null {
    if (!node) return null;
    switch (node.type) {
        case 'value': return { type: 'value', value: node.value };
        case 'variable': return { type: 'variable', name: node.name };
        case 'operation': return {
            type: 'operation',
            operator: node.operator,
            a: serializeNode(node.a),
            b: serializeNode(node.b),
        };
    }
}

export function buildSchema(
    root: ExpressionNode | null,
    variables: Variable[]
): ExpressionSchema {
    return {
        variables: variables.map(({ name, type, value }) => ({ name, type, value })),
        expression: serializeNode(root),
    };
}

// Helper to create nodes
export function makeOperationNode(op: Operator): OperationNode {
    return { id: genId(), type: 'operation', operator: op, a: null, b: null };
}
export function makeVariableNode(name: string): ExpressionNode {
    return { id: genId(), type: 'variable', name };
}
export function makeValueNode(value = 0): ExpressionNode {
    return { id: genId(), type: 'value', value };
}
