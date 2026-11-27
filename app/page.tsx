import { Suspense } from "react";
import Catalog, { type BackendMovie } from "./catalog";
import { ProfileGate } from "./profile-gate";

async function fetchMovies(): Promise<BackendMovie[] | null> {
  const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:3000";

  try {
    const response = await fetch(new URL("/movies", backendUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Movies API returned ${response.status}`);
    const movies = await response.json();
    if (!Array.isArray(movies)) throw new Error("Expected a list of movies");
    return movies;
  } catch {
    return null;
  }
}

async function MovieLibrary() {
  const movies = await fetchMovies();
  return <Catalog movies={movies ?? []} unavailable={movies === null} />;
}

export default function Home() {
  return (
    <ProfileGate>
      <Suspense fallback={<p className="cinema-loading" role="status">Киноны санг ачаалж байна…</p>}>
        <MovieLibrary />
      </Suspense>
    </ProfileGate>
  );
}
