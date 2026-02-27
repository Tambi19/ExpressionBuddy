import { useRef, useEffect } from 'react';
import { draggable } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import type { Operator } from '../types';

const OPERATIONS: { op: Operator; label: string; desc: string; color: string }[] = [
    { op: '+', label: '+', desc: 'Add', color: '#4ade80' },
    { op: '-', label: '−', desc: 'Subtract', color: '#f87171' },
    { op: '*', label: '×', desc: 'Multiply', color: '#60a5fa' },
    { op: '/', label: '÷', desc: 'Divide', color: '#c084fc' },
];

function OperationCard({ op, label, desc, color }: typeof OPERATIONS[0]) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;
        return draggable({
            element: ref.current,
            getInitialData: () => ({ kind: 'palette-operation', operator: op }),
        });
    }, [op]);

    return (
        <div className="operation-card" ref={ref} style={{ '--op-color': color } as React.CSSProperties}>
            <span className="op-symbol">{label}</span>
            <span className="op-desc">{desc}</span>
        </div>
    );
}

export function OperationsPalette() {
    return (
        <div className="operations-palette">
            <p className="palette-label">Operations</p>
            <div className="operations-grid">
                {OPERATIONS.map((o) => (
                    <OperationCard key={o.op} {...o} />
                ))}
            </div>
            <div className="panel-tip">
                <span className="tip-icon">💡</span>
                Drag operations onto slots
            </div>
        </div>
    );
}
