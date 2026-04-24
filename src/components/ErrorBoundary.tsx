import React, { ReactNode, useState } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

export function ErrorBoundary({ children }: ErrorBoundaryProps) {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  React.useEffect(() => {
    const errorHandler = (event: ErrorEvent) => {
      setHasError(true);
      setError(event.error);
    };

    const unhandledRejectionHandler = (event: PromiseRejectionEvent) => {
      setHasError(true);
      setError(new Error(event.reason?.message || String(event.reason)));
    };

    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', unhandledRejectionHandler);

    return () => {
      window.removeEventListener('error', errorHandler);
      window.removeEventListener('unhandledrejection', unhandledRejectionHandler);
    };
  }, []);

  if (hasError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-netflix-black">
        <div className="max-w-md rounded-lg border border-netflix-red/30 bg-black/80 p-8 text-center">
          <h1 className="mb-4 text-2xl font-bold text-netflix-red">Oops! Something went wrong</h1>
          <p className="mb-6 text-gray-300">{error?.message || 'An unexpected error occurred'}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded bg-netflix-red px-6 py-2 font-bold text-black hover:bg-netflix-red/80 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
