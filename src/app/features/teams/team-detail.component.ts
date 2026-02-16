import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamsService } from '../teams/teams.service';
import { LoadingService } from '../../core/services/loading.service';
import { Team } from '../../core/models/team.model';
import { Season } from '../../core/models/season.model';
import { ICONS } from '../../shared/constants/icons.constant';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe],
  template: `
    <div class="team-detail-container">
      <button class="back-btn" (click)="goBack()">
        <span class="icon" [innerHTML]="icons.arrowLeft"></span>
        Back to Teams
      </button>

      @if (loading()) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Loading team details...</p>
        </div>
      }

      @if (error()) {
        <div class="error-state">
          <p class="error-message">{{ error() }}</p>
          <button class="retry-btn" (click)="loadTeamData()">Retry</button>
        </div>
      }

      @if (team() && !loading() && !error()) {
        <div class="team-content">
          <!-- Team Header -->
          <header
            class="team-header"
            [style.background]="
              'linear-gradient(135deg, ' +
              (team()?.strColour1 || '#27ae60') +
              ' 0%, ' +
              (team()?.strColour2 || '#2ecc71') +
              ' 100%)'
            "
          >
            <div class="header-content">
              @if (team()?.strTeamBadge) {
                <div class="team-badge-container">
                  <img
                    [src]="team()?.strTeamBadge"
                    [alt]="team()?.strTeam"
                    class="team-badge-large"
                  />
                </div>
              }
              <div class="team-info">
                <h1 class="team-title">{{ team()?.strTeam }}</h1>
                @if (team()?.strAlternate) {
                  <p class="team-alternate">{{ team()?.strAlternate }}</p>
                }
                <div class="team-meta">
                  @if (team()?.strCountry) {
                    <span class="meta-item">
                      <span class="icon" [innerHTML]="icons.globe"></span>
                      {{ team()?.strCountry }}
                    </span>
                  }
                  @if (team()?.intFormedYear) {
                    <span class="meta-item">
                      <span class="icon" [innerHTML]="icons.calendar"></span>
                      Founded {{ team()?.intFormedYear }}
                    </span>
                  }
                  @if (team()?.strSport) {
                    <span class="meta-item">
                      <span class="icon" [innerHTML]="icons.football"></span>
                      {{ team()?.strSport }}
                    </span>
                  }
                </div>
              </div>
            </div>
          </header>

          <!-- Team Details -->
          <div class="details-grid">
            <!-- Main Info -->
            <div class="main-info">
              @if (team()?.strDescriptionEN) {
                <section class="info-section">
                  <h2>About</h2>
                  <p class="description">{{ team()?.strDescriptionEN }}</p>
                </section>
              }

              <!-- Stadium Info -->
              @if (team()?.strStadium) {
                <section class="info-section stadium-section">
                  <h2>
                    <span class="icon" [innerHTML]="icons.stadium"></span>
                    Stadium
                  </h2>
                  <div class="stadium-content">
                    @if (team()?.strStadiumThumb) {
                      <div class="stadium-image">
                        <img [src]="team()?.strStadiumThumb" [alt]="team()?.strStadium" />
                      </div>
                    }
                    <div class="stadium-details">
                      <h3>{{ team()?.strStadium }}</h3>
                      @if (team()?.strStadiumLocation) {
                        <p class="stadium-location">
                          <span class="icon" [innerHTML]="icons.location"></span>
                          {{ team()?.strStadiumLocation }}
                        </p>
                      }
                      @if (team()?.intStadiumCapacity) {
                        <p class="stadium-capacity">
                          <span class="icon" [innerHTML]="icons.users"></span>
                          Capacity: {{ team()?.intStadiumCapacity | number }} spectators
                        </p>
                      }
                      @if (team()?.strStadiumDescription) {
                        <p class="stadium-description">{{ team()?.strStadiumDescription }}</p>
                      }
                    </div>
                  </div>
                </section>
              }
            </div>

            <!-- Sidebar -->
            <aside class="team-sidebar">
              <!-- League Info -->
              @if (team()?.strLeague) {
                <div class="sidebar-card">
                  <h3>
                    <span class="icon" [innerHTML]="icons.trophy"></span>
                    Current League
                  </h3>
                  <p class="league-name">{{ team()?.strLeague }}</p>
                </div>
              }

              <!-- Social Links -->
              @if (hasSocialLinks()) {
                <div class="sidebar-card">
                  <h3>Follow Team</h3>
                  <div class="social-links">
                    @if (team()?.strWebsite) {
                      <a
                        [href]="'https://' + team()?.strWebsite"
                        target="_blank"
                        class="social-link"
                        title="Website"
                      >
                        <span class="icon" [innerHTML]="icons.website"></span>
                      </a>
                    }
                    @if (team()?.strFacebook) {
                      <a
                        [href]="'https://' + team()?.strFacebook"
                        target="_blank"
                        class="social-link"
                        title="Facebook"
                      >
                        <span class="icon" [innerHTML]="icons.facebook"></span>
                      </a>
                    }
                    @if (team()?.strTwitter) {
                      <a
                        [href]="'https://' + team()?.strTwitter"
                        target="_blank"
                        class="social-link"
                        title="Twitter"
                      >
                        <span class="icon" [innerHTML]="icons.twitter"></span>
                      </a>
                    }
                    @if (team()?.strInstagram) {
                      <a
                        [href]="'https://' + team()?.strInstagram"
                        target="_blank"
                        class="social-link"
                        title="Instagram"
                      >
                        <span class="icon" [innerHTML]="icons.instagram"></span>
                      </a>
                    }
                    @if (team()?.strYoutube) {
                      <a
                        [href]="'https://' + team()?.strYoutube"
                        target="_blank"
                        class="social-link"
                        title="YouTube"
                      >
                        <span class="icon" [innerHTML]="icons.youtube"></span>
                      </a>
                    }
                  </div>
                </div>
              }

              <!-- Team Colors -->
              @if (team()?.strColour1 || team()?.strColour2) {
                <div class="sidebar-card">
                  <h3>Team Colors</h3>
                  <div class="color-palette">
                    @if (team()?.strColour1) {
                      <div class="color-item">
                        <div class="color-box" [style.background-color]="team()?.strColour1"></div>
                        <span class="color-code">{{ team()?.strColour1 }}</span>
                      </div>
                    }
                    @if (team()?.strColour2) {
                      <div class="color-item">
                        <div class="color-box" [style.background-color]="team()?.strColour2"></div>
                        <span class="color-code">{{ team()?.strColour2 }}</span>
                      </div>
                    }
                    @if (team()?.strColour3) {
                      <div class="color-item">
                        <div class="color-box" [style.background-color]="team()?.strColour3"></div>
                        <span class="color-code">{{ team()?.strColour3 }}</span>
                      </div>
                    }
                  </div>
                </div>
              }
            </aside>
          </div>

          <!-- Seasons Section -->
          @if (seasons().length > 0) {
            <section class="seasons-section">
              <h2>
                <span class="icon" [innerHTML]="icons.calendar"></span>
                Seasons History
              </h2>
              <div class="seasons-list">
                @for (season of seasons(); track season.strSeason) {
                  <div class="season-item">
                    @if (season.strBadge) {
                      <img [src]="season.strBadge" [alt]="season.strSeason" class="season-badge" />
                    }
                    <span class="season-year">{{ season.strSeason }}</span>
                    @if (season.strDescription) {
                      <span class="season-desc">{{ season.strDescription }}</span>
                    }
                  </div>
                }
              </div>
            </section>
          }

          <!-- YouTube Highlights -->
          @if (team()?.strYoutube) {
            <section class="highlights-section">
              <h2>
                <span class="icon" [innerHTML]="icons.youtube"></span>
                Latest Highlights
              </h2>
              <div class="youtube-embed">
                <iframe
                  width="100%"
                  height="400"
                  [src]="
                    'https://www.youtube.com/embed?listType=user_uploads&list=' +
                      extractYoutubeHandle(team()?.strYoutube) | safeUrl
                  "
                  frameborder="0"
                  allowfullscreen
                >
                </iframe>
              </div>
            </section>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .team-detail-container {
        min-height: 100vh;
        background: #f8f9fa;
      }

      .back-btn {
        position: fixed;
        top: 20px;
        left: 20px;
        z-index: 100;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 20px;
        background: white;
        border: none;
        border-radius: 50px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        transition: transform 0.2s;
      }

      .back-btn:hover {
        transform: translateX(-5px);
      }

      .loading-state,
      .error-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        gap: 20px;
      }

      .spinner {
        width: 60px;
        height: 60px;
        border: 4px solid #e0e0e0;
        border-top-color: #27ae60;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .team-header {
        padding: 80px 40px 60px;
        color: white;
        position: relative;
      }

      .header-content {
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        align-items: center;
        gap: 40px;
      }

      .team-badge-container {
        width: 180px;
        height: 180px;
        background: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        flex-shrink: 0;
      }

      .team-badge-large {
        width: 120px;
        height: 120px;
        object-fit: contain;
      }

      .team-title {
        font-size: 3.5rem;
        font-weight: 800;
        margin: 0 0 10px;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
      }

      .team-alternate {
        font-size: 1.2rem;
        opacity: 0.9;
        margin: 0 0 20px;
      }

      .team-meta {
        display: flex;
        gap: 30px;
        flex-wrap: wrap;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1rem;
        opacity: 0.9;
      }

      .icon {
        display: inline-flex;
        width: 20px;
        height: 20px;
      }

      .icon svg {
        width: 100%;
        height: 100%;
      }

      .details-grid {
        max-width: 1200px;
        margin: -30px auto 0;
        padding: 0 40px;
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 30px;
        position: relative;
        z-index: 10;
      }

      .main-info {
        display: flex;
        flex-direction: column;
        gap: 30px;
      }

      .info-section {
        background: white;
        border-radius: 16px;
        padding: 30px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      }

      .info-section h2 {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.5rem;
        margin: 0 0 20px;
        color: #2c3e50;
      }

      .description {
        font-size: 1.1rem;
        line-height: 1.8;
        color: #555;
      }

      .stadium-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }

      .stadium-image img {
        width: 100%;
        height: 200px;
        object-fit: cover;
        border-radius: 12px;
      }

      .stadium-details h3 {
        font-size: 1.4rem;
        margin: 0 0 10px;
        color: #2c3e50;
      }

      .stadium-location,
      .stadium-capacity {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #666;
        margin: 8px 0;
      }

      .stadium-description {
        margin-top: 15px;
        color: #555;
        line-height: 1.6;
      }

      .team-sidebar {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .sidebar-card {
        background: white;
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      }

      .sidebar-card h3 {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.1rem;
        margin: 0 0 15px;
        color: #2c3e50;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .league-name {
        font-size: 1.2rem;
        font-weight: 600;
        color: #27ae60;
        margin: 0;
      }

      .social-links {
        display: flex;
        gap: 15px;
      }

      .social-link {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        background: #f8f9fa;
        border-radius: 50%;
        color: #666;
        transition: all 0.2s;
      }

      .social-link:hover {
        background: #27ae60;
        color: white;
        transform: translateY(-3px);
      }

      .color-palette {
        display: flex;
        gap: 15px;
      }

      .color-item {
        text-align: center;
      }

      .color-box {
        width: 50px;
        height: 50px;
        border-radius: 8px;
        margin-bottom: 5px;
        border: 2px solid #e0e0e0;
      }

      .color-code {
        font-size: 0.75rem;
        color: #666;
        font-family: monospace;
      }

      .seasons-section,
      .highlights-section {
        max-width: 1200px;
        margin: 40px auto;
        padding: 0 40px;
      }

      .seasons-section h2,
      .highlights-section h2 {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.8rem;
        margin: 0 0 30px;
        color: #2c3e50;
      }

      .seasons-list {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .season-item {
        display: flex;
        align-items: center;
        gap: 10px;
        background: white;
        padding: 12px 20px;
        border-radius: 50px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      }

      .season-badge {
        width: 30px;
        height: 30px;
        object-fit: contain;
      }

      .season-year {
        font-weight: 600;
        color: #2c3e50;
      }

      .season-desc {
        font-size: 0.85rem;
        color: #666;
      }

      .youtube-embed {
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      }

      @media (max-width: 968px) {
        .details-grid {
          grid-template-columns: 1fr;
        }

        .team-header {
          padding: 100px 20px 40px;
        }

        .header-content {
          flex-direction: column;
          text-align: center;
        }

        .team-title {
          font-size: 2rem;
        }

        .team-meta {
          justify-content: center;
        }

        .stadium-content {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class TeamDetailComponent implements OnInit {
  team = signal<Team | null>(null);
  seasons = signal<Season[]>([]);
  error = signal<string | null>(null);
  icons = ICONS;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamsService: TeamsService,
    protected loadingService: LoadingService,
  ) {}

  get loading() {
    return this.loadingService.isLoading;
  }

  ngOnInit(): void {
    this.loadTeamData();
  }

  loadTeamData(): void {
    const teamId = this.route.snapshot.paramMap.get('id');
    if (!teamId) {
      this.error.set('No team ID provided');
      return;
    }

    this.error.set(null);

    // Load team details
    this.teamsService.getTeamById(teamId).subscribe({
      next: (data) => {
        if (data.teams && data.teams.length > 0) {
          const teamData = data.teams[0];
          this.team.set(teamData);

          // Load seasons if league ID is available
          if (teamData.idLeague) {
            this.loadSeasons(teamData.idLeague);
          }
        } else {
          this.error.set('Team not found');
        }
      },
      error: (err: Error) => {
        this.error.set(err.message || 'Failed to load team details');
      },
    });
  }

  loadSeasons(leagueId: string): void {
    this.teamsService.getSeasonsByLeague(leagueId).subscribe({
      next: (data) => {
        this.seasons.set(data.seasons || []);
      },
      error: () => {
        // Silently fail - seasons are optional
      },
    });
  }

  hasSocialLinks(): boolean {
    const team = this.team();
    return !!(
      team?.strWebsite ||
      team?.strFacebook ||
      team?.strTwitter ||
      team?.strInstagram ||
      team?.strYoutube
    );
  }

  extractYoutubeHandle(url: string | undefined): string {
    if (!url) return '';
    // Extract handle from URL like www.youtube.com/user/ArsenalTour
    const match = url.match(/youtube\.com\/(?:user\/|c\/|@)?([^/\s]+)/);
    return match ? match[1] : '';
  }

  goBack(): void {
    this.router.navigate(['/teams']);
  }
}
