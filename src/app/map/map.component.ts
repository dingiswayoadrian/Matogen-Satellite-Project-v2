import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { Satellite, SatelliteService } from '../shared/services/satellite.service';
import { TranslatePipe } from '../shared/pipes/translate.pipe';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <div class="h-full flex flex-col">
      <!-- Header -->
      <div class="p-4 border-b border-gray-800">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-white mb-1">{{ 'satelliteTrackingMap' | t }}</h1>
            <p class="text-gray-400 text-sm">{{ 'satelliteTrackingSub' | t }}</p>
          </div>
          <div class="flex items-center gap-3">
            <div class="text-sm text-primary-400">
              {{ currentSatellites.length }} satellites
            </div>
            <div class="text-sm text-green-400">
              {{ healthySatelliteCount }} healthy
            </div>
            <div class="text-sm text-red-400" *ngIf="unhealthySatelliteCount > 0">
              {{ unhealthySatelliteCount }} unhealthy
            </div>
          </div>
        </div>
      </div>

      <!-- Enhanced Controls -->
      <div class="p-4 bg-gray-900 border-b border-gray-800">
        <div class="flex flex-wrap items-center gap-4">
          <!-- View Mode -->
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-300 font-medium">{{ 'view' | t }}</label>
            <div class="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
              <button
                class="px-3 py-1 text-sm rounded-lg transition-all duration-200"
                [ngClass]="showMode === 'all' ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-700'"
                (click)="setShowMode('all')"
              >
                {{ 'allSatellites' | t }}
              </button>
              <button
                class="px-3 py-1 text-sm rounded-lg transition-all duration-200"
                [ngClass]="showMode === 'visible' ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-700'"
                (click)="setShowMode('visible')"
              >
                {{ 'visibleOnly' | t }}
              </button>
            </div>
          </div>

          <!-- Radius Control -->
          <div class="flex items-center gap-2" *ngIf="showMode === 'visible'">
            <label class="text-sm text-gray-300 font-medium">{{ 'radius' | t }}</label>
            <select
              class="input px-3 py-1 text-sm bg-gray-800 border-gray-700"
              [(ngModel)]="visibilityRadius"
              (change)="onRadiusChange()"
            >
              <option value="500">500 km</option>
              <option value="1000">1000 km</option>
              <option value="1500">1500 km</option>
              <option value="2000">2000 km</option>
              <option value="3000">3000 km</option>
              <option value="5000">5000 km</option>
            </select>
          </div>

          <!-- Constellation Filter -->
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-300 font-medium">{{ 'constellation' | t }}</label>
            <select
              class="input px-3 py-1 text-sm bg-gray-800 border-gray-700"
              [(ngModel)]="selectedConstellation"
              (change)="onConstellationFilter()"
            >
              <option value="">{{ 'allConstellations' | t }}</option>
              <option *ngFor="let constellation of allConstellations" [value]="constellation.name">
                {{ constellation.name }}
              </option>
            </select>
          </div>

          <!-- Basemap Switcher -->
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-300 font-medium">{{ 'basemap' | t }}</label>
            <select
              class="input px-3 py-1 text-sm bg-gray-800 border-gray-700"
              [(ngModel)]="selectedBasemap"
              (change)="onBasemapChange()"
            >
              <option value="dark">{{ 'dark' | t }}</option>
              <option value="light">{{ 'light' | t }}</option>
            </select>
          </div>

          <!-- Real-time Updates -->
          <div class="flex items-center gap-3 ml-auto">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span class="text-xs text-gray-300">{{ 'liveTracking' | t }}</span>
            </div>
            <div class="flex items-center gap-2 min-w-[160px] justify-center" *ngIf="useLocationEnabled">
              <div *ngIf="retrievingLocation" class="flex items-center gap-2 text-xs text-gray-300">
                <div class="w-3 h-3 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                {{ 'retrievingLocation' | t }}
              </div>
              <div *ngIf="!retrievingLocation && locationStatus" class="text-xs text-gray-400">
                {{ locationStatus }}
              </div>
            </div>
            <button
              class="px-3 py-1 text-xs bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
              (click)="toggleLocation()"
            >
              {{ useLocationEnabled ? ('toggleLocationOff' | t) : ('toggleLocationOn' | t) }}
            </button>
            <button
              class="px-3 py-1 text-xs bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
              (click)="centerOnUser()"
              *ngIf="userLocation && useLocationEnabled"
            >
              {{ 'centerOnMe' | t }}
            </button>
            <button
              class="px-3 py-1 text-xs bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
              (click)="resetView()"
            >
              {{ 'resetView' | t }}
            </button>
          </div>
        </div>
      </div>

      <!-- Large Interactive Map -->
      <div class="flex-1 relative overflow-hidden">
        <div id="map" class="w-full h-full"></div>

        <!-- Enhanced Legend Panel -->
        <div class="absolute top-4 right-4 card p-4 min-w-[240px] max-w-[300px] z-[1000] bg-gray-900/40 backdrop-blur-sm">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-semibold text-white">{{ 'mapLegend' | t }}</h3>
            <button
              class="text-gray-400 hover:text-white text-xs"
              (click)="toggleLegend()"
            >
              {{ legendCollapsed ? ('show' | t) : ('hide' | t) }}
            </button>
          </div>

          <div *ngIf="!legendCollapsed" class="space-y-3">
            <!-- User Location -->
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
              <span class="text-xs text-gray-300 font-medium">{{ 'yourLocation' | t }}</span>
            </div>
            <div class="pl-6">
              <span class="text-[10px] text-gray-400" *ngIf="retrievingLocation">{{ 'retrievingLocation' | t }}</span>
              <span class="text-[10px] text-gray-400" *ngIf="!retrievingLocation && locationStatus">{{ locationStatus }}</span>
              <span class="text-[10px] text-gray-500" *ngIf="userLocation"> — {{ userLocation.lat | number:'1.2-2' }}°, {{ userLocation.lng | number:'1.2-2' }}°</span>
            </div>

            <!-- Health Status -->
            <div>
              <p class="text-xs text-gray-400 mb-2 font-medium">{{ 'satelliteHealth' | t }}</p>
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-green-500 rounded-full shadow"></div>
                  <span class="text-xs text-gray-300">{{ 'healthy' | t }} ({{ healthySatelliteCount }})</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow"></div>
                  <span class="text-xs text-gray-300">{{ 'unhealthy' | t }} ({{ unhealthySatelliteCount }})</span>
                </div>
              </div>
            </div>

            <!-- Orbital Altitudes -->
            <div>
              <p class="text-xs text-gray-400 mb-2 font-medium">{{ 'orbitalTypes' | t }}</p>
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-cyan-500 rounded-full"></div>
                  <span class="text-xs text-gray-300">{{ 'leo' | t }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span class="text-xs text-gray-300">{{ 'meo' | t }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span class="text-xs text-gray-300">{{ 'geo' | t }}</span>
                </div>
              </div>
            </div>

            <!-- Active Constellations -->
            <div>
              <p class="text-xs text-gray-400 mb-2 font-medium">Active Constellations:</p>
              <div class="grid grid-cols-2 gap-1 max-h-24 overflow-y-auto">
                <div
                  *ngFor="let constellation of visibleConstellations"
                  class="flex items-center gap-2"
                >
                  <div
                    class="w-2 h-2 rounded-full flex-shrink-0"
                    [ngClass]="constellation.bgColor"
                  ></div>
                  <span class="text-xs text-gray-300 truncate">{{ constellation.name }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Satellite Info Panel -->
        <div
          *ngIf="selectedSatellite"
          class="absolute bottom-4 left-4 card p-4 min-w-[280px] z-[1000] bg-gray-900/40 backdrop-blur-sm"
        >
          <div class="flex items-start justify-between mb-2">
            <h3 class="text-sm font-semibold text-white">{{ selectedSatellite.displayName }}</h3>
            <button
              class="text-gray-400 hover:text-white text-lg leading-none"
              (click)="selectedSatellite = null"
            >
              ×
            </button>
          </div>
          <div class="space-y-1 text-xs">
            <div class="flex justify-between">
              <span class="text-gray-400">ID:</span>
              <span class="text-white font-mono">{{ selectedSatellite.id }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Constellation:</span>
              <span class="text-white">{{ selectedSatellite.constellation }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Health:</span>
              <span [ngClass]="selectedSatellite.health === 'healthy' ? 'text-green-400' : 'text-red-400'">
                {{ selectedSatellite.health | titlecase }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Altitude:</span>
              <span class="text-white">{{ selectedSatellite.altitude }} km</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Velocity:</span>
              <span class="text-white">{{ selectedSatellite.velocity }} km/s</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Position:</span>
              <span class="text-white font-mono">{{ selectedSatellite.latitude | number:'1.4-4' }}°, {{ selectedSatellite.longitude | number:'1.4-4' }}°</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Last Update:</span>
              <span class="text-white">{{ selectedSatellite.lastUpdated | date:'short' }}</span>
            </div>
            <div class="flex justify-between" *ngIf="userLocation">
              <span class="text-gray-400">Distance:</span>
              <span class="text-white">{{ getDistanceToSatellite(selectedSatellite) | number:'1.0-0' }} km</span>
            </div>
          </div>
        </div>

        <!-- Loading Overlay -->
        <div
          *ngIf="isLoading"
          class="absolute inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center z-[1000]"
        >
          <div class="text-center">
            <div class="w-12 h-12 border-3 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p class="text-lg text-white font-medium">{{ 'loadingMap' | t }}</p>
            <p class="text-sm text-gray-400">{{ 'initializingTracking' | t }}</p>
          </div>
        </div>

        <!-- No Location Message (only for Visible mode) -->
        <div
          *ngIf="showMode === 'visible' && useLocationEnabled && !userLocation && !isLoading"
          class="absolute inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center z-[1000]"
        >
          <div class="text-center p-8">
            <svg class="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <h3 class="text-xl font-medium text-white mb-2">{{ 'locationAccessRequired' | t }}</h3>
            <p class="text-gray-400 mb-4">{{ 'allowLocationMsg' | t }}</p>
            <button
              class="btn-primary px-6 py-2"
              (click)="requestLocation()"
            >
              {{ 'requestLocation' | t }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
      overflow: hidden;
    }

    #map {
      background-color: #0f172a;
    }

    .satellite-marker {
      transition: all 0.3s ease;
    }

    .satellite-marker:hover {
      transform: scale(1.2);
      z-index: 1000;
    }

    @keyframes satellitePulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }

    .satellite-unhealthy {
      animation: satellitePulse 2s infinite;
    }
  `]
})
export class MapComponent implements OnInit, OnDestroy {
  private map: L.Map | null = null;
  private satelliteMarkers: L.Marker[] = [];
  private userMarker: L.Marker | null = null;
  private updateInterval: any = null;

  currentSatellites: Satellite[] = [];
  showMode: 'all' | 'visible' = 'all';
  visibilityRadius = 1000;
  userLocation: { lat: number; lng: number } | null = null;
  isLoading = true;
  selectedConstellation = '';
  selectedSatellite: Satellite | null = null;
  legendCollapsed = false;
  retrievingLocation = false;
  locationStatus = '';
  selectedBasemap: 'dark' | 'light' = 'dark';
  useLocationEnabled = true;

  constructor(public satelliteService: SatelliteService) {}

  async ngOnInit() {
    // Wait a bit for the DOM to be ready
    setTimeout(() => {
      this.userLocation = this.satelliteService.getUserLocation();
      this.initializeMap();
      this.loadSatellites();
      this.startRealTimeUpdates();
    }, 100);
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  private initializeMap() {
    const defaultCenter: L.LatLngExpression = this.userLocation ?
      [this.userLocation.lat, this.userLocation.lng] :
      [20.0, 0.0]; // Global view

    this.map = L.map('map', {
      center: defaultCenter,
      zoom: this.userLocation ? 6 : 2,
      zoomControl: true,
      attributionControl: true,
      minZoom: 2,
      maxZoom: 18,
      worldCopyJump: true
    });

    // Add enhanced dark theme tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(this.map);

    // Ensure proper initial render size
    setTimeout(() => this.map?.invalidateSize(), 150);

    // Add user location marker if available
    if (this.userLocation) {
      this.addUserLocationMarker();
    }

    // Add map click handler
    this.map.on('click', () => {
      this.selectedSatellite = null;
    });

    this.isLoading = false;
  }

  onBasemapChange() {
    if (!this.map) return;
    // Remove existing tile layers (only baseLayer assumed added via addTo(map))
    this.map.eachLayer((layer: any) => {
      if ((layer as L.TileLayer).getAttribution) {
        this.map!.removeLayer(layer);
      }
    });
    const dark = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    const light = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const url = this.selectedBasemap === 'dark' ? dark : light;
    const options: L.TileLayerOptions = {
      attribution: this.selectedBasemap === 'dark' ? '© OpenStreetMap contributors © CARTO' : '© OpenStreetMap contributors',
      maxZoom: 19
    };
    if (this.selectedBasemap === 'dark') {
      (options as any).subdomains = 'abcd';
    }
    L.tileLayer(url, options).addTo(this.map);
    // Re-add user marker if needed
    this.addUserLocationMarker();
    // Re-add satellite markers
    this.updateSatelliteMarkers();
  }

  resetView() {
    if (!this.map) return;
    if (this.showMode === 'all' && this.currentSatellites.length) {
      const bounds = L.latLngBounds(this.currentSatellites.map(s => [s.latitude, s.longitude] as [number, number]));
      this.map.fitBounds(bounds.pad(0.2));
    } else if (this.userLocation) {
      this.map.setView([this.userLocation.lat, this.userLocation.lng], 8);
    } else {
      this.map.setView([20.0, 0.0], 2);
    }
  }

  private addUserLocationMarker() {
    if (!this.map || !this.userLocation || !this.useLocationEnabled) return;

    const userIcon = L.divIcon({
      className: 'user-location-marker',
      html: `
        <div style="
          width: 16px; 
          height: 16px; 
          background-color: #2563eb; 
          border: 3px solid white; 
          border-radius: 50%; 
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        "></div>
      `,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });

    this.userMarker = L.marker([this.userLocation.lat, this.userLocation.lng], { 
      icon: userIcon,
      zIndexOffset: 1000
    })
    .bindPopup(`
      <div style="color: #1f2937; font-size: 12px;">
        <strong>Your Location</strong><br>
        ${this.userLocation.lat.toFixed(4)}°, ${this.userLocation.lng.toFixed(4)}° — Harare/Zimbabwe
      </div>
    `)
    .addTo(this.map);
  }


  private updateSatelliteMarkers() {
    if (!this.map) return;

    // Remove existing satellite markers
    this.satelliteMarkers.forEach(marker => {
      this.map!.removeLayer(marker);
    });
    this.satelliteMarkers = [];

    // Add new satellite markers
    this.currentSatellites.forEach(satellite => {
      const marker = this.createSatelliteMarker(satellite);
      if (marker) {
        this.satelliteMarkers.push(marker);
        marker.addTo(this.map!);
      }
    });
  }

  private createSatelliteMarker(satellite: Satellite): L.Marker | null {
    if (!this.map) return null;

    const constellation = this.satelliteService.getConstellationColor(satellite.constellation);
    const isHealthy = satellite.health === 'healthy';

    // Determine orbital type based on altitude
    let orbitalType = 'LEO';
    let orbitalColor = '#06b6d4'; // cyan
    if (satellite.altitude && satellite.altitude > 35000) {
      orbitalType = 'GEO';
      orbitalColor = '#8b5cf6'; // purple
    } else if (satellite.altitude && satellite.altitude > 2000) {
      orbitalType = 'MEO';
      orbitalColor = '#f59e0b'; // orange
    }

    // Map Tailwind bg class to hex color
    const baseColor = this.getHexColorFromBgClass(constellation.bgColor);

    // Create enhanced icon based on constellation, health, and orbital type
    const markerSize = orbitalType === 'GEO' ? 16 : orbitalType === 'MEO' ? 14 : 12;
    const markerHtml = `
      <div class="satellite-marker ${!isHealthy ? 'satellite-unhealthy' : ''}" style="
        width: ${markerSize}px;
        height: ${markerSize}px;
        background: radial-gradient(circle, ${isHealthy ? baseColor : '#ef4444'}, ${orbitalColor});
        border: 2px solid ${isHealthy ? 'rgba(255,255,255,0.8)' : 'rgba(239,68,68,0.8)'};
        border-radius: 50%;
        box-shadow: 0 0 ${isHealthy ? '8px rgba(59,130,246,0.3)' : '8px rgba(239,68,68,0.4)'}, 0 2px 4px rgba(0,0,0,0.3);
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
      ">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 4px;
          height: 4px;
          background: white;
          border-radius: 50%;
          ${!isHealthy ? 'animation: satellitePulse 1s infinite;' : ''}
        "></div>
      </div>
    `;

    const icon = L.divIcon({
      className: 'satellite-marker-container',
      html: markerHtml,
      iconSize: [markerSize, markerSize],
      iconAnchor: [markerSize/2, markerSize/2]
    });

    const marker = L.marker([satellite.latitude, satellite.longitude], { icon });

    // Add click handler for satellite selection
    marker.on('click', (e) => {
      e.originalEvent.stopPropagation();
      this.selectedSatellite = satellite;
      this.map?.setView([satellite.latitude, satellite.longitude], Math.max(this.map.getZoom(), 8));
    });

    // Add hover effects
    marker.on('mouseover', () => {
      marker.getElement()?.querySelector('.satellite-marker')?.setAttribute('style',
        (marker.getElement()?.querySelector('.satellite-marker')?.getAttribute('style') || '') +
        'transform: scale(1.3); z-index: 1000;'
      );
    });

    marker.on('mouseout', () => {
      const element = marker.getElement()?.querySelector('.satellite-marker');
      if (element) {
        const style = element.getAttribute('style') || '';
        element.setAttribute('style', style.replace('transform: scale(1.3); z-index: 1000;', ''));
      }
    });

    return marker;
  }

  private getHexColorFromBgClass(bgClass: string): string {
    const map: Record<string, string> = {
      'bg-blue-500': '#3b82f6',
      'bg-green-500': '#10b981',
      'bg-purple-500': '#8b5cf6',
      'bg-orange-500': '#f59e0b',
      'bg-cyan-500': '#06b6d4',
      'bg-red-500': '#ef4444',
      'bg-yellow-500': '#eab308',
      'bg-indigo-500': '#6366f1',
      'bg-pink-500': '#ec4899',
      'bg-teal-500': '#14b8a6',
      'bg-violet-500': '#8b5cf6',
      'bg-emerald-500': '#10b981',
      'bg-amber-500': '#f59e0b',
      'bg-lime-500': '#84cc16',
      'bg-rose-500': '#f43f5e'
    };
    return map[bgClass] || '#6b7280';
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }

  setShowMode(mode: 'all' | 'visible') {
    this.showMode = mode;
    this.loadSatellites();
  }

  onRadiusChange() {
    if (this.showMode === 'visible') {
      this.loadSatellites();
    }
  }

  get healthySatelliteCount(): number {
    return this.currentSatellites.filter(s => s.health === 'healthy').length;
  }

  get unhealthySatelliteCount(): number {
    return this.currentSatellites.filter(s => s.health === 'unhealthy').length;
  }

  get visibleConstellations() {
    const constellations = [...new Set(this.currentSatellites.map(s => s.constellation))];
    return constellations.map(name => this.satelliteService.getConstellationColor(name));
  }

  get allConstellations() {
    const allSats = this.showMode === 'all' ?
      this.satelliteService.getAllSatellites() :
      this.satelliteService.getVisibleSatellites(this.visibilityRadius);

    // Since we need all constellations, let's use a simpler approach
    const constellationNames = ['Starlink', 'Iridium', 'GPS', 'OneWeb', 'Galileo', 'GLONASS', 'BeiDou', 'Kuiper', 'Planet', 'Intelsat', 'QZSS', 'Spire', 'Globalstar', 'Orbcomm', 'SWARM'];
    return constellationNames.map(name => this.satelliteService.getConstellationColor(name));
  }

  getDistanceToSatellite(satellite: Satellite): number {
    if (!this.userLocation) return 0;
    return this.calculateDistance(
      this.userLocation.lat,
      this.userLocation.lng,
      satellite.latitude,
      satellite.longitude
    );
  }

  toggleLegend() {
    this.legendCollapsed = !this.legendCollapsed;
  }

  centerOnUser() {
    if (this.userLocation && this.map && this.useLocationEnabled) {
      this.map.setView([this.userLocation.lat, this.userLocation.lng], 8);
    }
  }

  requestLocation() {
    if (!this.useLocationEnabled) return;
    this.retrievingLocation = true;
    this.locationStatus = 'Retrieving location...';
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.retrievingLocation = false;
          this.locationStatus = 'Harare/Zimbabwe';
          if (this.map) {
            this.map.setView([this.userLocation.lat, this.userLocation.lng], 8);
            this.addUserLocationMarker();
            this.loadSatellites();
          }
        },
        (error) => {
          console.warn('Could not get user location:', error);
          this.retrievingLocation = false;
          this.locationStatus = 'Location unavailable';
        }
      );
    } else {
      this.retrievingLocation = false;
      this.locationStatus = 'Location unsupported';
    }
  }

  toggleLocation() {
    this.useLocationEnabled = !this.useLocationEnabled;
    if (!this.useLocationEnabled) {
      // Disable location: remove marker and clear userLocation for filtering
      if (this.userMarker && this.map) {
        this.map.removeLayer(this.userMarker);
        this.userMarker = null;
      }
      this.userLocation = null;
      this.retrievingLocation = false;
      this.locationStatus = '';
      if (this.map) {
        this.map.setView([20.0, 0.0], 2);
      }
    } else {
      // Enable location: request and center
      this.requestLocation();
    }
    this.loadSatellites();
  }

  onConstellationFilter() {
    this.loadSatellites();
  }

  private startRealTimeUpdates() {
    // Simulate real-time satellite movement every 30 seconds
    this.updateInterval = setInterval(() => {
      this.simulateSatelliteMovement();
      this.updateSatelliteMarkers();
    }, 30000);
  }

  private simulateSatelliteMovement() {
    // Simulate slight orbital movement for all satellites
    this.currentSatellites.forEach(satellite => {
      if (satellite.altitude && satellite.velocity) {
        // Calculate angular velocity based on orbital parameters
        const earthRadius = 6371; // km
        const orbitalRadius = earthRadius + satellite.altitude;
        const orbitalPeriod = 2 * Math.PI * Math.sqrt(Math.pow(orbitalRadius, 3) / 398600.4418); // seconds
        const angularVelocity = 360 / orbitalPeriod; // degrees per second

        // Move satellite by a small amount (30 seconds worth)
        const deltaLongitude = angularVelocity * 30 / 3600; // degrees moved in 30 seconds

        satellite.longitude += deltaLongitude;
        if (satellite.longitude > 180) satellite.longitude -= 360;
        if (satellite.longitude < -180) satellite.longitude += 360;

        satellite.lastUpdated = new Date();
      }
    });
  }

  private filterSatellites(satellites: Satellite[]): Satellite[] {
    if (!this.selectedConstellation) {
      return satellites;
    }
    return satellites.filter(s => s.constellation === this.selectedConstellation);
  }

  private loadSatellites() {
    if (this.showMode === 'all') {
      this.satelliteService.getAllSatellites().subscribe(satellites => {
        this.currentSatellites = this.filterSatellites(satellites);
        this.updateSatelliteMarkers();
      });
    } else {
      this.satelliteService.getVisibleSatellites(this.visibilityRadius).subscribe(satellites => {
        this.currentSatellites = this.filterSatellites(satellites);
        this.updateSatelliteMarkers();
      });
    }
  }
}
