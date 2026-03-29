"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import { Achievement } from "@/types/content";
import { v4 as uuidv4 } from "uuid";

export default function Achievements() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const sorted = [...content.achievements].sort((a, b) => a.order - b.order);

  const updateAchievement = (id: string, field: keyof Achievement, value: string) => {
    setContent({
      ...content,
      achievements: content.achievements.map((a) =>
        a.id === id ? { ...a, [field]: value } : a
      ),
    });
  };

  const addAchievement = () => {
    const newAch: Achievement = {
      id: uuidv4(),
      title: "New Achievement",
      description: "Describe the achievement here...",
      order: content.achievements.length + 1,
    };
    setContent({ ...content, achievements: [...content.achievements, newAch] });
  };

  const removeAchievement = (id: string) => {
    setContent({
      ...content,
      achievements: content.achievements.filter((a) => a.id !== id),
    });
  };

  return (
    <section id="achievements" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
          Selected Projects & Achievements
        </h2>
        <div className="h-1 w-12 bg-cyan-500 rounded mb-10" />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((ach) => (
            <div
              key={ach.id}
              className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-cyan-500/20 transition-colors group relative"
            >
              {editMode && (
                <button
                  onClick={() => removeAchievement(ach.id)}
                  className="absolute top-3 right-3 text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}

              <div className="w-10 h-10 flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20 rounded-lg mb-4">
                <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>

              <EditableText
                value={ach.title}
                onChange={(v) => updateAchievement(ach.id, "title", v)}
                as="h3"
                className="text-white font-semibold mb-2"
              />
              <EditableText
                value={ach.description}
                onChange={(v) => updateAchievement(ach.id, "description", v)}
                as="p"
                className="text-slate-400 text-sm leading-relaxed"
                multiline
              />
            </div>
          ))}
        </div>

        {editMode && (
          <button
            onClick={addAchievement}
            className="mt-6 text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-slate-900 border border-dashed border-cyan-500/30 rounded-lg px-4 py-3 w-full justify-center"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add achievement
          </button>
        )}

        {sorted.length === 0 && !editMode && (
          <p className="text-slate-600 text-sm italic">No achievements listed yet.</p>
        )}
      </div>
    </section>
  );
}
