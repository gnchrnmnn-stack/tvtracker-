"use client";

import { useSearchParams } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import imdbTop250 from "./imdb-top-250.json";
import { useProfile } from "./profile-gate";
import { TitleDetails } from "./title-details";
import { getTrailer } from "./watch-metadata";
import { toggleWatchlist, useWatchlist } from "./watchlist";

export type Title = {
  id: string;
  title: string;
  genre: string;
  year?: number;
  description?: string;
  art?: string;
  backdrop?: string;
  palette?: { accent: string; tone: string };
  kind?: "series";
  fictional?: true;
  imdb?: { rank: number; rating: number; poster: string; genres: string[] };
};

const featured: Title[] = [
  { id: "midnight-snack", fictional: true, title: "Шөнийн амттан", genre: "Хүүхэлдэйн кино", description: "Жигнэмэг хулгайлахаар гал тогоонд орсон улаан панда, туулай хоёрын төлөвлөгөө санаандгүй адал явдал болж хувирна.", art: "midnight-snack", backdrop: "midnight-snack-wide", palette: { accent: "#ffdb23", tone: "#3a4b1c" } },
  {
    id: "harry-potter",
    title: "Harry Potter and the Philosopher’s Stone",
    genre: "Уран зөгнөл",
    year: 2001,
    description: "Харри өөрийгөө шидтэн гэдгийг мэдээд Хогвартст элсэнэ. Тэнд тэр шинэ найзуудтай болж, сургуулийн нууцлаг чулууны учрыг олохыг оролдоно.",
    art: "harry-potter",
    backdrop: "harry-potter-wide",
    palette: { accent: "#8ed8f5", tone: "#172b50" },
  },
  {
    id: "stranger-things",
    title: "Stranger Things",
    kind: "series",
    genre: "Шинжлэх ухааны уран зөгнөл",
    year: 2016,
    description: "Жижиг хотод нэгэн хүү сураггүй болсноор найзууд нь нууц туршилт, ер бусын аюул, хачирхалтай чадвартай охинтой учирна.",
    art: "stranger-things",
    backdrop: "stranger-things-wide",
    palette: { accent: "#ff8891", tone: "#1c2d44" },
  },
  {
    id: "breaking-dawn",
    title: "The Twilight Saga: Breaking Dawn – Part 1",
    genre: "Уран зөгнөл",
    year: 2011,
    description: "Белла, Эдвард хоёрын хуримын дараах гэнэтийн үйл явдал тэдний гэр бүл болон Жейкобыг хүнд сонголтын өмнө авчирна.",
    art: "breaking-dawn",
    backdrop: "breaking-dawn-wide",
    palette: { accent: "#edb57c", tone: "#47301f" },
  },
  {
    id: "obsession",
    title: "Obsession",
    genre: "Аймшиг",
    year: 2026,
    description: "Таалагддаг бүсгүйгээ өөртөө дурлуулахыг хүссэн залуугийн хүсэл биелнэ. Гэвч биелсэн хүслийнх нь үнэ төсөөлснөөс нь аймшигтай байлаа.",
    art: "obsession",
    backdrop: "obsession-wide",
    palette: { accent: "#dfc88d", tone: "#33382b" },
  },
];

const genres = ["Бүгд", "Хүүхэлдэйн кино", "Адал явдал", "Нууцлаг", "Уран зөгнөл", "Шинжлэх ухааны уран зөгнөл", "Аймшиг"];
const genreIcons = ["◈", "✦", "↗", "◇", "✧", "◎", "☾"];

function artworkUrl(title: Title, wide = false) {
  const localArt = wide ? title.backdrop ?? title.art : title.art;
  if (localArt) return `/cinema/${localArt}.webp`;
  return wide ? title.imdb?.poster.replace("._V1_UX420_.jpg", "._V1_UX960_.jpg") : title.imdb?.poster;
}

function artworkStyle(url: string | undefined, property: "--feature-art" | "backgroundImage") {
  return url ? { [property]: `url("${url}")` } as CSSProperties : undefined;
}

