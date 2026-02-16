import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TeamsService } from './teams.service';
import { LeaguesService, League } from '../leagues/leagues.service';
import { LoadingService } from '../../core/services/loading.service';
import { Team } from '../../core/models/team.model';
import { ICONS } from '../../shared/constants/icons.constant';
import { MOTION } from '../../shared/utils/motion.util';

// Lista estática de países principales para Soccer
const SOCCER_COUNTRIES = [
  'England',
  'Spain',
  'Germany',
  'Italy',
  'France',
  'Portugal',
  'Netherlands',
  'Brazil',
  'Argentina',
  'United States',
  'Mexico',
  'Belgium',
  'Turkey',
  'Russia',
  'Scotland',
  'Switzerland',
  'Austria',
  'Poland',
  'Greece',
  'Denmark',
  'Sweden',
  'Norway',
];

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="teams-container">
      <header class="teams-header">
        <h1 class="title">
          <span class="title-icon" [innerHTML]="icons.football"></span>
          Soccer Teams
        </h1>
        <p class="subtitle">Discover teams by league or country</p>
      </header>

      <div class="search-section">
        <div class="search-form">
          <div class="form-group">
            <label for="league" class="form-label">
              <span class="icon" [innerHTML]="icons.trophy"></span>
              Select League
            </label>
            <select
              id="league"
              [(ngModel)]="selectedLeague"
              (change)="onLeagueChange()"
              class="form-select"
            >
              <option value="">Choose a League</option>
              @for (league of soccerLeagues(); track league.idLeague) {
                <option [value]="league.strLeague">{{ league.strLeague }}</option>
              }
            </select>
          </div>
          <div class="form-group">
            <label for="country" class="form-label">
              <span class="icon" [innerHTML]="icons.globe"></span>
              Or Select Country
            </label>
            <select
              id="country"
              [(ngModel)]="selectedCountry"
              (change)="onCountryChange()"
              class="form-select"
            >
              <option value="">Choose a Country</option>
              @for (country of countries; track $index) {
                <option [value]="country">{{ country }}</option>
              }
            </select>
          </div>
          <button (click)="resetFilters()" class="search-btn secondary">
            <span class="icon" [innerHTML]="icons.close"></span>
            Clear
          </button>
        </div>
        @if (selectedLeague) {
          <p class="search-info">
            Showing teams from <strong>{{ selectedLeague }}</strong>
          </p>
        }
      </div>

      @if (loading()) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Loading teams...</p>
        </div>
      }

      @if (error()) {
        <div class="error-state">
          <p class="error-message">{{ error() }}</p>
          <button class="retry-btn" (click)="loadDefaultTeams()">Try Again</button>
        </div>
      }

      @if (!loading() && !error() && teams().length > 0) {
        <div class="teams-grid">
          @for (team of teams(); track team.idTeam) {
            <a [routerLink]="['/teams', team.idTeam]" class="team-card">
              <div class="team-card-inner">
                @if (getTeamFanart(team)) {
                  <div
                    class="team-fanart"
                    [style.background-image]="'url(' + getTeamFanart(team) + ')'"
                  >
                    <div class="fanart-overlay"></div>
                  </div>
                }

                <div class="team-card-content">
                  @if (team.strTeamBadge) {
                    <div class="team-badge-wrapper">
                      <img
                        [src]="team.strTeamBadge"
                        [alt]="team.strTeam"
                        class="team-badge"
                        loading="lazy"
                      />
                    </div>
                  }
                  <div class="team-info">
                    <h2 class="team-name">{{ team.strTeam }}</h2>
                    @if (team.strAlternate) {
                      <p class="team-alternate">{{ team.strAlternate }}</p>
                    }
                    @if (team.strLeague) {
                      <p class="team-league">
                        <span class="icon" [innerHTML]="icons.trophy"></span>
                        {{ team.strLeague }}
                      </p>
                    }
                    @if (team.strStadium) {
                      <p class="team-stadium">
                        <span class="icon" [innerHTML]="icons.stadium"></span>
                        {{ team.strStadium }}
                      </p>
                    }
                    @if (team.intFormedYear) {
                      <p class="team-founded">
                        <span class="icon" [innerHTML]="icons.calendar"></span>
                        Founded {{ team.intFormedYear }}
                      </p>
                    }
                  </div>
                  <div class="card-arrow">
                    <span class="icon" [innerHTML]="icons.arrowRight"></span>
                  </div>
                </div>
              </div>
            </a>
          }
        </div>
      } @else if (!loading() && !error() && searchPerformed()) {
        <div class="no-results">
          <span class="icon large" [innerHTML]="icons.search"></span>
          <p>No teams found. Try selecting a different league.</p>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .teams-container {
        min-height: 100vh;
        padding: 2rem;
        background: #0b0b0f;
      }

      .teams-header {
        text-align: center;
        margin-bottom: 2rem;
      }

      .title {
        font-size: clamp(2rem, 5vw, 3rem);
        font-weight: 700;
        color: #fff;
        margin: 0 0 0.5rem 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
      }

      .title-icon {
        display: inline-flex;
        width: 40px;
        height: 40px;
        color: #00f0ff;
      }

      .subtitle {
        font-size: 1.125rem;
        color: rgba(255, 255, 255, 0.5);
        margin: 0;
      }

      .search-section {
        max-width: 900px;
        margin: 0 auto 3rem;
      }

      .search-form {
        display: grid;
        grid-template-columns: 2fr 2fr auto;
        gap: 1rem;
        align-items: end;
      }

      @media (max-width: 768px) {
        .search-form {
          grid-template-columns: 1fr;
        }
      }

      .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .form-label {
        font-size: 0.875rem;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.6);
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .form-select {
        height: 46px;
        padding: 0.75rem 1rem;
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.2);
        border-radius: 8px;
        color: #fff;
        font-size: 1rem;
        cursor: pointer;
        transition: all 0.2s;
      }

      .form-select:focus {
        outline: none;
        border-color: #00f0ff;
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.15);
      }

      .search-btn {
        height: 46px;
        padding: 0.75rem 1.5rem;
        background: #00f0ff;
        color: #0b0b0f;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
      }

      .search-btn.secondary {
        background: transparent;
        border: 1px solid rgba(0, 240, 255, 0.3);
        color: #00f0ff;
      }

      .search-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.3);
      }

      .loading-state,
      .error-state,
      .no-results {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 300px;
        color: rgba(255, 255, 255, 0.6);
      }

      .spinner {
        width: 48px;
        height: 48px;
        border: 3px solid rgba(255, 255, 255, 0.1);
        border-top-color: #00f0ff;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .error-message {
        color: #fff;
        margin-bottom: 1rem;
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

      .teams-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.5rem;
      }

      .team-card {
        text-decoration: none;
        color: inherit;
      }

      .team-card-inner {
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.1);
        border-radius: 16px;
        overflow: hidden;
        transition: all 0.3s;
        height: 100%;
        position: relative;
      }

      .team-card:hover .team-card-inner {
        transform: translateY(-4px);
        border-color: rgba(0, 240, 255, 0.3);
        box-shadow: 0 10px 40px rgba(0, 240, 255, 0.1);
      }

      .team-fanart {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 100px;
        background-size: cover;
        background-position: center;
      }

      .fanart-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(to bottom, transparent, #111118);
      }

      .team-card-content {
        position: relative;
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
      }

      .team-badge-wrapper {
        width: 80px;
        height: 80px;
        margin: 0 auto 1rem;
        background: #0b0b0f;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid rgba(0, 240, 255, 0.2);
      }

      .team-card:has(.team-fanart) .team-badge-wrapper {
        margin-top: 2rem;
      }

      .team-badge {
        width: 60px;
        height: 60px;
        object-fit: contain;
      }

      .team-info {
        flex: 1;
        text-align: center;
      }

      .team-name {
        font-size: 1.125rem;
        font-weight: 600;
        color: #fff;
        margin: 0 0 0.25rem;
      }

      .team-alternate {
        font-size: 0.8125rem;
        color: rgba(255, 255, 255, 0.5);
        margin: 0 0 1rem;
      }

      .team-league,
      .team-stadium,
      .team-founded {
        font-size: 0.875rem;
        color: rgba(255, 255, 255, 0.6);
        margin: 0.25rem 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
      }

      .icon {
        display: inline-flex;
        width: 16px;
        height: 16px;
        flex-shrink: 0;
      }

      .icon svg {
        width: 100%;
        height: 100%;
      }

      .icon.large {
        width: 64px;
        height: 64px;
        margin-bottom: 1rem;
        opacity: 0.3;
      }

      .card-arrow {
        position: absolute;
        bottom: 1rem;
        right: 1rem;
        width: 36px;
        height: 36px;
        background: rgba(0, 240, 255, 0.1);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
      }

      .card-arrow .icon {
        width: 18px;
        height: 18px;
        color: #00f0ff;
      }

      .team-card:hover .card-arrow {
        background: rgba(0, 240, 255, 0.2);
        transform: translateX(4px);
      }

      .search-info {
        margin-top: 1rem;
        padding: 0.75rem 1rem;
        background: rgba(0, 240, 255, 0.1);
        border: 1px solid rgba(0, 240, 255, 0.2);
        border-radius: 8px;
        color: #00f0ff;
        text-align: center;
      }
    `,
  ],
})
export class TeamsComponent implements OnInit {
  teams = signal<Team[]>([]);
  soccerLeagues = signal<League[]>([]);
  error = signal<string | null>(null);
  selectedCountry = '';
  selectedLeague = '';
  searchPerformed = signal(false);
  icons = ICONS;
  countries = SOCCER_COUNTRIES;

  private readonly DEFAULT_COUNTRY = 'England';

  constructor(
    private teamsService: TeamsService,
    private leaguesService: LeaguesService,
    protected loadingService: LoadingService,
  ) {}

  get loading() {
    return this.loadingService.isLoading;
  }

  ngOnInit(): void {
    this.loadLeaguesByCountry(this.DEFAULT_COUNTRY);
    this.loadDefaultTeams();
  }

  loadLeaguesByCountry(country: string): void {
    this.leaguesService.getLeaguesByCountry(country).subscribe({
      next: (leagues) => {
        this.soccerLeagues.set(leagues);
      },
      error: () => {
        this.soccerLeagues.set([]);
      },
    });
  }

  loadDefaultTeams(): void {
    this.error.set(null);
    this.searchPerformed.set(true);

    this.teamsService.searchTeamsByLeague('English Premier League').subscribe({
      next: (data) => {
        this.teams.set(data.teams || []);
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to load teams');
      },
    });
  }

  onLeagueChange(): void {
    if (this.selectedLeague) {
      this.selectedCountry = '';
      this.searchByLeague();
    }
  }

  onCountryChange(): void {
    if (this.selectedCountry) {
      this.selectedLeague = '';
      this.loadLeaguesByCountry(this.selectedCountry);
      this.teams.set([]);
    }
  }

  searchByLeague(): void {
    this.error.set(null);
    this.searchPerformed.set(true);

    this.teamsService.searchTeamsByLeague(this.selectedLeague).subscribe({
      next: (data) => {
        this.teams.set(data.teams || []);
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to load teams');
      },
    });
  }

  resetFilters(): void {
    this.selectedCountry = '';
    this.selectedLeague = '';
    this.teams.set([]);
    this.searchPerformed.set(false);
  }

  getTeamFanart(team: Team): string | null {
    return (
      team.strTeamFanart1 ||
      team.strTeamFanart2 ||
      team.strTeamFanart3 ||
      team.strTeamFanart4 ||
      null
    );
  }
}
