import { useEffect, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import MarkdownIt from "markdown-it";
import { DocumentHeader } from "../components/DocumentHeader";
import { Editor } from "../components/Editor";
import { Preview } from "../components/Preview";
import { useDocumentLoader } from "../hooks/useDocumentLoader";

const md = new MarkdownIt({ breaks: true });

export function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const docId = id ?? searchParams.get("doc") ?? "";

  const {
    title,
    setTitle,
    text,
    status,
    error,
    load,
    create,
    setDocText,
  } = useDocumentLoader();

  const previewHtml = useMemo(() => md.render(text || ""), [text]);

  const handleNew = async () => {
    try {
      const newId = await create();
      navigate(`/documents/${newId}`);
      setSearchParams({});
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!docId) {
      handleNew();
      return;
    }
    load(docId).catch((err) => console.error(err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId]);

  return (
    <div className="App">
      <DocumentHeader status={status} error={error} onNew={handleNew} />
      <main className="layout">
        <section className="pane">
          <div className="pane-header">
            <h2
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setTitle(e.currentTarget.textContent || "Untitled")}
            >
              {title}
            </h2>
          </div>
          <Editor value={text} onChange={setDocText} />
        </section>
        <section className="pane">
          <div className="pane-header">
            <h2>Preview</h2>
          </div>
          <Preview html={previewHtml} />
        </section>
      </main>
    </div>
  );
}
