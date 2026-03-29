"use client";

import { useAdmin } from "@/components/admin/AdminContext";

export default function Footer() {
  const { content, isAdmin } = useAdmin();
  const year = new Date().getFullYear();

  return (
    <footer className="py-8 border-t border-slate-800/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-600 text-sm">
            &copy; {year} {content?.profile.fullName || "Portfolio"}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {!isAdmin && (
              <a
                href="/admin/login"
                className="text-slate-700 hover:text-slate-500 text-xs transition-colors"
              >
                Admin
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
