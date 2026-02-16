import { Component, OnInit, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LeaguesService, League, TableEntry } from './leagues.service';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../../core/models/team.model';

@Component({
  selector: 'app-league-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="league-detail-container">
      <button class="back-btn" (click)="goBack()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back to Leagues
      </button>

      @if (loading()) {
        <div class="loading">
          <div class="spinner"></div>
          <p>Loading league details...</p>
        </div>
      }

      @if (error()) {
        <div class="error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p>{{ error() }}</p>
          <button class="retry-btn" (click)="loadLeagueData()">Retry</button>
        </div>
      }

      @if (league() && !loading() && !error()) {
        <div class="league-content">
          <!-- League Header -->
          <header class="league-header">
            <div class="header-content">
              <div class="league-visual">
                @if (league()?.strBadge) {
                  <img
                    [src]="league()?.strBadge"
                    [alt]="league()?.strLeague"
                    class="league-badge"
                  />
                } @else if (league()?.strLogo) {
                  <img [src]="league()?.strLogo" [alt]="league()?.strLeague" class="league-logo" />
                }
                @if (league()?.strTrophy) {
                  <img [src]="league()?.strTrophy" alt="Trophy" class="trophy-image" />
                }
              </div>

              <div class="league-info">
                <h1 class="league-title">{{ league()?.strLeague }}</h1>
                @if (league()?.strLeagueAlternate) {
                  <p class="league-subtitle">{{ league()?.strLeagueAlternate }}</p>
                }

                <div class="league-meta">
                  <span class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {{ league()?.strCountry }}
                  </span>

                  @if (league()?.intFormedYear) {
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                        <line x1="16" x2="16" y1="2" y2="6" />
                        <line x1="8" x2="8" y1="2" y2="6" />
                        <line x1="3" x2="21" y1="10" y2="10" />
                      </svg>
                      Founded {{ league()?.intFormedYear }}
                    </span>
                  }

                  @if (league()?.strCurrentSeason) {
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 6v6l4 2" />
                      </svg>
                      {{ league()?.strCurrentSeason }}
                    </span>
                  }
                </div>
              </div>
            </div>

            @if (league()?.strFanart1) {
              <div
                class="header-fanart"
                [style.background-image]="'url(' + league()?.strFanart1 + ')'"
              >
                <div class="fanart-overlay"></div>
              </div>
            }
          </header>

          <!-- League Description -->
          @if (league()?.strDescriptionEN) {
            <section class="description-section">
              <h2>About</h2>
              <p>{{ league()?.strDescriptionEN }}</p>
            </section>
          }

          <!-- League Table -->
          @if (table().length > 0) {
            <section class="table-section">
              <h2>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 3v18h18" />
                  <path d="M15 9l-5 5-5-5" />
                  <path d="M15 15l-5-5-5 5" />
                </svg>
                Standings
              </h2>
              <div class="table-container">
                <table class="standings-table">
                  <thead>
                    <tr>
                      <th class="pos">Pos</th>
                      <th class="team">Team</th>
                      <th class="stats">P</th>
                      <th class="stats">W</th>
                      <th class="stats">D</th>
                      <th class="stats">L</th>
                      <th class="stats">GF</th>
                      <th class="stats">GA</th>
                      <th class="stats">GD</th>
                      <th class="points">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (entry of table(); track entry.idStanding) {
                      <tr
                        [class.top-4]="+entry.intRank <= 4"
                        [class.bottom-3]="shouldHighlightBottom(entry)"
                      >
                        <td class="pos">{{ entry.intRank }}</td>
                        <td class="team">
                          <a [routerLink]="['/teams', entry.idTeam]" class="team-link">
                            @if (entry.strTeamBadge) {
                              <img
                                [src]="entry.strTeamBadge"
                                [alt]="entry.strTeam"
                                class="team-badge-small"
                              />
                            }
                            <span>{{ entry.strTeam }}</span>
                          </a>
                        </td>
                        <td class="stats">{{ entry.intPlayed }}</td>
                        <td class="stats">{{ entry.intWin }}</td>
                        <td class="stats">{{ entry.intDraw }}</td>
                        <td class="stats">{{ entry.intLoss }}</td>
                        <td class="stats">{{ entry.intGoalsFor }}</td>
                        <td class="stats">{{ entry.intGoalsAgainst }}</td>
                        <td
                          class="stats"
                          [class.positive]="+entry.intGoalDifference > 0"
                          [class.negative]="+entry.intGoalDifference < 0"
                        >
                          {{ entry.intGoalDifference }}
                        </td>
                        <td class="points">{{ entry.intPoints }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }

          <!-- Teams Section -->
          @if (teams().length > 0) {
            <section class="teams-section">
              <h2>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Participating Teams ({{ teams().length }})
              </h2>
              <div class="teams-grid">
                @for (team of teams(); track team.idTeam) {
                  <a class="team-card" [routerLink]="['/teams', team.idTeam]">
                    <div class="team-card-inner">
                      @if (team.strTeamBadge) {
                        <img [src]="team.strTeamBadge" [alt]="team.strTeam" class="team-badge" />
                      } @else {
                        <div class="team-badge-placeholder">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 2v20M2 12h20" />
                          </svg>
                        </div>
                      }
                      <h3 class="team-name">{{ team.strTeam }}</h3>
                      @if (team.strStadium) {
                        <p class="team-stadium">{{ team.strStadium }}</p>
                      }
                    </div>
                  </a>
                }
              </div>
            </section>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: #0b0b0f;
        color: #fff;
      }

      .league-detail-container {
        max-width: 1400px;
        margin: 0 auto;
        padding: 2rem;
      }

      .back-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.25rem;
        background: transparent;
        border: 1px solid rgba(0, 240, 255, 0.3);
        border-radius: 8px;
        color: #00f0ff;
        font-size: 0.875rem;
        cursor: pointer;
        margin-bottom: 2rem;
        transition: all 0.2s;
      }

      .back-btn:hover {
        background: rgba(0, 240, 255, 0.1);
        border-color: #00f0ff;
      }

      .back-btn svg {
        width: 18px;
        height: 18px;
      }

      .loading,
      .error {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 400px;
        gap: 1rem;
        color: rgba(255, 255, 255, 0.6);
      }

      .spinner {
        width: 48px;
        height: 48px;
        border: 3px solid rgba(255, 255, 255, 0.1);
        border-top-color: #00f0ff;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .retry-btn {
        padding: 0.75rem 1.5rem;
        background: transparent;
        border: 1px solid #00f0ff;
        border-radius: 8px;
        color: #00f0ff;
        cursor: pointer;
        transition: all 0.2s;
      }

      .retry-btn:hover {
        background: #00f0ff;
        color: #0b0b0f;
      }

      .league-header {
        position: relative;
        background: linear-gradient(135deg, #111118 0%, #1a1a24 100%);
        border: 1px solid rgba(0, 240, 255, 0.1);
        border-radius: 20px;
        padding: 2rem;
        margin-bottom: 2rem;
        overflow: hidden;
      }

      .header-fanart {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-size: cover;
        background-position: center;
        opacity: 0.2;
      }

      .fanart-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, rgba(11, 11, 15, 0.9) 0%, rgba(17, 17, 24, 0.95) 100%);
      }

      .header-content {
        position: relative;
        display: flex;
        align-items: center;
        gap: 2rem;
        z-index: 1;
      }

      .league-visual {
        position: relative;
        width: 120px;
        height: 120px;
        flex-shrink: 0;
      }

      .league-badge,
      .league-logo {
        width: 100%;
        height: 100%;
        object-fit: contain;
        background: #0b0b0f;
        border-radius: 16px;
        padding: 12px;
        border: 2px solid rgba(0, 240, 255, 0.2);
      }

      .trophy-image {
        position: absolute;
        bottom: -10px;
        right: -10px;
        width: 50px;
        height: 50px;
        object-fit: contain;
        filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5));
      }

      .league-info {
        flex: 1;
      }

      .league-title {
        font-size: 2.5rem;
        font-weight: 700;
        margin: 0 0 0.5rem;
        color: #fff;
      }

      .league-subtitle {
        font-size: 1.125rem;
        color: rgba(255, 255, 255, 0.5);
        margin: 0 0 1rem;
      }

      .league-meta {
        display: flex;
        gap: 1.5rem;
        flex-wrap: wrap;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9375rem;
        color: rgba(255, 255, 255, 0.7);
      }

      .meta-item svg {
        width: 18px;
        height: 18px;
        color: #00f0ff;
      }

      .description-section {
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.1);
        border-radius: 16px;
        padding: 2rem;
        margin-bottom: 2rem;
      }

      .description-section h2 {
        font-size: 1.5rem;
        margin: 0 0 1rem;
        color: #fff;
      }

      .description-section p {
        font-size: 1rem;
        line-height: 1.7;
        color: rgba(255, 255, 255, 0.7);
        margin: 0;
      }

      .table-section {
        margin-bottom: 2rem;
      }

      .table-section h2 {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.5rem;
        margin: 0 0 1.5rem;
        color: #fff;
      }

      .table-section h2 svg {
        width: 24px;
        height: 24px;
        color: #00f0ff;
      }

      .table-container {
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.1);
        border-radius: 16px;
        overflow-x: auto;
      }

      .standings-table {
        width: 100%;
        border-collapse: collapse;
      }

      .standings-table th {
        padding: 1rem;
        text-align: left;
        font-weight: 600;
        font-size: 0.875rem;
        color: rgba(255, 255, 255, 0.5);
        border-bottom: 1px solid rgba(0, 240, 255, 0.1);
      }

      .standings-table td {
        padding: 1rem;
        font-size: 0.9375rem;
        border-bottom: 1px solid rgba(0, 240, 255, 0.05);
      }

      .standings-table tr:hover {
        background: rgba(0, 240, 255, 0.05);
      }

      .standings-table tr.top-4 {
        background: rgba(0, 240, 255, 0.1);
      }

      .standings-table tr.bottom-3 {
        background: rgba(255, 50, 50, 0.1);
      }

      .pos {
        width: 50px;
        text-align: center;
        font-weight: 700;
      }

      .team {
        min-width: 200px;
      }

      .team-link {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-decoration: none;
        color: inherit;
        transition: color 0.2s;
      }

      .team-link:hover {
        color: #00f0ff;
      }

      .team-badge-small {
        width: 28px;
        height: 28px;
        object-fit: contain;
      }

      .stats {
        width: 50px;
        text-align: center;
        color: rgba(255, 255, 255, 0.6);
      }

      .stats.positive {
        color: #00f0ff;
      }

      .stats.negative {
        color: #ff4444;
      }

      .points {
        width: 60px;
        text-align: center;
        font-weight: 700;
        color: #00f0ff;
      }

      .teams-section h2 {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.5rem;
        margin: 0 0 1.5rem;
        color: #fff;
      }

      .teams-section h2 svg {
        width: 24px;
        height: 24px;
        color: #00f0ff;
      }

      .teams-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap: 1rem;
      }

      .team-card {
        text-decoration: none;
        color: inherit;
      }

      .team-card-inner {
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.1);
        border-radius: 12px;
        padding: 1.5rem;
        text-align: center;
        transition: all 0.3s;
      }

      .team-card:hover .team-card-inner {
        transform: translateY(-4px);
        border-color: rgba(0, 240, 255, 0.3);
        box-shadow: 0 10px 30px rgba(0, 240, 255, 0.1);
      }

      .team-badge {
        width: 64px;
        height: 64px;
        object-fit: contain;
        margin-bottom: 0.75rem;
      }

      .team-badge-placeholder {
        width: 64px;
        height: 64px;
        margin: 0 auto 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.2);
      }

      .team-badge-placeholder svg {
        width: 32px;
        height: 32px;
      }

      .team-name {
        font-size: 0.875rem;
        font-weight: 600;
        margin: 0 0 0.25rem;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .team-stadium {
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.4);
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      @media (max-width: 768px) {
        .league-detail-container {
          padding: 1rem;
        }

        .header-content {
          flex-direction: column;
          text-align: center;
        }

        .league-title {
          font-size: 1.75rem;
        }

        .league-meta {
          justify-content: center;
        }

        .standings-table th,
        .standings-table td {
          padding: 0.75rem 0.5rem;
          font-size: 0.875rem;
        }

        .team {
          min-width: 150px;
        }
      }
    `,
  ],
})
export class LeagueDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private leaguesService = inject(LeaguesService);
  private teamsService = inject(TeamsService);

  league = signal<League | null>(null);
  table = signal<TableEntry[]>([]);
  teams = signal<Team[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadLeagueData();
  }

  loadLeagueData(): void {
    const leagueId = this.route.snapshot.paramMap.get('id');
    if (!leagueId) {
      this.error.set('No league ID provided');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.leaguesService.getLeagueById(leagueId).subscribe({
      next: (league) => {
        this.league.set(league);

        if (league) {
          if (league.strCurrentSeason) {
            this.loadTable(leagueId, league.strCurrentSeason);
          }
          this.loadTeams(league.strLeague);
        }

        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  loadTable(leagueId: string, season: string): void {
    this.leaguesService.getLeagueTable(leagueId, season).subscribe({
      next: (table) => {
        this.table.set(table);
      },
      error: () => {
        this.table.set([]);
      },
    });
  }

  loadTeams(leagueName: string): void {
    this.teamsService.searchTeamsByLeague(leagueName).subscribe({
      next: (response: { teams: Team[] | null }) => {
        this.teams.set(response.teams || []);
      },
      error: () => {
        this.teams.set([]);
      },
    });
  }

  shouldHighlightBottom(entry: TableEntry): boolean {
    const totalTeams = this.table().length;
    const rank = +entry.intRank;
    return rank > totalTeams - 3;
  }

  goBack(): void {
    this.router.navigate(['/leagues']);
  }
}
