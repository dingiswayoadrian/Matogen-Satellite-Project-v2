import { Routes } from '@angular/router';
import { authGuard, matogenGuard } from './shared/guards/auth.guard';
import { LoginComponent } from './auth/login/login.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    component: LoginComponent
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./shared/components/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'satellites/all',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'satellites',
        loadChildren: () => import('./satellites/satellites.routes').then(m => m.satellitesRoutes)
      },
      {
        path: 'map',
        loadChildren: () => import('./map/map.routes').then(m => m.mapRoutes)
      },
      {
        path: 'access',
        loadComponent: () => import('./access/access-requests.component').then(m => m.AccessRequestsComponent)
      },
      {
        path: 'spy',
        loadChildren: () => import('./spy/spy.routes').then(m => m.spyRoutes),
        canActivate: [matogenGuard]
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/auth'
  }
];
