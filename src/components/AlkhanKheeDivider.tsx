import React, { useState } from 'react';

export function AlkhanKheeDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`w-full overflow-hidden py-4 select-none ${className}`} aria-hidden="true">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#DED4C3]" />
        <svg
          width="112"
          height="14"
          viewBox="0 0 112 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-[#A65E2E]/70 shrink-0"
        >
          <path
            d="M1 13V1H13V9H5V5H9M17 13V1H29V9H21V5H25M33 13V1H45V9H37V5H41M49 13V1H61V9H53V5H57M65 13V1H77V9H69V5H73M81 13V1H93V9H85V5H89M97 13V1H109V9H101V5H105"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="square"
          />
        </svg>
        <div className="h-px flex-1 bg-[#DED4C3]" />
      </div>
    </div>
  );
}

interface SteppeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}

export function SteppeImage({ src, alt, className = '', fallbackTitle }: SteppeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFE9DC] text-[#5C4E42] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" className="mb-2 opacity-60">
          <circle cx="22" cy="22" r="19" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 29L17 19L24 26L30 20L36 29H8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <span className="text-sm font-medium">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
