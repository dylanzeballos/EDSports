export interface Season {
  strSeason: string;
  strPoster?: string;
  strBadge?: string;
  strDescription?: string;
}

export interface SeasonsResponse {
  seasons: Season[] | null;
}
