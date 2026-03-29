"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import { v4 as uuidv4 } from "uuid";

export default function About() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const updateSummary = (value: string) => {
    setContent({ ...content, about: { ...content.about, summary: value } });
  };

  const updateHighlight = (index: number, value: string) => {
    const highlights = [...content.about.highlights];
    highlights[index] = value;
    setContent({ ...content, about: { ...content.about, highlights } });
  };

  const addHighlight = () => {
    setContent({
      ...content,
      about: { ...content.about, highlights: [...content.about.highlights, "New highlight"] },
    });
  };

  const removeHighlight = (index: number) => {
    const highlights = content.about.highlights.filter((_, i) => i !== index);
    setContent({ ...content, about: { ...content.about, highlights } });
  };

  return (
    <section id="about" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
            About Me
          </h2>
          <div className="h-1 w-12 bg-cyan-500 rounded mb-8" />

          <EditableText
            value={content.about.summary}
            onChange={updateSummary}
            as="p"
            className="text-slate-300 text-lg leading-relaxed mb-8"
            multiline
          />

          <ul className="space-y-3">
            {content.about.highlights.map((h, i) => (
              <li key={`highlight-${i}`} className="flex items-start gap-3 group">
                <svg
                  className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="flex-1">
                  <EditableText
                    value={h}
                    onChange={(v) => updateHighlight(i, v)}
                    as="span"
                    className="text-slate-400"
                  />
                </div>
                {editMode && (
                  <button
                    onClick={() => removeHighlight(i)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity p-1"
                    title="Remove"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </li>
            ))}
          </ul>

          {editMode && (
            <button
              onClick={addHighlight}
              className="mt-4 text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add highlight
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
