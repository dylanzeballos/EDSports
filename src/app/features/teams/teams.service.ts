import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Team, TeamsResponse } from '../../core/models/team.model';
import { SeasonsResponse } from '../../core/models/season.model';

@Injectable({
  providedIn: 'root',
})
export class TeamsService {
  private apiService = inject(ApiService);

  searchTeamsByLeague(league: string): Observable<TeamsResponse> {
    return this.apiService.get<TeamsResponse>(`search_all_teams.php?l=${league}`);
  }

  searchTeamsByCountry(country: string): Observable<TeamsResponse> {
    return this.apiService.get<TeamsResponse>(`search_all_teams.php?s=Soccer&c=${country}`);
  }

  getTeamById(teamId: string): Observable<{ teams: Team[] }> {
    return this.apiService.get<{ teams: Team[] }>(`lookupteam.php?id=${teamId}`);
  }

  getSeasonsByLeague(leagueId: string): Observable<SeasonsResponse> {
    return this.apiService.get<SeasonsResponse>(`search_all_seasons.php?id=${leagueId}`);
  }
}
