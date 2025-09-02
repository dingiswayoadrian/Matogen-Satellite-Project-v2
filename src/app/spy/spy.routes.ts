import { Routes } from '@angular/router';

export const spyRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./spy.component').then(m => m.SpyComponent)
  }
];
