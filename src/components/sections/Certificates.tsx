"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import { Certificate } from "@/types/content";
import { v4 as uuidv4 } from "uuid";

export default function Certificates() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const sorted = [...content.certificates].sort((a, b) => a.order - b.order);

  const updateCert = (id: string, field: keyof Certificate, value: string) => {
    setContent({
      ...content,
      certificates: content.certificates.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      ),
    });
  };

  const addCert = () => {
    const newCert: Certificate = {
      id: uuidv4(),
      name: "Certificate Name",
      issuer: "Issuing Organization",
      date: "2024",
      url: "",
      order: content.certificates.length + 1,
    };
    setContent({ ...content, certificates: [...content.certificates, newCert] });
  };

  const removeCert = (id: string) => {
    setContent({
      ...content,
      certificates: content.certificates.filter((c) => c.id !== id),
    });
  };

  return (
    <section id="certificates" className="py-20 sm:py-28 bg-slate-900/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-2">
          Certificates & Training
        </h2>
        <div className="h-1 w-12 bg-cyan-500 rounded mb-10" />

        {sorted.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((cert) => (
              <div
                key={cert.id}
                className="bg-slate-900 border border-slate-800 rounded-lg p-5 group relative"
              >
                {editMode && (
                  <button
                    onClick={() => removeCert(cert.id)}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20 rounded flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <EditableText
                      value={cert.name}
                      onChange={(v) => updateCert(cert.id, "name", v)}
                      as="h3"
                      className="text-white font-medium text-sm"
                    />
                    <EditableText
                      value={cert.issuer}
                      onChange={(v) => updateCert(cert.id, "issuer", v)}
                      as="p"
                      className="text-slate-500 text-xs mt-0.5"
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <EditableText
                        value={cert.date}
                        onChange={(v) => updateCert(cert.id, "date", v)}
                        as="span"
                        className="text-xs text-slate-600 font-mono"
                      />
                      {editMode && (
                        <EditableText
                          value={cert.url}
                          onChange={(v) => updateCert(cert.id, "url", v)}
                          as="span"
                          className="text-xs text-cyan-500"
                          placeholder="URL (optional)"
                        />
                      )}
                      {!editMode && cert.url && (
                        <a
                          href={cert.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-cyan-500 hover:text-cyan-400"
                        >
                          View &rarr;
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !editMode && (
            <p className="text-slate-600 text-sm italic">
              Certificates section — coming soon.
            </p>
          )
        )}

        {editMode && (
          <button
            onClick={addCert}
            className="mt-6 text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-slate-900 border border-dashed border-cyan-500/30 rounded-lg px-4 py-3 w-full justify-center"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add certificate
          </button>
        )}
      </div>
    </section>
  );
}
