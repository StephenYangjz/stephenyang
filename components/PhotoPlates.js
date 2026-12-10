import Image from 'next/image';
import { photography, pages } from '@/website.config';

/**
 * The photographs, each one a full-screen ground in the manner of the
 * page's opening image.
 *
 * Each plate is a window onto a photograph that stays put while the window
 * scrolls across it: the image is fixed to the viewport and clipped to its
 * plate by clip-path, so as one plate leaves, the boundary sweeps up the
 * screen and the next photograph is simply there underneath. Nothing
 * zooms, nothing opens elsewhere — it is the hero's own move, an edge
 * travelling over a still image, repeated through the set.
 *
 * clip-path rather than overflow: overflow does not clip fixed-position
 * descendants, clip-path does. And not background-attachment: fixed, which
 * iOS ignores.
 *
 * The words follow the hero exactly — white type low on the left over the
 * same rising scrim — so the photographs read as more of that page rather
 * than a component placed on it.
 */
function split(place) {
  // "Pigeon Point Lighthouse, Pescadero, California" →
  //   title "Pigeon Point Lighthouse", rest "Pescadero, California"
  const i = (place || '').indexOf(',');
  return i < 0
    ? [place || '', '']
    : [place.slice(0, i).trim(), place.slice(i + 1).trim()];
}

export default function PhotoPlates() {
  if (!photography?.length) return null;
  const total = String(photography.length).padStart(2, '0');

  return (
    <section className="plates" aria-label={pages.personal.photographyLabel}>
      {photography.map((photo, i) => {
        const [title, rest] = split(photo.place);
        const credit = [rest, photo.year].filter(Boolean).join(' · ');
        return (
          <figure key={photo.src} className="plate">
            <div className="plate-media">
              <Image
                src={photo.src}
                alt={[photo.place, photo.year].filter(Boolean).join(', ')}
                fill
                sizes="100vw"
                className="plate-img"
                style={{ objectPosition: photo.focus || '50% 50%' }}
              />
            </div>

            <div className="plate-scrim" aria-hidden="true" />

            <figcaption className="plate-copy shell">
              <div className="plate-words">
                {i === 0 && (
                  <p className="ph-kicker">{pages.personal.photographyLabel}</p>
                )}
                <p className="plate-title">{title}</p>
                {credit && <p className="plate-credit">{credit}</p>}
              </div>

              <div className="plate-meta" aria-hidden="true">
                <span className="tabular">
                  {String(i + 1).padStart(2, '0')} / {total}
                </span>
                {pages.personal.photoCredit && (
                  <span className="plate-rights">
                    {pages.personal.photoCredit}
                  </span>
                )}
              </div>
            </figcaption>
          </figure>
        );
      })}
    </section>
  );
}