const imdbGenreLabels: Record<string, string> = {
  Action: "Тулаант",
  Adventure: "Адал явдал",
  Animation: "Хүүхэлдэйн кино",
  Biography: "Намтар",
  Comedy: "Инээдэм",
  Crime: "Гэмт хэрэг",
  Drama: "Драм",
  Family: "Гэр бүлийн",
  Fantasy: "Уран зөгнөл",
  "Film-Noir": "Нуар",
  History: "Түүхэн",
  Horror: "Аймшиг",
  Music: "Хөгжим",
  Musical: "Хөгжимт кино",
  Mystery: "Нууцлаг",
  Romance: "Романс",
  "Sci-Fi": "Шинжлэх ухааны уран зөгнөл",
  Sport: "Спорт",
  Thriller: "Триллер",
  War: "Дайны",
  Western: "Вестерн",
};
export type BackendMovie = {
  id: string | number;
  title: string;
  year?: number | null;
  rank?: number | null;
  rating?: number | string | null;
  poster?: string | null;
  genres?: string[] | null;
};

function movieToTitle(movie: BackendMovie, id = String(movie.id)): Title {
  const labels = (movie.genres ?? []).map(genre => imdbGenreLabels[genre] ?? genre);
  const imdb = movie.poster
    ? { rank: movie.rank ?? 0, rating: Number(movie.rating ?? 0), poster: movie.poster, genres: labels }
    : undefined;
  return { id, title: movie.title, year: movie.year ?? undefined, genre: labels[0] ?? "Кино", imdb };
}

const rankedTitles: Title[] = imdbTop250.movies.map(movie => movieToTitle(movie));
const rankedGenres = Array.from(new Set(rankedTitles.flatMap(title => title.imdb?.genres ?? [])))
  .sort((a, b) => a.localeCompare(b, "mn"));
const libraryHeadings = {
  all: "Киноны сан",
  movies: "Кино",
  series: "Олон ангит",
  "imdb-top-250": "IMDb Top 250",
  saved: "Миний жагсаалт",
};
type LibraryView = keyof typeof libraryHeadings;
const pageSize = 24;
const rotationInterval = 6000;

function relativeTitle(carousel: Title[], title: Title, offset: number) {
  const index = carousel.findIndex(movie => movie.id === title.id);
  if (index === -1) return carousel[offset > 0 ? 0 : carousel.length - 1];
  return carousel[(index + offset + carousel.length) % carousel.length];
}

