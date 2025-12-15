import { API_URL } from "../../../lib/env";
import type { DocumentResponse } from "./types";

export async function createDocument(
  title: string = "Untitled"
): Promise<DocumentResponse> {
  const res = await fetch(`${API_URL}/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  if (!res.ok) {
    const problem = await res.json().catch(() => ({}));
    const message =
      problem.detail || problem.title || "Failed to create document";
    throw new Error(message);
  }
  return res.json();
}
