import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: '#faf7f2',
            color: '#1f1915',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          <div style={{ maxWidth: 460, textAlign: 'center', background: '#fff', border: '1px solid #e4dbd0', padding: 36 }}>
            <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, marginBottom: 10 }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: 13.5, color: '#5c5248', marginBottom: 20 }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              style={{
                background: '#1d1713',
                color: '#faf6ef',
                border: 'none',
                padding: '12px 24px',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
