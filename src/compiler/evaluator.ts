import type { ExpressionNode, NodeSchema, Variable, Operator } from '../types';

function applyOp(op: Operator, a: number, b: number): number {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/':
            if (b === 0) throw new Error('Division by zero');
            return a / b;
    }
}

/** Evaluate a live ExpressionNode tree */
export function evaluate(node: ExpressionNode | null, variables: Variable[]): number {
    if (!node) throw new Error('Incomplete expression');

    switch (node.type) {
        case 'value':
            return node.value;

        case 'variable': {
            const v = variables.find(v => v.name === node.name);
            if (!v) throw new Error(`Variable "${node.name}" not found`);
            return v.type === 'int' ? Math.trunc(v.value) : v.value;
        }

        case 'operation': {
            const a = evaluate(node.a, variables);
            const b = evaluate(node.b, variables);
            return applyOp(node.operator, a, b);
        }
    }
}

/** Evaluate a serialised NodeSchema (compiler entry point) */
export function compileSchema(
    schema: NodeSchema | null,
    vars: { name: string; value: number; type: 'int' | 'float' }[]
): number {
    if (!schema) throw new Error('No expression');

    switch (schema.type) {
        case 'value':
            return schema.value;

        case 'variable': {
            const v = vars.find(v => v.name === schema.name);
            if (!v) throw new Error(`Variable "${schema.name}" not found`);
            return v.type === 'int' ? Math.trunc(v.value) : v.value;
        }

        case 'operation': {
            const a = compileSchema(schema.a, vars);
            const b = compileSchema(schema.b, vars);
            return applyOp(schema.operator, a, b);
        }
    }
}
