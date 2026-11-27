'use client';

import { useRef, useState } from 'react';
import { uploadToCloudinary } from '../lib/api';
import type { ProductImage } from '../lib/types';

export default function ImageUploader({
  images,
  onChange,
}: {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    try {
      const uploaded: ProductImage[] = [];
      for (const file of Array.from(files)) {
        const result = await uploadToCloudinary(file);
        uploaded.push({ url: result.url, publicId: result.publicId, sortOrder: images.length + uploaded.length });
      }
      onChange([...images, ...uploaded]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al subir imagenes');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((img, i) => (
          <div key={img.publicId ?? img.url} className="group relative h-24 w-24 overflow-hidden rounded-lg border border-slate-200">
            <img src={img.url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(images.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 text-xs text-white opacity-0 group-hover:opacity-100"
            >
              ✕
            </button>
            {i > 0 && (
              <button
                type="button"
                onClick={() => {
                  const next = [...images];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  onChange(next.map((im, j) => ({ ...im, sortOrder: j })));
                }}
                className="absolute left-1 top-1 rounded bg-black/60 px-1 text-xs text-white"
              >
                ←
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-2xl text-slate-400 hover:border-brand-500 hover:text-brand-600 disabled:opacity-50"
        >
          {uploading ? '…' : '+'}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-slate-400">JPG/PNG/WebP. La primera imagen es la principal.</p>
    </div>
  );
}
