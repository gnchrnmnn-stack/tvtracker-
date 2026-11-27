import imdbTrailerIds from "./imdb-trailers.json";

type WatchLink = {
  label: string;
  href: string;
};

export type TitleWatchMetadata = {
  watch: WatchLink;
  trailer?: { href: string; embedUrl: string };
  seasons?: readonly {
    number: number;
    episodeCount: number;
    episodes: readonly { number: number; title: string; href?: string }[];
  }[];
};

const strangerThingsEpisodes = [
  [
    "The Vanishing of Will Byers",
    "The Weirdo on Maple Street",
    "Holly, Jolly",
    "The Body",
    "The Flea and the Acrobat",
    "The Monster",
    "The Bathtub",
    "The Upside Down",
  ],
  [
    "MADMAX",
    "Trick or Treat, Freak",
    "The Pollywog",
    "Will the Wise",
    "Dig Dug",
    "The Spy",
    "The Lost Sister",
    "The Mind Flayer",
    "The Gate",
  ],
  [
    "Suzie, Do You Copy?",
    "The Mall Rats",
    "The Case of the Missing Lifeguard",
    "The Sauna Test",
    "The Flayed",
    "E Pluribus Unum",
    "The Bite",
    "The Battle of Starcourt",
  ],
  [
    "The Hellfire Club",
    "Vecna’s Curse",
    "The Monster and the Superhero",
    "Dear Billy",
    "The Nina Project",
    "The Dive",
    "The Massacre at Hawkins Lab",
    "Papa",
    "The Piggyback",
  ],
  [
    "The Crawl",
    "The Vanishing of Holly Wheeler",
    "The Turnbow Trap",
    "Sorcerer",
    "Shock Jock",
    "Escape from Camazotz",
    "The Bridge",
    "The Rightside Up",
  ],
];

function youtubeTrailer(id: string) {
  return {
    href: `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
  };
}

const rankedTrailers: Readonly<Partial<Record<string, string>>> = imdbTrailerIds;

export function getTrailer(titleId: string) {
  const listedTrailer = watchMetadata[titleId]?.trailer;
  if (listedTrailer) return listedTrailer;
  const videoId = rankedTrailers[titleId];
  return videoId ? youtubeTrailer(videoId) : undefined;
}

export const watchMetadata: Readonly<Partial<Record<string, TitleWatchMetadata>>> = {
  "harry-potter": {
    watch: {
      label: "Apple TV-ээр үзэх",
      href: "https://tv.apple.com/us/movie/harry-potter-and-the-sorcerers-stone/umc.cmc.55wxtmrughu40phd8lgr6qejr",
    },
    trailer: youtubeTrailer("l91Km49W9qI"),
  },
  "stranger-things": {
    watch: {
      label: "Netflix-ээр үзэх",
      href: "https://www.netflix.com/title/80057281",
    },
    trailer: youtubeTrailer("b9EkMc79ZSU"),
    seasons: strangerThingsEpisodes.map((episodes, seasonIndex) => ({
      number: seasonIndex + 1,
      episodeCount: episodes.length,
      episodes: episodes.map((title, episodeIndex) => ({ number: episodeIndex + 1, title })),
    })),
  },
  "breaking-dawn": {
    watch: {
      label: "Lionsgate дээр үзэх сонголтууд",
      href: "https://www.lionsgate.com/movies/twilight-breaking-dawn-part-1",
    },
    trailer: youtubeTrailer("PQNLfo-SOR4"),
  },
  obsession: {
    watch: {
      label: "Focus Features дээр үзэх сонголтууд",
      href: "https://www.focusfeatures.com/obsession",
    },
    trailer: youtubeTrailer("TaaDkbG3I7g"),
  },
};
