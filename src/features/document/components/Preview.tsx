type Props = {
  html: string;
};

export function Preview({ html }: Props) {
  return <div className="preview" dangerouslySetInnerHTML={{ __html: html }} />;
}
