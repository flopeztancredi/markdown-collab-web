import { StatusBadge } from "./StatusBadge";

type Props = {
  status: "idle" | "connecting" | "connected" | "disconnected" | "error";
  error?: string | null;
  onNew: () => void;
};

export function DocumentHeader({ status, error, onNew }: Props) {
  return (
    <header className="topbar">
      <div className="brand">Markdown Collab</div>
      <div className="status">
        <StatusBadge status={status} />
        {error ? <span className="error">{error}</span> : null}
      </div>
      <button className="primary" onClick={onNew}>
        New document
      </button>
    </header>
  );
}
