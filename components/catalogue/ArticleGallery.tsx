"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImageRow } from "@/types/database";
import { cn } from "@/lib/utils/cn";

export function ArticleGallery({
  mainImageUrl,
  images,
  altText,
}: {
  mainImageUrl: string;
  images: ProductImageRow[];
  altText: string;
}) {
  const allImages = [mainImageUrl, ...images.map((img) => img.image_url)];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--sand)]">
        <Image
          src={allImages[activeIndex]}
          alt={altText}
          fill
          sizes="(max-width: 768px) 100vw, 700px"
          className="object-cover"
          priority
        />
      </div>

      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {allImages.map((url, index) => (
            <button
              key={url + index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Voir la photo ${index + 1}`}
              aria-current={index === activeIndex}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2",
                index === activeIndex
                  ? "border-[var(--store-accent)]"
                  : "border-transparent"
              )}
            >
              <Image src={url} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
