import React, { useRef, useEffect } from 'react';
import { draggable } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { useExpressionStore } from '../store/expressionStore';
import type { Variable, VariableType } from '../types';

function VariableChip({ variable }: { variable: Variable }) {
    const ref = useRef<HTMLDivElement>(null);
    const removeVariable = useExpressionStore((s) => s.removeVariable);
    const updateVariable = useExpressionStore((s) => s.updateVariable);

    useEffect(() => {
        if (!ref.current) return;
        return draggable({
            element: ref.current,
            getInitialData: () => ({ kind: 'palette-variable', variableId: variable.id }),
        });
    }, [variable.id]);

    return (
        <div className="variable-chip" ref={ref}>
            <span className="var-type-badge">{variable.type}</span>
            <input
                className="var-name-input"
                value={variable.name}
                onChange={(e) => updateVariable(variable.id, { name: e.target.value })}
                onClick={(e) => e.stopPropagation()}
            />
            <span className="var-equals">=</span>
            <input
                className="var-value-input"
                type="number"
                value={variable.value}
                step={variable.type === 'float' ? 0.1 : 1}
                onChange={(e) => {
                    const raw = parseFloat(e.target.value);
                    updateVariable(variable.id, {
                        value: variable.type === 'int' ? Math.trunc(raw) : raw,
                    });
                }}
                onClick={(e) => e.stopPropagation()}
            />
            <button
                className="var-remove-btn"
                onClick={() => removeVariable(variable.id)}
                title="Remove variable"
            >
                ×
            </button>
        </div>
    );
}

export function VariablePanel() {
    const [name, setName] = React.useState('x');
    const [type, setType] = React.useState<VariableType>('int');
    const [value, setValue] = React.useState(0);
    const variables = useExpressionStore((s) => s.variables);
    const addVariable = useExpressionStore((s) => s.addVariable);

    const handleAdd = () => {
        const n = name.trim();
        if (!n) return;
        addVariable(n, type, value);
        setName(String.fromCharCode((name.charCodeAt(0)) + 1) || 'a');
        setValue(0);
    };

    return (
        <aside className="panel variable-panel">
            <div className="panel-header">
                <span className="panel-icon">𝑥</span>
                <h2>Variables</h2>
            </div>

            <div className="add-variable-form">
                <input
                    className="form-input"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <select
                    className="form-select"
                    value={type}
                    onChange={(e) => setType(e.target.value as VariableType)}
                >
                    <option value="int">int</option>
                    <option value="float">float</option>
                </select>
                <input
                    className="form-input"
                    type="number"
                    placeholder="Value"
                    value={value}
                    step={type === 'float' ? 0.1 : 1}
                    onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <button className="btn-add" onClick={handleAdd}>+ Add</button>
            </div>

            <div className="variable-list">
                {variables.length === 0 && (
                    <p className="empty-hint">No variables yet. Add one above.</p>
                )}
                {variables.map((v) => (
                    <VariableChip key={v.id} variable={v} />
                ))}
            </div>

            <div className="panel-tip">
                <span className="tip-icon">💡</span>
                Drag variables onto the canvas
            </div>
        </aside>
    );
}
