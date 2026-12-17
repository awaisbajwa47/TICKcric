import { Component } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw, Home, Calendar } from 'lucide-react';

/**
 * Reusable React Error Boundary for page-level and component-level crash isolation.
 * Pass `resetKey` (e.g., location.pathname or stadium.id) to auto-recover on route/data change,
 * or pass `fallback` (ReactNode or render function `({ error, reset }) => ReactNode`) for custom UI.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { fallback, title, message, variant = 'page' } = this.props;

    if (typeof fallback === 'function') {
      return fallback({ error: this.state.error, reset: this.reset });
    }
    if (fallback) {
      return fallback;
    }

    if (variant === 'section') {
      return (
        <div
          role="alert"
          data-testid="section-error-boundary"
          className="rounded-2xl border border-[#F5B942]/40 bg-[#172B25] p-6 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5B942]/15 text-[#F5B942]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-2xl font-bold tracking-wide text-white">
            {title || 'Component Temporarily Unavailable'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#9CA3AF] sm:text-sm">
            {message ||
              'Something unexpected interrupted this section. You can retry without losing your place.'}
          </p>
          <button
            type="button"
            onClick={this.reset}
            className="btn-book-feedback mt-5 inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-5 py-2.5 text-xs font-bold text-[#101820]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>
        </div>
      );
    }

    return (
      <div
        role="alert"
        data-testid="page-error-boundary"
        className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="w-full rounded-3xl border border-[#F5B942]/40 bg-[#172B25] p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5B942]/15 text-[#F5B942]">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-wide text-white">
            {title || 'Something Went Wrong'}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#9CA3AF]">
            {message ||
              'An unexpected error occurred while loading this page. Your saved demo tickets are safe.'}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={this.reset}
              className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-5 py-3 text-sm font-bold text-[#101820]"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </button>
            <Link
              to="/"
              onClick={this.reset}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#35D07F]/50"
            >
              <Home className="h-4 w-4 text-[#35D07F]" />
              Return Home
            </Link>
            <Link
              to="/matches"
              onClick={this.reset}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#35D07F]/50"
            >
              <Calendar className="h-4 w-4 text-[#35D07F]" />
              Browse Matches
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

/**
 * Reusable fallback card for invalid match IDs or missing stadium data.
 */
export function MissingResourceCard({
  title = 'Match Not Found',
  message = 'The fixture or stadium data you requested is unavailable or no longer active.',
  testId = 'missing-resource-card',
}) {
  return (
    <div
      data-testid={testId}
      className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="animate-fade-up w-full rounded-3xl border border-[#213B33] bg-[#172B25] p-8 text-center shadow-2xl sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5B942]/15 text-[#F5B942]">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-4xl font-bold tracking-wide text-white">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#9CA3AF]">{message}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/matches"
            className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-6 py-3 text-sm font-bold text-[#101820]"
          >
            <Calendar className="h-4 w-4" />
            Browse Matches
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#35D07F]/50"
          >
            <Home className="h-4 w-4 text-[#35D07F]" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ErrorBoundary;
