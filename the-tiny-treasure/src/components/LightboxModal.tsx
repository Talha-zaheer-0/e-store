import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProductImage } from '../types';

interface LightboxModalProps {
  images: ProductImage[];
  index: number;
  open: boolean;
  onClose: () => void;
  onChangeIndex: (idx: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  images,
  index,
  open,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, images.length, onClose, onChangeIndex]);

  if (!open || images.length === 0) return null;
  const active = images[index] ?? images[0];

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Product gallery lightbox">
      <div style={{ width: '100%', maxWidth: 960, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <span style={{ fontSize: 13, letterSpacing: '0.08em' }}>
          {index + 1} / {images.length} — {active.label}
        </span>
        <button type="button" className="icon-btn" style={{ color: '#fff' }} aria-label="Close lightbox" onClick={onClose}>
          <X size={22} />
        </button>
      </div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <button
          type="button"
          className="gallery-arrow prev"
          style={{ color: 'var(--ink-primary)' }}
          aria-label="Previous image"
          onClick={() => onChangeIndex((index - 1 + images.length) % images.length)}
        >
          <ChevronLeft size={20} />
        </button>
        <img src={active.url} alt={active.alt} />
        <button
          type="button"
          className="gallery-arrow next"
          style={{ color: 'var(--ink-primary)' }}
          aria-label="Next image"
          onClick={() => onChangeIndex((index + 1) % images.length)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <p style={{ marginTop: 12, fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{active.alt}</p>
    </div>
  );
};
