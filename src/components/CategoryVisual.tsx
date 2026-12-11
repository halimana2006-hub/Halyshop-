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

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={label}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center p-2 bg-[#FAF7F7] text-[11px] font-semibold text-stone-500 text-center">
      {label}
    </div>
  );
};
