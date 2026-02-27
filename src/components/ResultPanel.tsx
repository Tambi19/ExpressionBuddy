import { useMemo } from 'react';
import { useExpressionStore, buildSchema } from '../store/expressionStore';
import { compileSchema } from '../compiler/evaluator';

export function ResultPanel() {
    const root = useExpressionStore((s) => s.root);
    const variables = useExpressionStore((s) => s.variables);

    const schema = useMemo(() => buildSchema(root, variables), [root, variables]);
    const schemaJson = JSON.stringify(schema, null, 2);

    const result = useMemo(() => {
        try {
            const r = compileSchema(schema.expression, schema.variables);
            return { ok: true, value: r };
        } catch (e: any) {
            return { ok: false, error: e.message };
        }
    }, [schema]);

    const copySchema = () => {
        navigator.clipboard.writeText(schemaJson).catch(() => { });
    };

    return (
        <aside className="panel result-panel">
            <div className="panel-header">
                <span className="panel-icon">📄</span>
                <h2>Output</h2>
            </div>

            {/* Result */}
            <div className={`result-box ${result.ok ? 'result-ok' : 'result-err'}`}>
                <span className="result-label">Result</span>
                {result.ok ? (
                    <span className="result-value">{result.value}</span>
                ) : (
                    <span className="result-error">{result.error}</span>
                )}
            </div>

            {/* JSON Schema */}
            <div className="schema-block">
                <div className="schema-header">
                    <span className="schema-title">JSON Schema</span>
                    <button className="btn-copy" onClick={copySchema}>Copy</button>
                </div>
                <pre className="schema-pre">
                    <code>{schemaJson}</code>
                </pre>
            </div>
        </aside>
    );
}
