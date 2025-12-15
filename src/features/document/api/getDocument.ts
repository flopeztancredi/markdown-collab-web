import { API_URL } from "../../../lib/env";
import type { DocumentResponse } from "./types";

export async function getDocument(id: string): Promise<DocumentResponse> {
  const res = await fetch(`${API_URL}/documents/${id}`);
  if (!res.ok) {
    const problem = await res.json().catch(() => ({}));
    const message = problem.detail || problem.title || "Failed to fetch document";
    throw new Error(message);
  }
  return res.json();
}
