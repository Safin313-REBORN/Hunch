import { useEffect, useRef, useState } from 'react';
import { answerHunchQuestion } from '../engine/assistant';
import { useHunchStore } from '../store/useHunchStore';
import './HunchHelper.css';

interface ChatMessage {
  id: number;
  role: 'user' | 'helper';
  text: string;
}

export function HunchHelper() {
  const { experiments, activeExperimentId } = useHunchStore();
  const activeExperiment =
    experiments.find((e) => e.id === activeExperimentId) ?? experiments[0];

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([
    'Explain my verdict',
    'How is % sure computed?',
    'What is a p-value?',
    'What if I miss a day?',
  ]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'helper',
      text: 'Hi! I’m Hunch Helper — a local, rule-based guide (no AI, nothing leaves your browser). Ask me about your experiment, stats, or schedule.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const ask = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const reply = answerHunchQuestion(trimmed, { experiment: activeExperiment });
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: 'user', text: trimmed },
      { id: Date.now() + 1, role: 'helper', text: reply.text },
    ]);
    setSuggestions(reply.suggestions);
    setInput('');
  };

  return (
    <div className="hh-root no-print">
      {open && (
        <section
          className="hh-panel"
          role="dialog"
          aria-label="Hunch Helper chat"
        >
          <header className="hh-head">
            <div>
              <span className="h" style={{ fontSize: 20 }}>
                Hunch Helper
              </span>
              <p className="lab" style={{ margin: 0, fontSize: 11, color: 'var(--stone)' }}>
                Rule-based guide · no AI · local
              </p>
            </div>
            <button
              type="button"
              className="hh-close"
              aria-label="Close Hunch Helper"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </header>

          {activeExperiment && (
            <div className="hh-ctx">
              <span className="lab" style={{ fontSize: 11, color: 'var(--cob)' }}>
                Active experiment:
              </span>{' '}
              <span>{activeExperiment.question}</span>
            </div>
          )}

          <div className="hh-log" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`hh-msg ${m.role}`}>
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="hh-chips" aria-label="Suggested questions">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="hh-chip"
                onClick={() => ask(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <form
            className="hh-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <label htmlFor="hh-input" className="sr-only">
              Ask a question about Hunch
            </label>
            <input
              ref={inputRef}
              id="hh-input"
              className="hh-input"
              value={input}
              placeholder="Ask about verdict, p-value, schedule..."
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn sm p">
              Ask
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="btn p hh-fab"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'Close helper' : 'Ask Hunch'}
      </button>
    </div>
  );
}
