import React, { useState } from 'react';
import { Package } from 'lucide-react';

export function BrandEmblem({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm' ? 'w-10 h-10 rounded-xl' : size === 'lg' ? 'w-20 h-20 rounded-2xl' : 'w-12 h-12 rounded-xl';
  const svgDims = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-11 h-11' : 'w-7 h-7';

  return (
    <div
      className={`${dims} bg-gradient-to-br from-primary-container to-primary flex items-center justify-center shadow-md shrink-0`}
    >
      <svg className={`${svgDims} text-on-primary`} fill="none" viewBox="0 0 48 48">
        <path
          d="M24 4L8 10V22C8 32.5 14.8 42.2 24 44C33.2 42.2 40 32.5 40 22V10L24 4Z"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M24 6.2L10 11.6V22C10 31.2 16 39.8 24 41.5C32 39.8 38 31.2 38 22V11.6L24 6.2Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <path
          d="M24 16C19 16 16 20 16 25C16 29 19 32 24 32C29 32 32 28 32 23C32 17 27 16 24 16Z"
          fill="#7FFC97"
          fillOpacity="0.85"
        />
        <path d="M19 28C22 25 25 21 28 17" stroke="#00504A" strokeLinecap="round" strokeWidth="2" />
        <circle cx="28" cy="24" r="5.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M32 28L36 32" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-surface-container-low to-surface-container-high flex flex-col items-center justify-center text-outline p-2 text-center ${className}`}
      >
        <Package className="w-6 h-6 text-primary/60 mb-1" />
        <span className="text-[10px] leading-tight line-clamp-2 text-on-surface-variant font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
