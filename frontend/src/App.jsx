import { PromptForm } from './features/prompt/PromptForm';
import { InsightsPanel } from './features/insights/InsightsPanel';

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>InsightFlow</h1>
        <p>AI-powered middleware client for prompt submission and insight review.</p>
      </header>

      <main className="app-grid">
        <PromptForm />
        <InsightsPanel />
      </main>
    </div>
  );
}

export default App;
