import React, { useState } from 'react';

interface CategoryVisualProps {
  id: string;
  label: string;
  imageUrl?: string;
}

export const CategoryVisual: React.FC<CategoryVisualProps> = ({
  label,
  imageUrl,
}) => {
  const [failed, setFailed] = useState(false);

  const resolvedUrl =
    imageUrl && imageUrl.startsWith('/assets/catalog/') && !imageUrl.includes('?')
      ? `${imageUrl}?v=2`
      : imageUrl;

  if (resolvedUrl && !failed) {
    return (
      <img
        src={resolvedUrl}
        alt={label}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-110"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center p-2 bg-[#FAF7F7] text-[10px] font-semibold text-stone-500 text-center rounded-full">
      {label}
    </div>
  );
};
