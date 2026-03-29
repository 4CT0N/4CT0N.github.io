"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import { Technology } from "@/types/content";
import { v4 as uuidv4 } from "uuid";

export default function Technologies() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const updateTech = (id: string, field: keyof Technology, value: string) => {
    setContent({
      ...content,
      technologies: content.technologies.map((t) =>
        t.id === id ? { ...t, [field]: value } : t
      ),
    });
  };

  const addTech = () => {
    const newTech: Technology = {
      id: uuidv4(),
      name: "New Technology",
      category: "Other",
      order: content.technologies.length + 1,
    };
    setContent({ ...content, technologies: [...content.technologies, newTech] });
  };

  const removeTech = (id: string) => {
    setContent({
      ...content,
      technologies: content.technologies.filter((t) => t.id !== id),
    });
  };

  const sorted = [...content.technologies].sort((a, b) => a.order - b.order);

  return (
    <section id="technologies" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
          Technologies & Tools
        </h2>
        <div className="h-1 w-12 bg-cyan-500 rounded mb-10" />

        <div className="flex flex-wrap gap-3">
          {sorted.map((tech) => (
            <div
              key={tech.id}
              className="group relative inline-flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg hover:border-cyan-500/30 transition-colors"
            >
              {editMode ? (
                <input
                  type="text"
                  value={tech.name}
                  onChange={(e) => updateTech(tech.id, "name", e.target.value)}
                  className="bg-transparent text-slate-300 text-sm w-32 focus:outline-none focus:ring-1 focus:ring-cyan-500 rounded px-1"
                />
              ) : (
                <span className="text-slate-300 text-sm font-medium">{tech.name}</span>
              )}
              {editMode && (
                <button
                  onClick={() => removeTech(tech.id)}
                  className="text-red-400 hover:text-red-300 ml-1"
                  title="Remove"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>

        {editMode && (
          <button
            onClick={addTech}
            className="mt-4 text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add technology
          </button>
        )}
      </div>
    </section>
  );
}
