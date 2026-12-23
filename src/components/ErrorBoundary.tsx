import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error) {
    console.error('LifePilot ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA] dark:bg-[#141522] p-6">
          <div className="lp-card max-w-md w-full p-6 text-center">
            <h1 className="font-display text-xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
              LifePilot
            </h1>
            <p className="mt-2 text-sm text-[#68697E] dark:text-[#A3A3B8] break-words">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#665BD5] text-white text-sm font-medium hover:bg-[#574CC2] transition-colors cursor-pointer"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
