import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Satellite, SatelliteService } from '../../shared/services/satellite.service';
import { CoordinatesPipe } from '../../shared/pipes/coordinates.pipe';

interface SortConfig {
  field: keyof Satellite;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-visible-satellites',
  standalone: true,
  imports: [CommonModule, FormsModule, CoordinatesPipe],
  template: `
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-white mb-2">Visible Satellites</h1>
        <p class="text-gray-400">Satellites currently visible from your location</p>
      </div>

      <!-- Location and Controls -->
      <div class="card p-4 mb-6">
        <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-4">
          <div class="flex-1 max-w-md">
            <label for="search" class="sr-only">Search satellites</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <input
                id="search"
                type="text"
                class="input pl-10 w-full"
                placeholder="Search visible satellites..."
                [(ngModel)]="searchTerm"
                (input)="onSearch()"
              />
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2">
              <label for="radius" class="text-sm text-gray-400">Visibility radius:</label>
              <select
                id="radius"
                class="input px-3 py-1 text-sm"
                [(ngModel)]="visibilityRadius"
                (change)="onRadiusChange()"
              >
                <option value="500">500 km</option>
                <option value="1000">1000 km</option>
                <option value="1500">1500 km</option>
                <option value="2000">2000 km</option>
              </select>
            </div>
            <div class="text-sm text-gray-400">
              {{ filteredSatellites.length }} visible satellites
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4 text-sm">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <span class="text-gray-300">Your location:</span>
          </div>
          <span class="text-white font-mono" *ngIf="userLocation">
            {{ userLocation.lat | coordinates:'lat' }}, {{ userLocation.lng | coordinates:'lng' }}
          </span>
          <span class="text-gray-400" *ngIf="!userLocation">
            Location not available
          </span>
        </div>
      </div>

      <!-- No satellites message -->
      <div class="card p-8 text-center" *ngIf="!userLocation">
        <svg class="w-12 h-12 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
        </svg>
        <h3 class="text-lg font-medium text-white mb-2">Location Required</h3>
        <p class="text-gray-400">Please allow location access to view visible satellites from your position.</p>
      </div>

      <div class="card p-8 text-center" *ngIf="userLocation && filteredSatellites.length === 0">
        <svg class="w-12 h-12 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3m6 3V4"></path>
        </svg>
        <h3 class="text-lg font-medium text-white mb-2">No Visible Satellites</h3>
        <p class="text-gray-400">No satellites are currently visible within {{ visibilityRadius }}km of your location.</p>
      </div>

      <!-- Satellites Table -->
      <div class="card overflow-hidden" *ngIf="userLocation && filteredSatellites.length > 0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="table-header">
              <tr>
                <th class="px-6 py-3 text-left">
                  <button 
                    class="flex items-center gap-1 hover:text-white transition-colors"
                    (click)="sort('displayName')"
                  >
                    Display Name
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" *ngIf="sortConfig.field === 'displayName'">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                            [attr.d]="sortConfig.direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'"></path>
                    </svg>
                  </button>
                </th>
                <th class="px-6 py-3 text-left">
                  <button 
                    class="flex items-center gap-1 hover:text-white transition-colors"
                    (click)="sort('constellation')"
                  >
                    Constellation
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" *ngIf="sortConfig.field === 'constellation'">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                            [attr.d]="sortConfig.direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'"></path>
                    </svg>
                  </button>
                </th>
                <th class="px-6 py-3 text-left">
                  <button 
                    class="flex items-center gap-1 hover:text-white transition-colors"
                    (click)="sort('health')"
                  >
                    Health
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" *ngIf="sortConfig.field === 'health'">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                            [attr.d]="sortConfig.direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'"></path>
                    </svg>
                  </button>
                </th>
                <th class="px-6 py-3 text-left">Distance</th>
                <th class="px-6 py-3 text-left">Latitude</th>
                <th class="px-6 py-3 text-left">Longitude</th>
                <th class="px-6 py-3 text-left">
                  <button 
                    class="flex items-center gap-1 hover:text-white transition-colors"
                    (click)="sort('lastUpdated')"
                  >
                    Last Updated
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" *ngIf="sortConfig.field === 'lastUpdated'">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                            [attr.d]="sortConfig.direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'"></path>
                    </svg>
                  </button>
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr 
                *ngFor="let satellite of paginatedSatellites; trackBy: trackBySatellite"
                class="table-row cursor-pointer"
                (click)="openSatelliteDetails(satellite)"
                tabindex="0"
                (keydown.enter)="openSatelliteDetails(satellite)"
                (keydown.space)="openSatelliteDetails(satellite)"
                role="button"
                [attr.aria-label]="'View details for ' + satellite.displayName"
              >
                <td class="px-6 py-4">
                  <div class="font-medium text-white">{{ satellite.displayName }}</div>
                  <div class="text-sm text-gray-400">{{ satellite.id }}</div>
                </td>
                <td class="px-6 py-4">
                  <span 
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    [ngClass]="[
                      satelliteService.getConstellationColor(satellite.constellation).bgColor,
                      'text-white'
                    ]"
                  >
                    {{ satellite.constellation }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <div 
                      class="w-2 h-2 rounded-full"
                      [ngClass]="satellite.health === 'healthy' ? 'bg-green-500' : 'bg-red-500'"
                    ></div>
                    <span 
                      class="text-sm font-medium"
                      [ngClass]="satellite.health === 'healthy' ? 'text-green-400' : 'text-red-400'"
                    >
                      {{ satellite.health | titlecase }}
                    </span>
                  </div>
                </td>
                <td class="px-6 py-4 text-sm text-gray-300">
                  {{ getDistanceFromUser(satellite) | number:'1.0-0' }} km
                </td>
                <td class="px-6 py-4 text-sm text-gray-300 font-mono">
                  {{ satellite.latitude | coordinates:'lat' }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-300 font-mono">
                  {{ satellite.longitude | coordinates:'lng' }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-300">
                  {{ satellite.lastUpdated | date:'MMM d, HH:mm' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="px-6 py-4 border-t border-border flex items-center justify-between" *ngIf="totalPages > 1">
          <div class="text-sm text-gray-400">
            Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ filteredSatellites.length }} satellites
          </div>
          <div class="flex items-center gap-2">
            <button
              class="btn-secondary px-3 py-1 text-xs"
              [disabled]="currentPage === 1"
              (click)="goToPage(currentPage - 1)"
            >
              Previous
            </button>
            <div class="flex items-center gap-1">
              <button
                *ngFor="let page of visiblePages"
                class="px-3 py-1 text-xs rounded-lg transition-colors"
                [ngClass]="page === currentPage ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'"
                (click)="goToPage(page)"
              >
                {{ page }}
              </button>
            </div>
            <button
              class="btn-secondary px-3 py-1 text-xs"
              [disabled]="currentPage === totalPages"
              (click)="goToPage(currentPage + 1)"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Satellite Details Modal (same as All Satellites) -->
    <div 
      *ngIf="selectedSatellite"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
      (click)="closeSatelliteDetails()"
      role="dialog"
      aria-modal="true"
      [attr.aria-labelledby]="'satellite-details-title'"
    >
      <div 
        class="card p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        (click)="$event.stopPropagation()"
      >
        <div class="flex items-center justify-between mb-4">
          <h2 id="satellite-details-title" class="text-lg font-semibold text-white">Satellite Details</h2>
          <button
            class="text-gray-400 hover:text-white transition-colors"
            (click)="closeSatelliteDetails()"
            aria-label="Close dialog"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Display Name</label>
            <p class="text-white">{{ selectedSatellite.displayName }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Distance from You</label>
            <p class="text-white">{{ getDistanceFromUser(selectedSatellite) | number:'1.0-0' }} km</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Satellite ID</label>
            <p class="text-white font-mono">{{ selectedSatellite.id }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Constellation</label>
            <span 
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
              [ngClass]="[
                satelliteService.getConstellationColor(selectedSatellite.constellation).bgColor,
                'text-white'
              ]"
            >
              {{ selectedSatellite.constellation }}
            </span>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Health Status</label>
            <div class="flex items-center gap-2">
              <div 
                class="w-3 h-3 rounded-full"
                [ngClass]="selectedSatellite.health === 'healthy' ? 'bg-green-500' : 'bg-red-500'"
              ></div>
              <span 
                class="font-medium"
                [ngClass]="selectedSatellite.health === 'healthy' ? 'text-green-400' : 'text-red-400'"
              >
                {{ selectedSatellite.health | titlecase }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Latitude</label>
              <p class="text-white font-mono text-sm">{{ selectedSatellite.latitude | coordinates:'lat' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Longitude</label>
              <p class="text-white font-mono text-sm">{{ selectedSatellite.longitude | coordinates:'lng' }}</p>
            </div>
          </div>

          <div *ngIf="selectedSatellite.altitude">
            <label class="block text-sm font-medium text-gray-400 mb-1">Altitude</label>
            <p class="text-white">{{ selectedSatellite.altitude }} km</p>
          </div>

          <div *ngIf="selectedSatellite.velocity">
            <label class="block text-sm font-medium text-gray-400 mb-1">Velocity</label>
            <p class="text-white">{{ selectedSatellite.velocity }} km/s</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Last Updated</label>
            <p class="text-white">{{ selectedSatellite.lastUpdated | date:'MMM d, y HH:mm:ss' }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class VisibleSatellitesComponent implements OnInit {
  satellites: Satellite[] = [];
  filteredSatellites: Satellite[] = [];
  paginatedSatellites: Satellite[] = [];
  selectedSatellite: Satellite | null = null;
  userLocation: { lat: number; lng: number } | null = null;

  searchTerm = '';
  visibilityRadius = 1000;
  sortConfig: SortConfig = { field: 'displayName', direction: 'asc' };
  
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  startIndex = 0;
  endIndex = 0;

  constructor(public satelliteService: SatelliteService) {}

  ngOnInit() {
    this.userLocation = this.satelliteService.getUserLocation();
    this.loadVisibleSatellites();
  }

  private loadVisibleSatellites() {
    this.satelliteService.getVisibleSatellites(this.visibilityRadius).subscribe(satellites => {
      this.satellites = satellites;
      this.applyFiltersAndPagination();
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.applyFiltersAndPagination();
  }

  onRadiusChange() {
    this.currentPage = 1;
    this.loadVisibleSatellites();
  }

  sort(field: keyof Satellite) {
    if (this.sortConfig.field === field) {
      this.sortConfig.direction = this.sortConfig.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortConfig = { field, direction: 'asc' };
    }
    this.applyFiltersAndPagination();
  }

  private applyFiltersAndPagination() {
    // Filter
    this.filteredSatellites = this.satellites.filter(satellite => {
      if (!this.searchTerm) return true;
      const term = this.searchTerm.toLowerCase();
      return (
        satellite.displayName.toLowerCase().includes(term) ||
        satellite.id.toLowerCase().includes(term) ||
        satellite.constellation.toLowerCase().includes(term)
      );
    });

    // Sort
    this.filteredSatellites.sort((a, b) => {
      const aValue = a[this.sortConfig.field];
      const bValue = b[this.sortConfig.field];

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      let comparison = 0;
      if (aValue > bValue) {
        comparison = 1;
      } else if (aValue < bValue) {
        comparison = -1;
      }

      return this.sortConfig.direction === 'desc' ? -comparison : comparison;
    });

    // Pagination
    this.totalPages = Math.ceil(this.filteredSatellites.length / this.pageSize);
    this.startIndex = (this.currentPage - 1) * this.pageSize;
    this.endIndex = Math.min(this.startIndex + this.pageSize, this.filteredSatellites.length);
    
    this.paginatedSatellites = this.filteredSatellites.slice(this.startIndex, this.endIndex);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applyFiltersAndPagination();
    }
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getDistanceFromUser(satellite: Satellite): number {
    if (!this.userLocation) return 0;
    
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(satellite.latitude - this.userLocation.lat);
    const dLon = this.toRadians(satellite.longitude - this.userLocation.lng);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(this.userLocation.lat)) * Math.cos(this.toRadians(satellite.latitude)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }

  openSatelliteDetails(satellite: Satellite) {
    this.selectedSatellite = satellite;
  }

  closeSatelliteDetails() {
    this.selectedSatellite = null;
  }

  trackBySatellite(index: number, satellite: Satellite): string {
    return satellite.id;
  }
}
