import { useRef, useEffect, useState } from 'react';
import { dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { useExpressionStore, makeOperationNode, makeVariableNode } from '../store/expressionStore';
import type { DragData } from '../types';

interface DropSlotProps {
    parentId: string;
    slot: 'a' | 'b';
    label: string;
}

export function DropSlot({ parentId, slot, label }: DropSlotProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [state, setState] = useState<'idle' | 'over'>('idle');
    const variables = useExpressionStore((s) => s.variables);
    const setChild = useExpressionStore((s) => s.setChild);

    useEffect(() => {
        if (!ref.current) return;
        return dropTargetForElements({
            element: ref.current,
            onDragEnter: () => setState('over'),
            onDragLeave: () => setState('idle'),
            onDrop: ({ source }) => {
                setState('idle');
                const data = source.data as DragData;
                if (data.kind === 'palette-operation') {
                    setChild(parentId, slot, makeOperationNode(data.operator));
                } else if (data.kind === 'palette-variable') {
                    const v = variables.find((v) => v.id === data.variableId);
                    if (v) setChild(parentId, slot, makeVariableNode(v.name));
                }
            },
        });
    }, [parentId, slot, variables, setChild]);

    return (
        <div
            ref={ref}
            className={`drop-slot ${state === 'over' ? 'drop-slot-over' : ''}`}
        >
            <span className="drop-slot-label">{label}</span>
            <span className="drop-slot-hint">drop here</span>
        </div>
    );
}
