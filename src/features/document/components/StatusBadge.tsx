type Props = {
  status: "idle" | "connecting" | "connected" | "disconnected" | "error";
};

const LABELS: Record<Props["status"], string> = {
  idle: "Idle",
  connecting: "Connecting",
  connected: "Live",
  disconnected: "Disconnected",
  error: "Error",
};

export function StatusBadge({ status }: Props) {
  return <span className={`badge ${status}`}>{LABELS[status]}</span>;
}
