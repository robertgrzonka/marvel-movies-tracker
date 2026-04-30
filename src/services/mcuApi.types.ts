/** Shapes aligned with MCUAPI (https://github.com/AugustoMarcelo/mcuapi); dates arrive as ISO strings over JSON. */
export interface McuApiMovieJson {
  id: number;
  title: string;
  release_date?: string;
  duration?: number;
  overview?: string;
  cover_url?: string;
  trailer_url?: string;
  directed_by?: string;
  phase?: number;
  saga?: string;
  chronology?: number;
  imdb_id?: string;
}

export interface McuApiTvShowJson {
  id: number;
  title: string;
  overview?: string;
  cover_url?: string;
  trailer_url?: string;
  season?: number;
  number_episodes?: number;
  release_date?: string;
  last_aired_date?: string;
  directed_by?: string;
  phase?: number;
  saga?: string;
  chronology?: number;
  imdb_id?: string;
}

export interface McuApiListResponseMovie {
  data?: readonly McuApiMovieJson[];
  movies?: readonly McuApiMovieJson[];
}

export interface McuApiListResponseTvShow {
  data?: readonly McuApiTvShowJson[];
  tvshows?: readonly McuApiTvShowJson[];
  tvShows?: readonly McuApiTvShowJson[];
}
