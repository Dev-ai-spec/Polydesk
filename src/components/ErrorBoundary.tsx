import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Workspace ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0A0B0D] px-6 py-12">
          <div className="max-w-lg w-full bg-white dark:bg-[#17191E] border border-zinc-200 dark:border-[#2B2F39] rounded-xl p-8 surface-25d">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-4">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="text-lg font-semibold font-display text-zinc-900 dark:text-zinc-100">
                Workspace Recovery
              </h1>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6">
              Something interrupted the current view. You can reload the workspace to continue safely.
            </p>
            <div className="bg-zinc-50 dark:bg-[#0E1014] border border-zinc-200 dark:border-[#252832] rounded-lg p-3 mb-6 text-xs font-mono text-zinc-600 dark:text-zinc-400 break-words max-h-32 overflow-auto surface-25d-well">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors whitespace-nowrap surface-25d-btn"
            >
              <RotateCcw className="w-4 h-4" />
              Reload workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
