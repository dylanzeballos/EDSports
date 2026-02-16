import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/leagues',
    pathMatch: 'full',
  },
  {
    path: 'leagues',
    loadComponent: () =>
      import('./features/leagues/leagues-home.component').then((m) => m.LeaguesHomeComponent),
    title: 'Leagues | EDSports',
  },
  {
    path: 'leagues/:id',
    loadComponent: () =>
      import('./features/leagues/league-detail.component').then((m) => m.LeagueDetailComponent),
    title: 'League Details | EDSports',
  },
  {
    path: 'teams',
    loadComponent: () => import('./features/teams/teams.component').then((m) => m.TeamsComponent),
    title: 'Teams | EDSports',
  },
  {
    path: 'teams/:id',
    loadComponent: () =>
      import('./features/teams/team-detail.component').then((m) => m.TeamDetailComponent),
    title: 'Team Details | EDSports',
  },
  {
    path: '**',
    redirectTo: '/leagues',
  },
];
