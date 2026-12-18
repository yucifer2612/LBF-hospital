"use client";

import React, { useState } from "react";
import { LbfMonogramSvg } from "./LbfLogo";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  objectPosition = "center",
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone via-ivory to-taupe/25 text-taupe-dark p-6"
      >
        <LbfMonogramSvg className="w-12 h-12 opacity-40 mb-3" color="#8F8676" />
        <span className="text-xs text-center text-taupe-dark/80 max-w-[200px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      style={{ objectPosition }}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
