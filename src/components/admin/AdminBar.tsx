"use client";

import { useAdmin } from "./AdminContext";
import { signOut } from "next-auth/react";

export default function AdminBar() {
  const { isAdmin, editMode, setEditMode, saveChanges, cancelChanges, saving } = useAdmin();

  if (!isAdmin) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-slate-900/95 border-b border-cyan-500/30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-medium text-cyan-300 uppercase tracking-wider">
              Admin
            </span>
          </div>
          {editMode && (
            <span className="text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
              Edit Mode
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {editMode ? (
            <>
              <button
                onClick={cancelChanges}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 border border-slate-700 rounded hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveChanges}
                disabled={saving}
                className="px-3 py-1.5 text-xs font-medium text-white bg-cyan-600 rounded hover:bg-cyan-700 disabled:bg-cyan-800 transition-colors"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditMode(true)}
              className="px-3 py-1.5 text-xs font-medium text-white bg-cyan-600 rounded hover:bg-cyan-700 transition-colors"
            >
              Edit Page
            </button>
          )}
          <button
            onClick={() => signOut()}
            className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
