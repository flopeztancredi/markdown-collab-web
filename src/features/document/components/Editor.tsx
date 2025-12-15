type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function Editor({ value, onChange }: Props) {
  return (
    <textarea
      className="editor"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Start typing..."
    />
  );
}