export default function Catalog({ movies, unavailable = false }: {
  movies: BackendMovie[];
  unavailable?: boolean;
}) {
  const [selected, setSelected] = useState(featured[0]);
  const [genre, setGenre] = useState(genres[0]);
  const [year, setYear] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rotationPaused, setRotationPaused] = useState(false);
  const { profile, switchProfile } = useProfile();
  const saved = useWatchlist(profile.id);
  const library = useRef<HTMLElement>(null);
  const featuredSection = useRef<HTMLElement>(null);
  const params = useSearchParams();
  const requestedView = params.get("view");
  const view = requestedView && Object.hasOwn(libraryHeadings, requestedView)
    ? requestedView as LibraryView : "all";
  const showRanking = view === "imdb-top-250";
  const carousel = showRanking ? rankedTitles : featured;
  const homeTitles: Title[] = [...movies.map(movie => movieToTitle(movie, `movie-${movie.id}`)), ...featured];
  const titles = [...homeTitles, ...rankedTitles];
  const detail = titles.find(title => title.id === params.get("title"));
  const current = detail ?? selected;
  const search = query.trim().toLowerCase();
  const source = showRanking ? rankedTitles : view === "all" && !search ? homeTitles : titles;
  const libraryTitles = source.filter(title =>
    (view !== "saved" || saved.includes(title.id)) &&
    (view !== "movies" || title.kind !== "series") &&
    (view !== "series" || title.kind === "series")
  );
  const years = Array.from(new Set(libraryTitles.flatMap(title => title.year === undefined ? [] : [title.year])))
    .sort((a, b) => b - a);
  const visible = libraryTitles.filter(title =>
    (genre === genres[0] || title.genre === genre || title.imdb?.genres.includes(genre)) &&
    (!year || String(title.year) === year) &&
    [title.title.toLowerCase(), title.year].join(" ").includes(search)
  );
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * pageSize;
  const pageTitles = visible.slice(pageStart, pageStart + pageSize);
  const isSaved = saved.includes(current.id);

  useEffect(() => {
    if (detail || rotationPaused || carousel.length < 2) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      const section = featuredSection.current;
      if (document.hidden || reducedMotion.matches || !section || section.matches(":hover, :focus-within")) return;
      setSelected(relativeTitle(carousel, selected, 1));
    }, rotationInterval);
    return () => window.clearInterval(timer);
  }, [carousel, detail, rotationPaused, selected]);

  function selectRelative(offset: number) {
    setSelected(relativeTitle(carousel, selected, offset));
  }

  function resetFilters(nextView: LibraryView) {
    const url = new URL(window.location.href);
    if (nextView === "all") url.searchParams.delete("view");
    else url.searchParams.set("view", nextView);
    window.history.replaceState(null, "", url);
    setGenre(genres[0]);
    setYear("");
    setPage(1);
  }

  function showLibrary(nextView: LibraryView) {
    resetFilters(nextView);
    library.current?.scrollIntoView({ block: "nearest" });
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    library.current?.scrollIntoView({ block: "start" });
  }

  function openDetails(id: string, showTrailer: boolean) {
    const url = new URL(window.location.href);
    url.searchParams.set("title", id);
    if (showTrailer) url.searchParams.set("trailer", "1");
    else url.searchParams.delete("trailer");
    window.history.pushState({ tvTrackerDetails: true }, "", url);
  }

  function closeDetails() {
    if (window.history.state?.tvTrackerDetails === true) {
      window.history.back();
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("title");
    url.searchParams.delete("trailer");
    window.history.replaceState(null, "", url);
  }

  const background = artworkUrl(current, true);
  const hasTrailer = Boolean(getTrailer(current.id));
  const hasPreview = Boolean(current.fictional && background);
  const featureAction = hasTrailer ? "Трейлер үзэх" : hasPreview ? "Танилцуулга үзэх" : "Дэлгэрэнгүй";
  const selectedMetadata = [
    current.imdb && `IMDb #${current.imdb.rank} · ★ ${current.imdb.rating.toFixed(1)}`,
    current.kind === "series" && "Олон ангит",
    current.genre,
    current.year,
  ].filter(Boolean).join(" · ");
  const sceneStyle = {
    "--cinema-accent": current.palette?.accent,
    "--cinema-tone": current.palette?.tone,
  } as CSSProperties;

  return (
    <div className="cinema-scene" style={sceneStyle}>
      <main className="cinema">
        <header className="cinema-header">
          <button className="cinema-brand" type="button" onClick={() => { setSelected(featured[0]); setQuery(""); resetFilters("all"); }}>
            TV<span>TRACKER</span>
          </button>
          <nav className="cinema-nav" aria-label="Үндсэн цэс">
            <button type="button" aria-pressed={view === "movies"} onClick={() => showLibrary("movies")}>Кино</button>
            <button type="button" aria-pressed={view === "series"} onClick={() => showLibrary("series")}>Олон ангит</button>
            <button type="button" aria-pressed={showRanking} onClick={() => showLibrary("imdb-top-250")}>IMDb Top 250</button>
            <button type="button" aria-pressed={view === "saved"} onClick={() => showLibrary("saved")}>Миний жагсаалт</button>
          </nav>
          <div className="cinema-header-tools">
            <form className="cinema-tools" role="search" onSubmit={event => {
              event.preventDefault();
              library.current?.scrollIntoView({ block: "start" });
            }}>
              <input type="search" aria-label="Кино хайх" placeholder="Кино хайх" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} />
              <span className="cinema-search-icon" aria-hidden="true">⌕</span>
            </form>
            <button
              className="cinema-profile-switch"
              type="button"
              aria-label={`Гарах · ${profile.name}`}
              title={`${profile.name} · Гарах`}
              style={{ "--profile-color": profile.color } as CSSProperties}
              onClick={switchProfile}
            >
              {profile.initials}
            </button>
          </div>
        </header>

        <section className="cinema-featured" ref={featuredSection} aria-label="Онцлох бүтээлүүд">
          <article className="cinema-feature" style={artworkStyle(background, "--feature-art")}>
            <div className="cinema-hero-copy">
              <h1 id="featured-title">{current.title}</h1>
              <p className="cinema-genre">{selectedMetadata}</p>
              <div className="cinema-actions">
                <button className="cinema-primary" type="button" onClick={() => openDetails(current.id, hasTrailer || hasPreview)}>
                  {(hasTrailer || hasPreview) && <span aria-hidden="true">▶</span>} {featureAction}
                </button>
                <button className="cinema-icon" type="button" aria-label={isSaved ? "Жагсаалтаас хасах" : "Жагсаалтад нэмэх"} aria-pressed={isSaved} onClick={() => toggleWatchlist(profile.id, current.id)}>{isSaved ? "✓" : "+"}</button>
              </div>
            </div>
            <div className="cinema-carousel">
              <button className="cinema-icon" type="button" aria-label="Өмнөх онцлох кино" onClick={() => selectRelative(-1)}>‹</button>
              <button className="cinema-icon" type="button" aria-label="Дараагийн онцлох кино" onClick={() => selectRelative(1)}>›</button>
              <button className="cinema-icon" type="button" aria-label="Автомат солилтыг түр зогсоох" aria-pressed={rotationPaused} onClick={() => setRotationPaused(paused => !paused)}>{rotationPaused ? "▶" : "Ⅱ"}</button>
            </div>
          </article>
        </section>

        <section className="cinema-library" ref={library} aria-labelledby="library-title">
          {!showRanking && (
            <div className="cinema-category-strip cinema-filters" role="group" aria-label="Киноны төрөл">
              {genres.map((item, index) => (
                <button key={item} type="button" aria-pressed={genre === item} onClick={() => { setGenre(item); setPage(1); }}>
                  <span aria-hidden="true">{genreIcons[index]}</span> {item}
                </button>
              ))}
            </div>
          )}
          <div className="cinema-library-heading">
            <h2 id="library-title">{view === "all" && genre !== genres[0] ? genre : libraryHeadings[view]}</h2>
            <div className="cinema-filters" role="group" aria-label="Киноны шүүлтүүр">
              {showRanking && (
                <select aria-label="Төрөл" value={genre} onChange={event => { setGenre(event.target.value); setPage(1); }}>
                  <option value={genres[0]}>Бүх төрөл</option>
                  {rankedGenres.map(item => <option key={item}>{item}</option>)}
                </select>
              )}
              {years.length > 0 && (
                <select aria-label="Гарсан он" value={year} onChange={event => { setYear(event.target.value); setPage(1); }}>
                  <option value="">Бүх он</option>
                  {years.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              )}
            </div>
          </div>
          {showRanking && (
            <p className="cinema-chart-source">
              <a href="https://www.imdb.com/chart/top/" target="_blank" rel="noreferrer">IMDb жагсаалт</a>
              {" · "}
              <a href={imdbTop250.source} target="_blank" rel="noreferrer">{imdbTop250.asOf}</a>
            </p>
          )}
          {unavailable && !showRanking && <p role="status">Серверийн кинонуудыг ачаалж чадсангүй.</p>}
          {visible.length === 0 ? <p>Тохирох кино алга.</p> : (
            <div className={view === "all" && !search ? "cinema-grid cinema-grid-preview" : "cinema-grid"}>
              {pageTitles.map(movie => (
                <article className="cinema-card" key={movie.id}>
                  <button className="cinema-poster" type="button" aria-label={movie.title} aria-pressed={current.id === movie.id} onClick={() => setSelected(movie)}
                    style={artworkStyle(artworkUrl(movie), "backgroundImage")}>
                    {showRanking && movie.imdb && <small className="cinema-poster-rank">#{movie.imdb.rank}</small>}
                  </button>
                  <div className="cinema-card-copy">
                    <span>{movie.title}</span>
                    <p className="cinema-card-meta">{[
                      movie.imdb && `★ ${movie.imdb.rating.toFixed(1)}`,
                      movie.year,
                      !movie.imdb && movie.genre,
                    ].filter(Boolean).join(" · ")}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
          {pageCount > 1 && (
            <div className="cinema-filters cinema-pagination" role="group" aria-label="Хуудас солих">
              <button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>Өмнөх</button>
              <select aria-label="Хуудас" value={currentPage} onChange={event => changePage(Number(event.target.value))}>
                {Array.from({ length: pageCount }, (_, index) => (
                  <option key={index + 1} value={index + 1}>{index + 1} / {pageCount}</option>
                ))}
              </select>
              <button type="button" disabled={currentPage === pageCount} onClick={() => changePage(currentPage + 1)}>Дараах</button>
            </div>
          )}
        </section>

        {detail && <TitleDetails key={detail.id} title={detail} metadata={selectedMetadata} startWithTrailer={params.get("trailer") === "1"} onClose={closeDetails} />}
      </main>
    </div>
  );
}
