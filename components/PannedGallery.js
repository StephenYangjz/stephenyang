'use client';

import Image from 'next/image';
import { useCallback, useState } from 'react';
import { photography, pages } from '@/website.config';
import PhotoViewer from '@/components/PhotoViewer';

/**
 * Vertical scroll mapped to horizontal travel, inside a pinned stage. The
 * rail is wider than the viewport, so the pan runs for as long as the track
 * is tall.
 *
 * The track's height lives in CSS rather than an inline style. Inline wins
 * over any stylesheet, so while it sat here a phone could not opt out of
 * the 340svh of scrolling the pin needs — and a phone does not pin at all.
 *
 * Each frame opens full screen. The rail can only ever show a photograph at
 * the size the layout allows; the viewer shows it at the size the screen
 * allows, which for a landscape frame is roughly twice the area.
 */
export default function PannedGallery() {
  const [open, setOpen] = useState(null);

  const step = useCallback((delta) => {
    setOpen((i) =>
      i === null ? i : (i + delta + photography.length) % photography.length
    );
  }, []);

  if (!photography?.length) return null;

  return (
    <section className="pin-track">
      <div className="pin-stage">
        <div className="gallery-head">
          <div className="gallery-lead glass glass-sheen">
            <span className="rail-label">{pages.personal.photographyLabel}</span>
            <span className="gallery-count">
              {String(photography.length).padStart(2, '0')} frames ·{' '}
              <span className="go-scroll">scroll →</span>
              <span className="go-tap">swipe →</span>
            </span>
            {pages.personal.photoCredit && (
              <span className="gallery-credit">
                {pages.personal.photoCredit}
              </span>
            )}
          </div>
        </div>

        {/* No top margin: the heading is positioned out of flow, so any
            margin here only shifts the rail off centre. */}
        <div>
          <div className="pan-rail pan-x">
            {photography.map((photo, i) => {
              const label = [photo.place, photo.year]
                .filter(Boolean)
                .join(' · ');
              return (
                <figure
                  key={photo.src}
                  className="pan-card"
                  style={
                    photo.aspect ? { aspectRatio: photo.aspect } : undefined
                  }
                >
                  <Image
                    src={photo.src}
                    alt={label}
                    fill
                    sizes="(max-width: 640px) 90vw, 62vw"
                    className="photo-img"
                  />
                  {label && (
                    <figcaption className="photo-cap glass glass-sheen">
                      {label}
                    </figcaption>
                  )}
                  {/* Covers the frame so the whole photograph is the target,
                      while the figure keeps its caption semantics. */}
                  <button
                    type="button"
                    className="pan-open"
                    onClick={() => setOpen(i)}
                    aria-label={`View ${label || 'photograph'} full screen`}
                  />
                </figure>
              );
            })}
          </div>
        </div>
      </div>

      <PhotoViewer
        photos={photography}
        index={open}
        onClose={() => setOpen(null)}
        onStep={step}
      />
    </section>
  );
}
