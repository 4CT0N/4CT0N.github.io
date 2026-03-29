"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import { Skill } from "@/types/content";
import { v4 as uuidv4 } from "uuid";

const CATEGORIES = [
  { key: "support" as const, label: "User Support", icon: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" },
  { key: "administration" as const, label: "IT Administration", icon: "M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" },
  { key: "networking" as const, label: "Networking", icon: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" },
];

export default function Skills() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const updateSkill = (id: string, name: string) => {
    setContent({
      ...content,
      skills: content.skills.map((s) => (s.id === id ? { ...s, name } : s)),
    });
  };

  const addSkill = (category: Skill["category"]) => {
    const catSkills = content.skills.filter((s) => s.category === category);
    const newSkill: Skill = {
      id: uuidv4(),
      name: "New Skill",
      category,
      order: catSkills.length + 1,
    };
    setContent({ ...content, skills: [...content.skills, newSkill] });
  };

  const removeSkill = (id: string) => {
    setContent({ ...content, skills: content.skills.filter((s) => s.id !== id) });
  };

  return (
    <section id="skills" className="py-20 sm:py-28 bg-slate-900/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
          Skills & Competencies
        </h2>
        <div className="h-1 w-12 bg-cyan-500 rounded mb-10" />

        <div className="grid md:grid-cols-3 gap-8">
          {CATEGORIES.map((cat) => {
            const items = content.skills
              .filter((s) => s.category === cat.key)
              .sort((a, b) => a.order - b.order);

            return (
              <div
                key={cat.key}
                className="bg-slate-900 border border-slate-800 rounded-lg p-6"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                    <svg
                      className="w-5 h-5 text-cyan-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d={cat.icon}
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{cat.label}</h3>
                </div>
                <ul className="space-y-2">
                  {items.map((skill) => (
                    <li key={skill.id} className="flex items-center gap-2 group">
                      <span className="w-1.5 h-1.5 bg-cyan-400/60 rounded-full flex-shrink-0" />
                      <div className="flex-1">
                        <EditableText
                          value={skill.name}
                          onChange={(v) => updateSkill(skill.id, v)}
                          as="span"
                          className="text-slate-300 text-sm"
                        />
                      </div>
                      {editMode && (
                        <button
                          onClick={() => removeSkill(skill.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-0.5"
                          title="Remove"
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
                    onClick={() => addSkill(cat.key)}
                    className="mt-3 text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add skill
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
