import { Component, type ReactNode } from "react";

type Props = { onError: () => void; children: ReactNode };

/** Keeps a failed panel download from replacing the whole page. */
export default class PanelBoundary extends Component<
  Props,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
