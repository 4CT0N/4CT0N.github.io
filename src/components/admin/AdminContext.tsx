"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { useSession } from "next-auth/react";
import { SiteContent } from "@/types/content";
import Toast from "@/components/ui/Toast";

interface AdminContextType {
  isAdmin: boolean;
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  content: SiteContent | null;
  setContent: (c: SiteContent) => void;
  originalContent: SiteContent | null;
  saveChanges: () => Promise<void>;
  cancelChanges: () => void;
  saving: boolean;
  uploadImage: (file: File) => Promise<string | null>;
}

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  editMode: false,
  setEditMode: () => {},
  content: null,
  setContent: () => {},
  originalContent: null,
  saveChanges: async () => {},
  cancelChanges: () => {},
  saving: false,
  uploadImage: async () => null,
});

export function useAdmin() {
  return useContext(AdminContext);
}

export function AdminProvider({
  children,
  initialContent,
}: {
  children: ReactNode;
  initialContent: SiteContent;
}) {
  const { data: session } = useSession();
  const isAdmin = !!session?.user;

  const [editMode, setEditMode] = useState(false);
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [originalContent, setOriginalContent] = useState<SiteContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const saveChanges = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!res.ok) throw new Error("Save failed");
      setOriginalContent(content!);
      setEditMode(false);
      setToast({ message: "Changes saved successfully", type: "success" });
    } catch {
      setToast({ message: "Failed to save changes", type: "error" });
    } finally {
      setSaving(false);
    }
  }, [content]);

  const cancelChanges = useCallback(() => {
    setContent(originalContent!);
    setEditMode(false);
  }, [originalContent]);

  const uploadImage = useCallback(async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json();
        setToast({ message: data.error || "Upload failed", type: "error" });
        return null;
      }
      const data = await res.json();
      setToast({ message: "Image uploaded", type: "success" });
      return data.url;
    } catch {
      setToast({ message: "Upload failed", type: "error" });
      return null;
    }
  }, []);

  return (
    <AdminContext.Provider
      value={{
        isAdmin,
        editMode,
        setEditMode,
        content,
        setContent,
        originalContent,
        saveChanges,
        cancelChanges,
        saving,
        uploadImage,
      }}
    >
      {children}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </AdminContext.Provider>
  );
}
