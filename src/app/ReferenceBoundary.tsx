import { Component, type ReactNode } from 'react';

export class ReferenceBoundary extends Component<
  { children: ReactNode; message?: string },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  private focusHeading = (heading: HTMLHeadingElement | null) => {
    heading?.focus({ preventScroll: true });
  };

  override render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div role="alert">
        <h1 ref={this.focusHeading} tabIndex={-1}>
          {this.props.message ?? 'Не удалось открыть справку'}
        </h1>
        <button
          className="button"
          type="button"
          onClick={() => window.location.reload()}
        >
          Обновить страницу
        </button>
      </div>
    );
  }
}
