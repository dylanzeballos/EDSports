export interface League {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strLeagueAlternate: string | null;
  intDivision?: string | null;
  idCup?: string | null;
  strCurrentSeason?: string | null;
  intFormedYear?: string | null;
  dateFirstEvent?: string | null;
  strGender?: string;
  strCountry?: string;
  strWebsite?: string;
  strFacebook?: string;
  strInstagram?: string;
  strTwitter?: string;
  strYoutube?: string;
  strDescriptionEN?: string;
  strDescriptionDE?: string;
  strDescriptionFR?: string;
  strDescriptionIT?: string;
  strDescriptionCN?: string;
  strDescriptionJP?: string;
  strDescriptionRU?: string;
  strDescriptionES?: string;
  strDescriptionPT?: string;
  strDescriptionSE?: string;
  strDescriptionNL?: string;
  strDescriptionHU?: string;
  strDescriptionNO?: string;
  strDescriptionPL?: string;
  strDescriptionIL?: string;
  strBadge?: string;
  strLogo?: string;
  strPoster?: string;
  strTrophy?: string;
  strBanner?: string;
  strFanart1?: string;
  strFanart2?: string;
  strFanart3?: string;
  strFanart4?: string;
  strComplete?: string;
  strLocked?: string;
}

export interface LeaguesResponse {
  leagues?: League[] | null;
  countries?: League[] | null; // API sometimes returns data in 'countries' array
}

export interface Season {
  strSeason: string;
}

export interface SeasonsResponse {
  seasons: Season[] | null;
}
