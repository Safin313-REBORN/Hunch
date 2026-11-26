import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Top-level React error boundary so unexpected render errors show a clean
 * recovery screen instead of a blank page.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Something went wrong.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Hunch render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="wrap" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div className="card" style={{ maxWidth: 620, margin: '0 auto' }}>
            <p className="lab" style={{ margin: '0 0 8px', color: 'var(--cob)' }}>
              Recovery mode
            </p>
            <h1 className="h" style={{ fontSize: 32, marginBottom: 12 }}>
              Something broke on this screen
            </h1>
            <p style={{ margin: '0 0 20px', color: 'var(--stone)' }}>
              {this.state.message}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn p"
                onClick={() => window.location.assign('/')}
              >
                Reload Hunch
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  localStorage.removeItem('hunch_state_v1');
                  window.location.assign('/');
                }}
              >
                Reset local data &amp; reload
              </button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
