import { Navigate, Route, Routes } from "react-router-dom";
import { DocumentPage } from "../features/document/pages/DocumentPage";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/documents" replace />} />
      <Route path="/documents" element={<DocumentPage />} />
      <Route path="/documents/:id" element={<DocumentPage />} />
      <Route path="*" element={<Navigate to="/documents" replace />} />
    </Routes>
  );
}
