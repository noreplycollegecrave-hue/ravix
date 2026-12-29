import { Component } from 'react';
import { RefreshCw, ArrowLeft } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected UI error occurred.',
    };
  }

  componentDidCatch(error, info) {
    // Keep console diagnostic minimal without leaking sensitive state
    console.error('[RAVIX UI ErrorBoundary]', error?.message, info?.componentStack?.slice?.(0, 200));
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-dark bg-mesh flex items-center justify-center p-6">
        <div className="card p-8 max-w-md w-full text-center space-y-5 border border-error/30">
          <img
            src="/ravix-logo.jpg"
            alt="RAVIX"
            className="w-16 h-16 rounded-2xl object-cover mx-auto ring-2 ring-error/40"
          />
          <div>
            <h1 className="text-xl font-bold text-text-primary">Something went wrong</h1>
            <p className="text-sm text-text-muted mt-1">{this.state.message}</p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="btn-primary inline-flex items-center gap-2"
            >
              <RefreshCw size={15} /> Reload Page
            </button>
            <a
              href="/servers"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm border border-border text-text-muted hover:text-text-primary"
            >
              <ArrowLeft size={15} /> Back to Servers
            </a>
          </div>
        </div>
      </div>
    );
  }
}
