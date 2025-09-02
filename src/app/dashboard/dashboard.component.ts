import { Component, OnInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { SatelliteService, Satellite } from '../shared/services/satellite.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="p-6">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-white mb-2">Welcome to Matogen Satellite Control</h1>
        <p class="text-gray-400">Monitor and manage satellite operations from this dashboard.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <!-- Quick Stats (from API) -->
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-2">Total Satellites</h3>
          <p class="text-3xl font-bold text-primary-400">{{ totalSatellites }}</p>
          <p class="text-sm text-gray-400 mt-1">Active monitoring</p>
        </div>

        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-2">Healthy Status</h3>
          <p class="text-3xl font-bold text-green-400">{{ healthyPercent | number:'1.0-0' }}%</p>
          <p class="text-sm text-gray-400 mt-1">Operational satellites</p>
        </div>

        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-2">Visible Now</h3>
          <p class="text-3xl font-bold text-blue-400">{{ visibleNow }}</p>
          <p class="text-sm text-gray-400 mt-1">In current location</p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card p-6">
        <h2 class="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            routerLink="/dashboard/satellites/all"
            class="card p-4 hover:bg-background-hover transition-colors duration-200"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3m6 3V4"></path>
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-white">View All Satellites</h3>
                <p class="text-sm text-gray-400">Complete satellite inventory</p>
              </div>
            </div>
          </a>

          <a
            routerLink="/dashboard/satellites/visible"
            class="card p-4 hover:bg-background-hover transition-colors duration-200"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-white">Visible Satellites</h3>
                <p class="text-sm text-gray-400">Currently observable</p>
              </div>
            </div>
          </a>

          <a
            routerLink="/dashboard/map"
            class="card p-4 hover:bg-background-hover transition-colors duration-200"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3m6 3V4"></path>
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-white">Interactive Map</h3>
                <p class="text-sm text-gray-400">Satellite positions</p>
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit {
  totalSatellites = 0;
  healthyPercent = 0;
  visibleNow = 0;

  constructor(public authService: AuthService, private satelliteService: SatelliteService, private destroyRef: DestroyRef) {}

  ngOnInit() {
    this.satelliteService
      .getAllSatellites()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((satellites: Satellite[]) => {
        this.totalSatellites = satellites.length;
        const healthy = satellites.filter((s) => s.health === 'healthy').length;
        this.healthyPercent = this.totalSatellites ? (healthy / this.totalSatellites) * 100 : 0;

        this.satelliteService
          .getVisibleSatellites(1000)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe((visible) => (this.visibleNow = visible.length));
      });
  }
}
