"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import EditableText from "@/components/admin/EditableText";
import ImageUpload from "@/components/admin/ImageUpload";

export default function Hero() {
  const { content, setContent, editMode } = useAdmin();
  if (!content) return null;

  const updateProfile = (field: string, value: string) => {
    setContent({
      ...content,
      profile: { ...content.profile, [field]: value },
    });
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center pt-16">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.9),rgba(15,23,42,0.95)),linear-gradient(90deg,rgba(56,189,248,0.03)_1px,transparent_1px),linear-gradient(rgba(56,189,248,0.03)_1px,transparent_1px)] bg-[length:100%_100%,40px_40px,40px_40px]" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
          {/* Text content */}
          <div className="flex-1 text-center md:text-left">
            <div className="inline-block px-3 py-1 mb-6 text-xs font-medium text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 rounded-full">
              Available for new opportunities
            </div>

            <EditableText
              value={content.profile.fullName}
              onChange={(v) => updateProfile("fullName", v)}
              as="h1"
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-4"
            />
            <EditableText
              value={content.profile.jobTitle}
              onChange={(v) => updateProfile("jobTitle", v)}
              as="h2"
              className="text-xl sm:text-2xl text-cyan-400 font-medium mb-6"
            />
            <EditableText
              value={content.profile.introduction}
              onChange={(v) => updateProfile("introduction", v)}
              as="p"
              className="text-slate-400 text-lg max-w-2xl leading-relaxed mb-8"
              multiline
            />

            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <a
                href="#contact"
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg transition-colors"
              >
                Contact Me
              </a>
              {content.contact.cvUrl && (
                <a
                  href={content.contact.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg border border-slate-700 transition-colors"
                >
                  Download CV
                </a>
              )}
              {!content.contact.cvUrl && editMode && (
                <span className="px-6 py-3 bg-slate-800/50 text-slate-500 font-medium rounded-lg border border-dashed border-slate-700">
                  CV link not set
                </span>
              )}
              {content.contact.linkedIn && (
                <a
                  href={content.contact.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg border border-slate-700 transition-colors"
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>

          {/* Profile image */}
          <div className="flex-shrink-0">
            <ImageUpload
              currentImage={content.profile.profileImage}
              onImageChange={(url) => updateProfile("profileImage", url)}
              className="rounded-full"
              width={250}
              height={250}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
