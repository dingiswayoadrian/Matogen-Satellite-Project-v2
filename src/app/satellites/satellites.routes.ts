import { Routes } from '@angular/router';

export const satellitesRoutes: Routes = [
  {
    path: 'all',
    loadComponent: () => import('./all-satellites/all-satellites.component').then(m => m.AllSatellitesComponent)
  },
  {
    path: 'visible',
    loadComponent: () => import('./visible-satellites/visible-satellites.component').then(m => m.VisibleSatellitesComponent)
  },
  {
    path: '',
    redirectTo: 'all',
    pathMatch: 'full'
  }
];
