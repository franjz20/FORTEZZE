'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function ProductGallery({
  title,
  images,
}: {
  title: string;
  images: { url: string }[];
}) {
  const [imgIdx, setImgIdx] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        {images[imgIdx]?.url ? (
          <Image
            src={images[imgIdx].url}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-8xl text-slate-300">📦</div>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setImgIdx(i)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                i === imgIdx ? 'border-brand-600' : 'border-transparent'
              }`}
            >
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
