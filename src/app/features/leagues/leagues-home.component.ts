import { Component, OnInit, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LeaguesService, League, AVAILABLE_COUNTRIES } from './leagues.service';

@Component({
  selector: 'app-leagues-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="leagues-container">
      <header class="header">
        <h1 class="title">Soccer Leagues</h1>
        <p class="subtitle">Explore leagues from around the world</p>
      </header>

      <div class="controls-section">
        <div class="country-selector">
          <label for="country-select" class="selector-label">
            <svg
              class="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path
                d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
              />
            </svg>
            Select Country
          </label>
          <select
            id="country-select"
            class="country-select"
            [(ngModel)]="selectedCountry"
            (change)="onCountryChange()"
          >
            @for (country of availableCountries; track country) {
              <option [value]="country">{{ country }}</option>
            }
          </select>
        </div>

        <div class="search-wrapper">
          <div class="search-box">
            <svg
              class="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              class="search-input"
              placeholder="Search leagues..."
              [value]="searchTerm()"
              (input)="onSearch($event)"
            />
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="loading">
          <div class="spinner"></div>
          <p>Loading leagues...</p>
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
          <button class="retry-btn" (click)="loadLeagues()">Retry</button>
        </div>
      }

      @if (!loading() && !error()) {
        <div class="leagues-grid">
          @for (league of filteredLeagues(); track league.idLeague) {
            <a class="league-card" [routerLink]="['/leagues', league.idLeague]">
              <div class="card-glow"></div>
              <div class="card-content">
                <div class="league-visual">
                  @if (league.strBadge) {
                    <img [src]="league.strBadge" [alt]="league.strLeague" class="league-badge" />
                  } @else if (league.strLogo) {
                    <img [src]="league.strLogo" [alt]="league.strLeague" class="league-logo" />
                  } @else {
                    <div class="placeholder-badge">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 2v20M2 12h20" />
                      </svg>
                    </div>
                  }

                  @if (league.strTrophy) {
                    <img [src]="league.strTrophy" alt="Trophy" class="trophy-icon" />
                  }
                </div>

                <div class="league-info">
                  <h2 class="league-name">{{ league.strLeague }}</h2>
                  @if (league.strLeagueAlternate) {
                    <p class="league-alt">{{ league.strLeagueAlternate }}</p>
                  }

                  <div class="league-meta">
                    <span class="country-tag">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      {{ league.strCountry }}
                    </span>

                    @if (league.intFormedYear) {
                      <span class="year-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                          <line x1="16" x2="16" y1="2" y2="6" />
                          <line x1="8" x2="8" y1="2" y2="6" />
                          <line x1="3" x2="21" y1="10" y2="10" />
                        </svg>
                        Est. {{ league.intFormedYear }}
                      </span>
                    }
                  </div>

                  @if (league.strCurrentSeason) {
                    <p class="current-season">Season: {{ league.strCurrentSeason }}</p>
                  }
                </div>

                <div class="arrow">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </div>
              </div>

              @if (league.strFanart1) {
                <div
                  class="card-fanart"
                  [style.background-image]="'url(' + league.strFanart1 + ')'"
                >
                  <div class="fanart-overlay"></div>
                </div>
              }
            </a>
          }
        </div>

        @if (filteredLeagues().length === 0) {
          <div class="empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <p>No leagues found for {{ selectedCountry() }}</p>
          </div>
        }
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

      .leagues-container {
        max-width: 1400px;
        margin: 0 auto;
        padding: 2rem;
      }

      .header {
        margin-bottom: 2rem;
      }

      .title {
        font-size: 2.5rem;
        font-weight: 700;
        margin: 0 0 0.5rem;
        color: #fff;
      }

      .subtitle {
        font-size: 1.125rem;
        color: rgba(255, 255, 255, 0.5);
        margin: 0;
      }

      .controls-section {
        display: flex;
        align-items: flex-end;
        gap: 1rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
      }

      .country-selector {
        flex: 0 0 auto;
        display: flex;
        flex-direction: column;
      }

      .selector-label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 0.5rem;
      }

      .selector-label .icon {
        width: 16px;
        height: 16px;
      }

      .country-select {
        height: 46px;
        padding: 0.75rem 1rem;
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.3);
        border-radius: 8px;
        color: #fff;
        font-size: 1rem;
        cursor: pointer;
        min-width: 200px;
        transition: all 0.2s;
      }

      .country-select:focus {
        outline: none;
        border-color: #00f0ff;
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.15);
      }

      .search-wrapper {
        flex: 1;
        min-width: 250px;
        display: flex;
        align-items: center;
      }

      .search-box {
        position: relative;
        width: 100%;
        display: flex;
        align-items: center;
      }

      .search-icon {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        width: 20px;
        height: 20px;
        color: rgba(255, 255, 255, 0.4);
        pointer-events: none;
        z-index: 2;
      }

      .search-input {
        width: 100%;
        height: 46px;
        padding: 0.75rem 1rem 0.75rem 2.75rem;
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.2);
        border-radius: 8px;
        color: #fff;
        font-size: 1rem;
        transition: all 0.2s;
      }

      .search-input:focus {
        outline: none;
        border-color: #00f0ff;
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.15);
      }

      .loading,
      .error,
      .empty {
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

      .leagues-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 1.5rem;
      }

      .league-card {
        position: relative;
        background: #111118;
        border: 1px solid rgba(0, 240, 255, 0.1);
        border-radius: 16px;
        overflow: hidden;
        text-decoration: none;
        color: inherit;
        transition: all 0.3s;
      }

      .league-card:hover {
        transform: translateY(-4px);
        border-color: rgba(0, 240, 255, 0.3);
        box-shadow: 0 10px 40px rgba(0, 240, 255, 0.1);
      }

      .league-card:hover .arrow {
        transform: translateX(4px);
        color: #00f0ff;
      }

      .card-glow {
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 50% 0%, rgba(0, 240, 255, 0.1) 0%, transparent 60%);
        opacity: 0;
        transition: opacity 0.3s;
      }

      .league-card:hover .card-glow {
        opacity: 1;
      }

      .card-fanart {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 120px;
        background-size: cover;
        background-position: center;
        opacity: 0.3;
      }

      .fanart-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(to bottom, transparent, #111118);
      }

      .card-content {
        position: relative;
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        z-index: 1;
      }

      .league-visual {
        position: relative;
        width: 80px;
        height: 80px;
        flex-shrink: 0;
      }

      .league-badge,
      .league-logo {
        width: 100%;
        height: 100%;
        object-fit: contain;
        background: #0b0b0f;
        border-radius: 12px;
        padding: 8px;
        border: 1px solid rgba(0, 240, 255, 0.1);
      }

      .placeholder-badge {
        width: 100%;
        height: 100%;
        background: #0b0b0f;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(0, 240, 255, 0.1);
      }

      .placeholder-badge svg {
        width: 40px;
        height: 40px;
      }

      .trophy-icon {
        position: absolute;
        bottom: -5px;
        right: -5px;
        width: 32px;
        height: 32px;
        object-fit: contain;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5));
      }

      .league-info {
        flex: 1;
        min-width: 0;
      }

      .league-name {
        font-size: 1.125rem;
        font-weight: 600;
        margin: 0 0 0.25rem;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .league-alt {
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.4);
        margin: 0 0 0.75rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .league-meta {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        margin-bottom: 0.5rem;
      }

      .country-tag,
      .year-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0.5rem;
        background: rgba(0, 240, 255, 0.1);
        border: 1px solid rgba(0, 240, 255, 0.2);
        border-radius: 20px;
        font-size: 0.75rem;
        color: #00f0ff;
      }

      .country-tag svg,
      .year-badge svg {
        width: 12px;
        height: 12px;
      }

      .current-season {
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.4);
        margin: 0;
      }

      .arrow {
        width: 24px;
        height: 24px;
        color: rgba(255, 255, 255, 0.3);
        transition: all 0.2s;
        flex-shrink: 0;
      }

      @media (max-width: 640px) {
        .leagues-container {
          padding: 1rem;
        }

        .title {
          font-size: 2rem;
        }

        .leagues-grid {
          grid-template-columns: 1fr;
        }

        .controls-section {
          flex-direction: column;
        }
      }
    `,
  ],
})
export class LeaguesHomeComponent implements OnInit {
  private leaguesService = inject(LeaguesService);

  leagues = signal<League[]>([]);
  filteredLeagues = signal<League[]>([]);
  selectedCountry = signal('England');
  searchTerm = signal('');
  loading = signal(false);
  error = signal<string | null>(null);
  availableCountries = AVAILABLE_COUNTRIES;

  ngOnInit(): void {
    this.loadLeagues();
  }

  loadLeagues(): void {
    this.loading.set(true);
    this.error.set(null);

    this.leaguesService.getLeaguesByCountry(this.selectedCountry()).subscribe({
      next: (leagues: League[]) => {
        this.leagues.set(leagues);
        this.filteredLeagues.set(leagues);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  onCountryChange(): void {
    this.searchTerm.set('');
    this.loadLeagues();
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value.toLowerCase();
    this.searchTerm.set(term);

    const filtered = this.leagues().filter(
      (league) =>
        league.strLeague.toLowerCase().includes(term) ||
        (league.strLeagueAlternate?.toLowerCase().includes(term) ?? false),
    );

    this.filteredLeagues.set(filtered);
  }
}
