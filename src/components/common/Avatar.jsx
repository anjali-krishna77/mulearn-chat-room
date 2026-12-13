import { useState } from 'react';
import { getAvatarGradient, getInitials } from '../../utils/formatters';

export default function Avatar({
  name = 'Member',
  photoURL = null,
  size = 'md',
  showStatus = false,
  online = true,
}) {
  const [imgError, setImgError] = useState(false);

  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  const dotSizes = {
    xs: 'h-2 w-2 border-[1.5px]',
    sm: 'h-2.5 w-2.5 border-2',
    md: 'h-3 w-3 border-2',
    lg: 'h-3.5 w-3.5 border-2',
  };

  const gradient = getAvatarGradient(name);

  return (
    <div className="relative inline-flex shrink-0">
      {photoURL && !imgError ? (
        <img
          src={photoURL}
          alt={name}
          onError={() => setImgError(true)}
          className={`${sizes[size]} rounded-full object-cover ring-1 ring-white/15`}
        />
      ) : (
        <div
          className={`${sizes[size]} flex items-center justify-center rounded-full bg-gradient-to-br ${gradient} font-semibold text-white shadow-sm ring-1 ring-white/15 select-none`}
        >
          {getInitials(name)}
        </div>
      )}

      {showStatus && (
        <span
          className={`${dotSizes[size]} absolute -right-0.5 -bottom-0.5 rounded-full border-[#141824] ${
            online ? 'bg-emerald-400' : 'bg-slate-500'
          }`}
        />
      )}
    </div>
  );
}
