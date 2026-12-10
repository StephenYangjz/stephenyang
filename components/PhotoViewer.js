'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RiCloseLine, RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';

/**
 * Full-screen look at one photograph.
 *
 * Portalled to <body> rather than rendered in place. The rail it opens from
 * is moved by a transform on the desktop path, and a transformed ancestor
 * becomes the containing block for `position: fixed` descendants — so an
 * overlay rendered inside it would be pinned to the rail and travel with it
 * instead of covering the window. This is the same trap that broke the fixed
 * glance card earlier in this site's life.
 *
 * The chrome is the site's own glass, floated over the top edge of the image
 * rather than bolted to the window, so the photograph is the full height of
 * the screen and the words sit on it.
 */
export default function PhotoViewer({ photos, index, onClose, onStep }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const open = index !== null && index >= 0;
  const photo = open ? photos[index] : null;

  const key = useCallback(
    (event) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight') onStep(1);
      else if (event.key === 'ArrowLeft') onStep(-1);
    },
    [onClose, onStep]
  );

  useEffect(() => {
    if (!open) return undefined;

    // Marks the page for anything that reads scroll intent — the
    // next-page gesture must not count wheel events aimed at the viewer.
    const root = document.documentElement;
    root.setAttribute('data-viewer-open', '');
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', key);

    return () => {
      root.removeAttribute('data-viewer-open');
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', key);
    };
  }, [open, key]);

  // Warm the neighbours so stepping does not land on a blank frame.
  useEffect(() => {
    if (!open) return;
    [index - 1, index + 1].forEach((i) => {
      const near = photos[(i + photos.length) % photos.length];
      if (near) {
        const img = new window.Image();
        img.src = near.src;
      }
    });
  }, [open, index, photos]);

  if (!mounted || !open) return null;

  // Horizontal swipe, for the hand that has no arrow keys.
  let startX = null;
  const touchStart = (e) => {
    startX = e.touches[0].clientX;
  };
  const touchEnd = (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 48) onStep(dx < 0 ? 1 : -1);
  };

  const label = [photo.place, photo.year].filter(Boolean).join(' · ');

  return createPortal(
    <div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={label || 'Photograph'}
      onClick={onClose}
      onTouchStart={touchStart}
      onTouchEnd={touchEnd}
    >
      <div className="viewer-chrome glass glass-sheen" onClick={(e) => e.stopPropagation()}>
        <span className="viewer-place">{photo.place}</span>
        <span className="viewer-meta">
          {photo.year}
          <span className="viewer-dot">·</span>
          <span className="tabular">
            {index + 1} / {photos.length}
          </span>
        </span>
        <button type="button" className="viewer-close" onClick={onClose} aria-label="Close">
          <RiCloseLine size={17} />
        </button>
      </div>

      {/* Plain <img>: the export is unoptimised, so next/image adds nothing
          here, and object-fit: contain wants a real element to fit. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={photo.src}
        src={photo.src}
        alt={label}
        className="viewer-img"
        onClick={(e) => e.stopPropagation()}
      />

      {photos.length > 1 && (
        <>
          <button
            type="button"
            className="viewer-nav viewer-prev glass"
            aria-label="Previous photograph"
            onClick={(e) => {
              e.stopPropagation();
              onStep(-1);
            }}
          >
            <RiArrowLeftSLine size={22} />
          </button>
          <button
            type="button"
            className="viewer-nav viewer-next glass"
            aria-label="Next photograph"
            onClick={(e) => {
              e.stopPropagation();
              onStep(1);
            }}
          >
            <RiArrowRightSLine size={22} />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}
