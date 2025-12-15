import { useCallback, useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import { WS_URL } from "../../../lib/env";
import { base64ToUint8Array } from "../../../lib/base64";

type Status = "idle" | "connecting" | "connected" | "disconnected" | "error";

export function useCollaborativeDoc() {
  const docRef = useRef<Y.Doc | null>(null);
  const textRef = useRef<Y.Text | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const suppressSend = useRef(false);
  const textObserverCleanup = useRef<(() => void) | null>(null);
  const updateCleanup = useRef<(() => void) | null>(null);

  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const teardownDoc = useCallback(() => {
    if (textObserverCleanup.current) {
      textObserverCleanup.current();
      textObserverCleanup.current = null;
    }
    if (updateCleanup.current) {
      updateCleanup.current();
      updateCleanup.current = null;
    }
    if (docRef.current) {
      docRef.current.destroy();
    }
    docRef.current = null;
    textRef.current = null;
  }, []);

  const initDoc = useCallback(() => {
    teardownDoc();
    const doc = new Y.Doc();
    const textType = doc.getText("content");

    const updateHandler = (update: Uint8Array) => {
      if (suppressSend.current) {
        return;
      }
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(update);
      }
    };
    doc.on("update", updateHandler);
    updateCleanup.current = () => doc.off("update", updateHandler);

    const textObserver = () => {
      setText(textType.toString());
    };
    textType.observe(textObserver);
    textObserverCleanup.current = () => textType.unobserve(textObserver);

    docRef.current = doc;
    textRef.current = textType;
    setText(textType.toString());
  }, [teardownDoc]);

  useEffect(() => {
    initDoc();
    return () => {
      teardownDoc();
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyInitialState = useCallback(
    (base64: string | null | undefined) => {
      if (!docRef.current || !base64) {
        return;
      }
      try {
        suppressSend.current = true;
        const update = base64ToUint8Array(base64);
        Y.applyUpdate(docRef.current, update);
      } finally {
        suppressSend.current = false;
      }
    },
    []
  );

  const disconnect = useCallback(() => {
    const ws = wsRef.current;
    if (!ws) {
      return;
    }
    ws.onopen = null;
    ws.onmessage = null;
    ws.onerror = null;
    ws.onclose = null;
    if (
      ws.readyState === WebSocket.OPEN ||
      ws.readyState === WebSocket.CONNECTING
    ) {
      ws.close();
    }
    wsRef.current = null;
    setStatus("disconnected");
  }, []);

  const connect = useCallback(
    (documentId: string) => {
      if (!documentId) {
        return;
      }
      disconnect();
      setStatus("connecting");
      setError(null);
      const ws = new WebSocket(`${WS_URL}/documents/${documentId}/ws`);
      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus("connected");
      };
      ws.onerror = () => {
        setStatus("error");
        setError("WebSocket error");
      };
      ws.onclose = () => {
        setStatus("disconnected");
      };
      ws.onmessage = (event: MessageEvent) => {
        if (!docRef.current) {
          return;
        }
        const data =
          event.data instanceof ArrayBuffer
            ? new Uint8Array(event.data)
            : new Uint8Array();
        if (data.byteLength === 0 && typeof event.data === "string") {
          return;
        }
        Y.applyUpdate(docRef.current, data);
      };
    },
    [disconnect]
  );

  const setDocText = useCallback((value: string) => {
    const textType = textRef.current;
    if (!textType) {
      return;
    }
    const current = textType.toString();
    if (current === value) {
      return;
    }
    textType.delete(0, textType.length);
    textType.insert(0, value);
  }, []);

  return {
    text,
    status,
    error,
    setDocText,
    applyInitialState,
    connect,
    disconnect,
    reset: initDoc,
  };
}
