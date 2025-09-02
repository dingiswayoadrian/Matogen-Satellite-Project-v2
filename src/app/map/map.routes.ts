import { Routes } from '@angular/router';

export const mapRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./map.component').then(m => m.MapComponent)
  }
];
