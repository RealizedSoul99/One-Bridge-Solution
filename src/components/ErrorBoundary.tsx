import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#081123] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-slate-700 bg-[#0E1A33] rounded-xl p-8">
            <h1 className="font-display text-2xl font-semibold text-white mb-3">
              Service Notice
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              We encountered an issue processing your request. Please refresh the page or return to the home view.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-5 py-2.5 bg-[#D4AF37] text-[#081123] font-semibold text-sm rounded-lg hover:bg-[#E2BE5B] transition-colors cursor-pointer"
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
