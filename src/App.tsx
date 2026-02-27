import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { useEffect } from 'react';
import { VariablePanel } from './components/VariablePanel';
import { ExpressionCanvas } from './components/ExpressionCanvas';
import { ResultPanel } from './components/ResultPanel';

export default function App() {
  // Global drag monitor (extensible for future features)
  useEffect(() => {
    return monitorForElements({
      onDrop() {
        // Global drop events can be handled here if needed
      },
    });
  }, []);

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-icon">∑</span>
          <span className="logo-text">Expression<span className="logo-accent">Builder</span></span>
        </div>
        <p className="app-subtitle">Build nested arithmetic expressions visually, then compile to a result</p>
      </header>

      <div className="app-body">
        <VariablePanel />
        <ExpressionCanvas />
        <ResultPanel />
      </div>
    </div>
  );
}
