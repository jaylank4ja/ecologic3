import * as React from 'react';

interface Props {
  children?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    (this as any).state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    const state = (this as any).state as State;
    const props = (this as any).props as Props;

    if (state.hasError) {
      let errorMessage = "Something went wrong.";
      
      try {
        const parsed = JSON.parse(state.error?.message || "");
        if (parsed.error && parsed.error.includes("Missing or insufficient permissions")) {
          errorMessage = "You don't have permission to perform this action. Please check your subscription status or role.";
        }
      } catch (e) {
        // Not JSON
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-brand-light">
          <div className="max-w-md w-full glass p-8 rounded-3xl text-center space-y-6">
            <div className="h-20 w-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <span className="text-4xl text-sans font-bold">!</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-brand-dark">Application Error</h2>
            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-brand-dark transition-all"
            >
              Refresh Application
            </button>
          </div>
        </div>
      );
    }

    return props.children;
  }
}
