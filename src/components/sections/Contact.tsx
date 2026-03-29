"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";

export default function Contact() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const updateContact = (field: string, value: string) => {
    setContent({
      ...content,
      contact: { ...content.contact, [field]: value },
    });
  };

  const contactItems = [
    {
      label: "Email",
      field: "email",
      value: content.contact.email,
      href: `mailto:${content.contact.email}`,
      icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    },
    {
      label: "Phone",
      field: "phone",
      value: content.contact.phone,
      href: `tel:${content.contact.phone}`,
      icon: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    },
    {
      label: "Location",
      field: "location",
      value: content.contact.location,
      href: null,
      icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z",
    },
    {
      label: "LinkedIn",
      field: "linkedIn",
      value: content.contact.linkedIn,
      href: content.contact.linkedIn,
      icon: "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z",
    },
    {
      label: "GitHub",
      field: "github",
      value: content.contact.github,
      href: content.contact.github,
      icon: "M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836a9.59 9.59 0 012.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z",
    },
  ];

  return (
    <section id="contact" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
          Contact & CV
        </h2>
        <div className="h-1 w-12 bg-cyan-500 rounded mb-10" />

        <div className="grid md:grid-cols-2 gap-10">
          {/* Contact details */}
          <div className="space-y-5">
            {contactItems.map((item) => {
              if (!item.value && !editMode) return null;
              return (
                <div key={item.field} className="flex items-start gap-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-slate-900 border border-slate-800 rounded-lg flex-shrink-0">
                    <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                    </svg>
                  </div>
                  <div className="flex-1 pt-1.5">
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">
                      {item.label}
                    </p>
                    {editMode ? (
                      <EditableText
                        value={item.value}
                        onChange={(v) => updateContact(item.field, v)}
                        as="span"
                        className="text-slate-300 text-sm"
                        placeholder={`Enter ${item.label.toLowerCase()}...`}
                      />
                    ) : item.href ? (
                      <a
                        href={item.href}
                        target={item.field === "linkedIn" || item.field === "github" ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="text-slate-300 text-sm hover:text-cyan-400 transition-colors"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <span className="text-slate-300 text-sm">{item.value}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CV download / links */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Download CV</h3>

            {editMode && (
              <div className="mb-4">
                <label className="block text-xs text-slate-500 mb-1">CV PDF URL</label>
                <input
                  type="text"
                  value={content.contact.cvUrl}
                  onChange={(e) => updateContact("cvUrl", e.target.value)}
                  placeholder="e.g. /uploads/cv.pdf or external URL"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            )}

            {content.contact.cvUrl ? (
              <a
                href={content.contact.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download CV (PDF)
              </a>
            ) : (
              <div className="flex items-center gap-3 text-slate-500 text-sm">
                <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <span>CV not uploaded yet.{editMode ? " Add a URL above." : ""}</span>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-slate-800">
              <p className="text-xs text-slate-500 mb-3">Quick links</p>
              <div className="flex gap-3">
                {content.contact.linkedIn && (
                  <a
                    href={content.contact.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg border border-slate-700 transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
                {content.contact.github && (
                  <a
                    href={content.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg border border-slate-700 transition-colors"
                  >
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
