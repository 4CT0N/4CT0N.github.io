"use client";

import { useAdmin } from "./AdminContext";

interface EditableTextProps {
  value: string;
  onChange: (value: string) => void;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  multiline?: boolean;
  placeholder?: string;
}

export default function EditableText({
  value,
  onChange,
  as: Tag = "p",
  className = "",
  multiline = false,
  placeholder = "Click to edit...",
}: EditableTextProps) {
  const { editMode } = useAdmin();

  if (!editMode) {
    return <Tag className={className}>{value || placeholder}</Tag>;
  }

  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${className} bg-slate-800/50 border border-cyan-500/30 rounded px-2 py-1 w-full resize-y min-h-[80px] focus:outline-none focus:ring-1 focus:ring-cyan-500`}
        rows={4}
      />
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${className} bg-slate-800/50 border border-cyan-500/30 rounded px-2 py-1 w-full focus:outline-none focus:ring-1 focus:ring-cyan-500`}
    />
  );
}
