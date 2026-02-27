import { useRef, useEffect, useState } from 'react';
import { dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { useExpressionStore, makeOperationNode, makeVariableNode } from '../store/expressionStore';
import { ExpressionNodeView } from './ExpressionNode';
import { OperationsPalette } from './OperationsPalette';

export function ExpressionCanvas() {
    const root = useExpressionStore((s) => s.root);
    const variables = useExpressionStore((s) => s.variables);
    const setRoot = useExpressionStore((s) => s.setRoot);
    const clearExpression = useExpressionStore((s) => s.clearExpression);
    const rootDropRef = useRef<HTMLDivElement>(null);
    const [isOver, setIsOver] = useState(false);

    useEffect(() => {
        if (!rootDropRef.current || root) return;

        return dropTargetForElements({
            element: rootDropRef.current,
            onDragEnter: () => setIsOver(true),
            onDragLeave: () => setIsOver(false),
            onDrop: ({ source }) => {
                setIsOver(false);
                const data = source.data as any;
                if (data.kind === 'palette-operation') {
                    setRoot(makeOperationNode(data.operator));
                } else if (data.kind === 'palette-variable') {
                    const v = variables.find((v) => v.id === data.variableId);
                    if (v) setRoot(makeVariableNode(v.name));
                }
            },
        });
    }, [root, variables, setRoot]);

    return (
        <main className="canvas-panel">
            <div className="canvas-header">
                <h2>Expression Canvas</h2>
                {root && (
                    <button className="btn-clear" onClick={clearExpression}>
                        Clear ✕
                    </button>
                )}
            </div>

            <OperationsPalette />

            <div className="canvas-body">
                {!root ? (
                    <div
                        ref={rootDropRef}
                        className={`drop-root-zone ${isOver ? 'drop-over' : ''}`}
                    >
                        <div className="drop-root-inner">
                            <span className="drop-icon">⬇</span>
                            <p>Drop an operation or variable here to start</p>
                        </div>
                    </div>
                ) : (
                    <div className="expression-tree">
                        <ExpressionNodeView node={root} path="root" />
                    </div>
                )}
            </div>
        </main>
    );
}
