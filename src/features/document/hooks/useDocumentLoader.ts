import { useCallback, useState } from "react";
import { createDocument } from "../api/createDocument";
import { getDocument } from "../api/getDocument";
import { useCollaborativeDoc } from "./useCollaborativeDoc";

export function useDocumentLoader() {
  const collab = useCollaborativeDoc();
  const [title, setTitle] = useState<string>("Untitled");
  const [loading, setLoading] = useState<boolean>(false);

  const load = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const doc = await getDocument(id);
        setTitle(doc.title || "Untitled");
        collab.applyInitialState(doc.content || "");
        collab.connect(id);
      } finally {
        setLoading(false);
      }
    },
    [collab]
  );

  const create = useCallback(async () => {
    setLoading(true);
    try {
      const doc = await createDocument("Untitled");
      setTitle(doc.title || "Untitled");
      collab.reset();
      collab.applyInitialState(doc.content || "");
      collab.connect(doc.id);
      return doc.id;
    } finally {
      setLoading(false);
    }
  }, [collab]);

  return {
    title,
    setTitle,
    loading,
    ...collab,
    load,
    create,
  };
}
