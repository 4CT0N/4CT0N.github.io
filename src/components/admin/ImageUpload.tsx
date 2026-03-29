"use client";

import { useAdmin } from "./AdminContext";
import { useRef } from "react";
import Image from "next/image";

interface ImageUploadProps {
  currentImage: string;
  onImageChange: (url: string) => void;
  className?: string;
  placeholderIcon?: React.ReactNode;
  width?: number;
  height?: number;
}

export default function ImageUpload({
  currentImage,
  onImageChange,
  className = "",
  placeholderIcon,
  width = 200,
  height = 200,
}: ImageUploadProps) {
  const { editMode, uploadImage } = useAdmin();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file);
    if (url) onImageChange(url);
  };

  const placeholder = (
    <div
      className={`flex items-center justify-center bg-slate-800 border-2 border-dashed border-slate-700 rounded-lg ${className}`}
      style={{ width, height }}
    >
      {placeholderIcon || (
        <svg className="w-12 h-12 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )}
    </div>
  );

  return (
    <div className="relative group">
      {currentImage ? (
        <Image
          src={currentImage}
          alt="Uploaded image"
          width={width}
          height={height}
          className={`object-cover rounded-lg ${className}`}
        />
      ) : (
        placeholder
      )}

      {editMode && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg cursor-pointer"
          >
            <span className="text-xs font-medium text-white bg-cyan-600 px-3 py-1.5 rounded">
              Change Image
            </span>
          </button>
        </>
      )}
    </div>
  );
}
