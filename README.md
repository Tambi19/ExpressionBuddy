# ∑ ExpressionBuilder

A visual, drag-and-drop **nested mathematical expression builder** built with React, TypeScript, and [Atlassian Pragmatic DnD](https://atlassian.design/components/pragmatic-drag-and-drop/). Define typed variables, compose arithmetic expressions by dragging and dropping, and get a live JSON schema + compiled numeric result.

![ExpressionBuilder screenshot](https://via.placeholder.com/900x500/0c0e14/6e8efb?text=ExpressionBuilder)

---

## Features

- **Typed variables** — define `int` and `float` variables with editable names and values
- **Drag-and-drop expression building** — drag operations (`+`, `−`, `×`, `÷`) and variables onto the canvas
- **Infinite nesting** — drop an operation onto any filled slot to wrap it inside a new expression
- **Live JSON schema** — the expression tree is serialised to a structured JSON schema in real time
- **Compiler** — a pure recursive `evaluate()` resolves the schema to a numeric result instantly
- **Graceful error handling** — incomplete or invalid expressions (e.g. division by zero) surface friendly error messages

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Install & Run

```bash
# Clone the repo / open the project directory
cd product

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## How to Use

### 1 — Define Variables

In the **Variables** panel on the left:

1. Type a **name** (e.g. `x`)
2. Choose a **type** — `int` (whole numbers) or `float` (decimals)
3. Set the initial **value**
4. Click **+ Add**

Variables appear as draggable chips. You can edit the name and value inline at any time.

---

### 2 — Build an Expression

In the **Expression Canvas** (centre):

1. **Drag an operation** (`+`, `−`, `×`, `÷`) from the *Operations* palette onto the drop zone.  
   → An operation node appears with two empty slots: **A** and **B**.

2. **Fill the slots** by dragging:
   - A **variable chip** from the left panel
   - Another **operation** from the palette (creates a nested sub-expression)

3. **Nest freely** — drop any operation onto an *already-filled* slot to wrap the existing child inside a new operation's A slot automatically.

4. You can also drop a **literal value** node into any empty slot and type a number directly in the canvas.

---

### 3 — Read the Output

The **Output** panel on the right updates live:

| Section | What it shows |
|---|---|
| **Result** | The compiled numeric answer (or an error message) |
| **JSON Schema** | The full serialised expression tree + variable metadata |
| **Copy** button | Copies the JSON schema to your clipboard |

---

## JSON Schema Format

The schema produced has this structure:

```json
{
  "variables": [
    { "name": "x", "type": "int",   "value": 5   },
    { "name": "y", "type": "float", "value": 2.5 }
  ],
  "expression": {
    "type": "operation",
    "operator": "+",
    "a": { "type": "variable", "name": "x" },
    "b": {
      "type": "operation",
      "operator": "*",
      "a": { "type": "variable", "name": "y" },
      "b": { "type": "value", "value": 3 }
    }
  }
}
```

### Node types

| `type` | Fields | Description |
|---|---|---|
| `variable` | `name` | References a declared variable by name |
| `value` | `value` | An inline literal number |
| `operation` | `operator`, `a`, `b` | Arithmetic op applied to two child nodes |

**Operators:** `"+"` `"-"` `"*"` `"/"`

---

## Compiler API

You can use the compiler independently to evaluate any valid schema:

```ts
import { compileSchema } from './src/compiler/evaluator';
import type { ExpressionSchema } from './src/types';

const schema: ExpressionSchema = { /* ... */ };

try {
  const result = compileSchema(schema.expression, schema.variables);
  console.log(result); // → number
} catch (e) {
  console.error(e.message); // "Division by zero" | "Variable not found" | etc.
}
```

The compiler is a **pure recursive function** with no side effects — safe to call from any runtime (Node.js, browser, edge workers).

---

## Project Structure

```
src/
├── types.ts                    # Shared TypeScript types
├── compiler/
│   └── evaluator.ts            # compileSchema() — JSON schema → number
├── store/
│   └── expressionStore.ts      # Zustand store + tree mutation helpers + serialiser
└── components/
    ├── VariablePanel.tsx        # Left panel: add / edit / drag variables
    ├── OperationsPalette.tsx    # Draggable +, −, ×, ÷ cards
    ├── ExpressionCanvas.tsx     # Centre canvas with root drop zone
    ├── ExpressionNode.tsx       # Recursive node renderer (OperationNode, VariableNode, ValueNode)
    ├── DropSlot.tsx             # Empty child slot (drop target)
    └── ResultPanel.tsx          # Right panel: result + JSON schema
```

---

## Tech Stack

| Technology | Role |
|---|---|
| [Vite](https://vitejs.dev/) + React + TypeScript | App framework |
| [Atlassian Pragmatic DnD](https://atlassian.design/components/pragmatic-drag-and-drop/) | Drag-and-drop engine |
| [Zustand](https://zustand-demo.pmnd.rs/) | State management |
| Vanilla CSS | Styling (dark-mode design system) |

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server at localhost:5173 |
| `npm run build` | Build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## License

MIT
