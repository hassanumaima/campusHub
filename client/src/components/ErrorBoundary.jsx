import { Component } from 'react';

// Catches errors thrown while rendering, so one broken page does not leave a blank screen.
// React only supports this in a class component.
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <section role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="page-title">This page stopped working</h1>
        <p className="mt-3 text-slate-600">Reload it to try again. Anything you already saved is safe.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="btn-primary">
            Reload page
          </button>
          <a href="/" className="btn-secondary">
            Go to Home
          </a>
        </div>
      </section>
    );
  }
}
