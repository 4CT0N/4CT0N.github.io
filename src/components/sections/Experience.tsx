"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import { Experience as ExperienceType } from "@/types/content";
import { v4 as uuidv4 } from "uuid";

export default function Experience() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const sorted = [...content.experience].sort((a, b) => a.order - b.order);

  const updateExp = (id: string, field: keyof ExperienceType, value: unknown) => {
    setContent({
      ...content,
      experience: content.experience.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      ),
    });
  };

  const addExp = () => {
    const newExp: ExperienceType = {
      id: uuidv4(),
      role: "Job Title",
      company: "Company Name",
      period: "2024 – Present",
      responsibilities: ["Key responsibility"],
      order: content.experience.length + 1,
    };
    setContent({ ...content, experience: [...content.experience, newExp] });
  };

  const removeExp = (id: string) => {
    setContent({
      ...content,
      experience: content.experience.filter((e) => e.id !== id),
    });
  };

  const addResponsibility = (id: string) => {
    setContent({
      ...content,
      experience: content.experience.map((e) =>
        e.id === id
          ? { ...e, responsibilities: [...e.responsibilities, "New responsibility"] }
          : e
      ),
    });
  };

  const removeResponsibility = (expId: string, index: number) => {
    setContent({
      ...content,
      experience: content.experience.map((e) =>
        e.id === expId
          ? { ...e, responsibilities: e.responsibilities.filter((_, i) => i !== index) }
          : e
      ),
    });
  };

  const updateResponsibility = (expId: string, index: number, value: string) => {
    setContent({
      ...content,
      experience: content.experience.map((e) =>
        e.id === expId
          ? {
              ...e,
              responsibilities: e.responsibilities.map((r, i) =>
                i === index ? value : r
              ),
            }
          : e
      ),
    });
  };

  const moveExp = (id: string, direction: "up" | "down") => {
    const idx = sorted.findIndex((e) => e.id === id);
    if ((direction === "up" && idx === 0) || (direction === "down" && idx === sorted.length - 1)) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    const updated = content.experience.map((e) => {
      if (e.id === sorted[idx].id) return { ...e, order: sorted[swapIdx].order };
      if (e.id === sorted[swapIdx].id) return { ...e, order: sorted[idx].order };
      return e;
    });
    setContent({ ...content, experience: updated });
  };

  return (
    <section id="experience" className="py-20 sm:py-28 bg-slate-900/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
          Work Experience
        </h2>
        <div className="h-1 w-12 bg-cyan-500 rounded mb-10" />

        <div className="space-y-8">
          {sorted.map((exp) => (
            <div
              key={exp.id}
              className="relative pl-8 border-l-2 border-slate-800 group"
            >
              {/* Timeline dot */}
              <div className="absolute left-[-9px] top-0 w-4 h-4 bg-cyan-500 border-4 border-slate-950 rounded-full" />

              <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                  <div className="flex-1">
                    <EditableText
                      value={exp.role}
                      onChange={(v) => updateExp(exp.id, "role", v)}
                      as="h3"
                      className="text-lg font-semibold text-white"
                    />
                    <EditableText
                      value={exp.company}
                      onChange={(v) => updateExp(exp.id, "company", v)}
                      as="p"
                      className="text-cyan-400 text-sm font-medium"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <EditableText
                      value={exp.period}
                      onChange={(v) => updateExp(exp.id, "period", v)}
                      as="span"
                      className="text-xs text-slate-500 font-mono bg-slate-800 px-2 py-1 rounded whitespace-nowrap"
                    />
                    {editMode && (
                      <div className="flex gap-1">
                        <button onClick={() => moveExp(exp.id, "up")} className="text-slate-500 hover:text-cyan-400 p-1" title="Move up">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                        </button>
                        <button onClick={() => moveExp(exp.id, "down")} className="text-slate-500 hover:text-cyan-400 p-1" title="Move down">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                        <button onClick={() => removeExp(exp.id)} className="text-red-400 hover:text-red-300 p-1" title="Delete">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <ul className="space-y-2">
                  {exp.responsibilities.map((resp, i) => (
                    <li key={`${exp.id}-resp-${i}`} className="flex items-start gap-2 group/item">
                      <span className="text-slate-600 mt-1.5 text-xs">&#9656;</span>
                      <div className="flex-1">
                        <EditableText
                          value={resp}
                          onChange={(v) => updateResponsibility(exp.id, i, v)}
                          as="span"
                          className="text-slate-400 text-sm"
                        />
                      </div>
                      {editMode && (
                        <button
                          onClick={() => removeResponsibility(exp.id, i)}
                          className="opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-300 p-0.5"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>

                {editMode && (
                  <button
                    onClick={() => addResponsibility(exp.id)}
                    className="mt-2 text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add responsibility
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {editMode && (
          <button
            onClick={addExp}
            className="mt-6 text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-slate-900 border border-dashed border-cyan-500/30 rounded-lg px-4 py-3 w-full justify-center"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add work experience
          </button>
        )}
      </div>
    </section>
  );
}
