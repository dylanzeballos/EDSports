import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../../core/services/api.service';

export interface League {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strLeagueAlternate?: string;
  strCountry?: string;
  strDescriptionEN?: string;
  strBadge?: string;
  strLogo?: string;
  strPoster?: string;
  strTrophy?: string;
  strNaming?: string;
  strComplete?: string;
  strSeason?: string;
  strCurrentSeason?: string;
  intFormedYear?: string;
  dateFirstEvent?: string;
  strGender?: string;
  strWebsite?: string;
  strFacebook?: string;
  strTwitter?: string;
  strYoutube?: string;
  strRSS?: string;
  strFanart1?: string;
  strFanart2?: string;
  strFanart3?: string;
  strFanart4?: string;
  strLocked?: string;
}

// API returns { countries: [...] } for search_all_leagues
export interface LeagueResponse {
  countries: League[];
}

// API returns { leagues: [...] } for lookupleague
export interface SingleLeagueResponse {
  leagues: League[];
}

export interface TableEntry {
  idStanding: string;
  intRank: string;
  idTeam: string;
  strTeam: string;
  strTeamBadge: string;
  idLeague: string;
  strLeague: string;
  strSeason: string;
  strForm: string;
  strDescription?: string;
  intPlayed: string;
  intWin: string;
  intLoss: string;
  intDraw: string;
  intGoalsFor: string;
  intGoalsAgainst: string;
  intGoalDifference: string;
  intPoints: string;
  dateUpdated: string;
}

export interface TableResponse {
  table: TableEntry[];
}

// Countries that have soccer leagues in the API
export const AVAILABLE_COUNTRIES = [
  'England',
  'Spain',
  'Germany',
  'Italy',
  'France',
  'Portugal',
  'Netherlands',
  'Belgium',
  'Turkey',
  'Scotland',
  'Switzerland',
  'Austria',
  'Poland',
  'Greece',
  'Denmark',
  'Sweden',
  'Norway',
  'Russia',
  'Brazil',
  'Argentina',
  'United States',
  'Mexico',
];

@Injectable({
  providedIn: 'root',
})
export class LeaguesService {
  private apiService = inject(ApiService);

  getLeaguesByCountry(country: string): Observable<League[]> {
    return this.apiService
      .get<LeagueResponse>(`search_all_leagues.php?c=${country}&d=Soccer`)
      .pipe(map((response) => response.countries || []));
  }

  getLeagueById(id: string): Observable<League | null> {
    return this.apiService
      .get<SingleLeagueResponse>(`lookupleague.php?id=${id}`)
      .pipe(map((response) => (response.leagues || [])[0] || null));
  }

  getLeagueTable(leagueId: string, season: string): Observable<TableEntry[]> {
    return this.apiService
      .get<TableResponse>(`lookuptable.php?l=${leagueId}&s=${season}`)
      .pipe(map((response) => response.table || []));
  }
}
