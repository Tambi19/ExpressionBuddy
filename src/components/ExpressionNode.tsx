import React, { useRef, useEffect, useState } from 'react';
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { useExpressionStore, makeOperationNode, makeVariableNode } from '../store/expressionStore';
import type { ExpressionNode, OperationNode, DragData } from '../types';
import { DropSlot } from './DropSlot';

const OP_COLORS: Record<string, string> = {
    '+': '#4ade80',
    '-': '#f87171',
    '*': '#60a5fa',
    '/': '#c084fc',
};
const OP_LABELS: Record<string, string> = {
    '+': '+',
    '-': '−',
    '*': '×',
    '/': '÷',
};
const OP_NAMES: Record<string, string> = {
    '+': 'Add',
    '-': 'Subtract',
    '*': 'Multiply',
    '/': 'Divide',
};

/** Filled child slot — drop on it wraps or replaces */
function FilledSlot({
    parentId,
    slot,
    child,
}: {
    parentId: string;
    slot: 'a' | 'b';
    child: ExpressionNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [isOver, setIsOver] = useState(false);
    const setChild = useExpressionStore((s) => s.setChild);
    const variables = useExpressionStore((s) => s.variables);

    useEffect(() => {
        if (!ref.current) return;
        return dropTargetForElements({
            element: ref.current,
            onDragEnter: () => setIsOver(true),
            onDragLeave: () => setIsOver(false),
            onDrop: ({ source }) => {
                setIsOver(false);
                const data = source.data as DragData;
                if (data.kind === 'palette-operation') {
                    // Wrap the current child inside the new operation's slot A
                    const newNode = makeOperationNode(data.operator);
                    newNode.a = child;
                    setChild(parentId, slot, newNode);
                } else if (data.kind === 'palette-variable') {
                    const v = variables.find((v) => v.id === data.variableId);
                    if (v) setChild(parentId, slot, makeVariableNode(v.name));
                }
            },
        });
    }, [parentId, slot, child, setChild, variables]);

    return (
        <div ref={ref} className={`filled-slot ${isOver ? 'filled-slot-over' : ''}`}>
            <ExpressionNodeView node={child} path={slot} />
        </div>
    );
}

function OperationNodeView({ node }: { node: OperationNode; path: string }) {
    const removeNode = useExpressionStore((s) => s.removeNode);
    const color = OP_COLORS[node.operator] ?? '#94a3b8';

    return (
        <div className="op-node" style={{ '--op-accent': color } as React.CSSProperties}>
            <div className="op-node-header">
                <span className="op-node-badge">{OP_LABELS[node.operator]}</span>
                <span className="op-node-name">{OP_NAMES[node.operator] ?? node.operator}</span>
                <button className="node-remove-btn" onClick={() => removeNode(node.id)}>×</button>
            </div>
            <div className="op-node-slots">
                <div className="slot-wrapper">
                    <span className="slot-label-top">A</span>
                    {node.a
                        ? <FilledSlot parentId={node.id} slot="a" child={node.a} />
                        : <DropSlot parentId={node.id} slot="a" label="A" />}
                </div>
                <div className="op-divider">
                    <span className="op-divider-symbol">{OP_LABELS[node.operator]}</span>
                </div>
                <div className="slot-wrapper">
                    <span className="slot-label-top">B</span>
                    {node.b
                        ? <FilledSlot parentId={node.id} slot="b" child={node.b} />
                        : <DropSlot parentId={node.id} slot="b" label="B" />}
                </div>
            </div>
        </div>
    );
}

function VariableNodeView({ node }: { node: Extract<ExpressionNode, { type: 'variable' }> }) {
    const ref = useRef<HTMLDivElement>(null);
    const removeNode = useExpressionStore((s) => s.removeNode);
    const variables = useExpressionStore((s) => s.variables);
    const variable = variables.find((v) => v.name === node.name);

    useEffect(() => {
        if (!ref.current) return;
        return draggable({
            element: ref.current,
            getInitialData: () => ({ kind: 'node', nodeId: node.id }),
        });
    }, [node.id]);

    return (
        <div className="var-node" ref={ref}>
            <span className="var-node-type-badge">{variable?.type ?? '?'}</span>
            <span className="var-node-name">{node.name}</span>
            <span className="var-node-value">= {variable?.value ?? '?'}</span>
            <button className="node-remove-btn" onClick={() => removeNode(node.id)}>×</button>
        </div>
    );
}

function ValueNodeView({ node }: { node: Extract<ExpressionNode, { type: 'value' }> }) {
    const updateValue = useExpressionStore((s) => s.updateValue);
    const removeNode = useExpressionStore((s) => s.removeNode);

    return (
        <div className="value-node">
            <span className="value-node-icon">#</span>
            <input
                className="value-node-input"
                type="number"
                value={node.value}
                step="any"
                onChange={(e) => updateValue(node.id, parseFloat(e.target.value) || 0)}
            />
            <button className="node-remove-btn" onClick={() => removeNode(node.id)}>×</button>
        </div>
    );
}

export function ExpressionNodeView({ node, path }: { node: ExpressionNode; path: string }) {
    switch (node.type) {
        case 'operation': return <OperationNodeView node={node} path={path} />;
        case 'variable': return <VariableNodeView node={node} />;
        case 'value': return <ValueNodeView node={node} />;
    }
}
