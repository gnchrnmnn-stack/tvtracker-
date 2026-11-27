import { useEffect, useRef, useState } from "react";
import type { Title } from "./catalog";
import { getTrailer, watchMetadata } from "./watch-metadata";

export function TitleDetails({ title, metadata, startWithTrailer, onClose }: {
  title: Title;
  metadata: string;
  startWithTrailer: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [showTrailer, setShowTrailer] = useState(startWithTrailer);
  const { watch, seasons } = watchMetadata[title.id] ?? {};
  const trailer = getTrailer(title.id);
  const previewArt = title.fictional ? title.backdrop ?? title.art : undefined;
  const trailerSearch = new URLSearchParams({ search_query: [title.title, title.year, "official trailer"].filter(Boolean).join(" ") });

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog className="cinema-dialog" ref={dialog} aria-labelledby="details-title" onClose={onClose}>
      <div className="cinema-dialog-header">
        <p className="cinema-genre">{metadata}</p>
        <button className="cinema-icon" type="button" aria-label="Цонх хаах" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <h2 id="details-title">{title.title}</h2>
      {title.description && <p>{title.description}</p>}

      <div className="cinema-detail-actions">
        {watch && <a className="cinema-primary" href={watch.href} target="_blank" rel="noreferrer">{watch.label}</a>}
        {title.imdb && (
          <a className="cinema-primary" href={`https://www.imdb.com/title/${title.id}/`} target="_blank" rel="noreferrer">
            IMDb дээр нээх
          </a>
        )}
        {(trailer || previewArt) && (
          <button
            className="cinema-detail-secondary"
            type="button"
            aria-expanded={showTrailer}
            onClick={() => setShowTrailer(open => !open)}
          >
            {previewArt
              ? (showTrailer ? "Танилцуулга хаах" : "Танилцуулга үзэх")
              : (showTrailer ? "Трейлер хаах" : "Трейлер үзэх")}
          </button>
        )}
        {trailer && showTrailer && (
          <a className="cinema-detail-secondary" href={trailer.href} target="_blank" rel="noreferrer">
            YouTube дээр нээх
          </a>
        )}
        {!previewArt && (!trailer || showTrailer) && (
          <a className="cinema-detail-secondary" href={`https://www.youtube.com/results?${trailerSearch}`} target="_blank" rel="noreferrer">
            {trailer ? "Өөр трейлер хайх" : "YouTube дээр трейлер хайх"}
          </a>
        )}
        <form method="dialog"><button className="cinema-detail-secondary">Хаах</button></form>
      </div>

      {showTrailer && trailer && (
        <iframe
          className="cinema-trailer"
          src={trailer.embedUrl}
          title={`${title.title} — трейлер`}
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
        />
      )}

      {showTrailer && previewArt && (
        <figure className="cinema-trailer cinema-artwork-preview" style={{ backgroundImage: `url("/cinema/${previewArt}.webp")` }}>
          <figcaption>Зурган танилцуулга</figcaption>
        </figure>
      )}

      {seasons?.length ? (
        <section className="cinema-seasons" aria-labelledby="seasons-title">
          <h3 id="seasons-title">Улирал, анги</h3>
          {seasons.map(season => (
            <details key={season.number}>
              <summary>Улирал {season.number} · {season.episodeCount} анги</summary>
              {season.episodes?.length ? (
                <ol>
                  {season.episodes.map(episode => (
                    <li key={episode.number}>
                      {episode.href ? <a href={episode.href} target="_blank" rel="noreferrer">{episode.title}</a> : episode.title}
                    </li>
                  ))}
                </ol>
              ) : null}
            </details>
          ))}
        </section>
      ) : null}
    </dialog>
  );
}
