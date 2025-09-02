import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Satellite {
  id: string;
  displayName: string;
  constellation: string;
  health: 'healthy' | 'unhealthy';
  latitude: number;
  longitude: number;
  lastUpdated: Date;
  altitude?: number;
  velocity?: number;
}

export interface ConstellationColor {
  name: string;
  color: string;
  bgColor: string;
}

@Injectable({
  providedIn: 'root'
})
export class SatelliteService {
  private constellationColors: ConstellationColor[] = [
    { name: 'Starlink', color: 'text-blue-400', bgColor: 'bg-blue-500' },
    { name: 'Iridium', color: 'text-green-400', bgColor: 'bg-green-500' },
    { name: 'GPS', color: 'text-purple-400', bgColor: 'bg-purple-500' },
    { name: 'OneWeb', color: 'text-orange-400', bgColor: 'bg-orange-500' },
    { name: 'Galileo', color: 'text-cyan-400', bgColor: 'bg-cyan-500' },
    { name: 'GLONASS', color: 'text-red-400', bgColor: 'bg-red-500' },
    { name: 'BeiDou', color: 'text-yellow-400', bgColor: 'bg-yellow-500' },
    { name: 'Kuiper', color: 'text-indigo-400', bgColor: 'bg-indigo-500' },
    { name: 'Planet', color: 'text-pink-400', bgColor: 'bg-pink-500' },
    { name: 'Intelsat', color: 'text-teal-400', bgColor: 'bg-teal-500' },
    { name: 'QZSS', color: 'text-violet-400', bgColor: 'bg-violet-500' },
    { name: 'Spire', color: 'text-emerald-400', bgColor: 'bg-emerald-500' },
    { name: 'Globalstar', color: 'text-amber-400', bgColor: 'bg-amber-500' },
    { name: 'Orbcomm', color: 'text-lime-400', bgColor: 'bg-lime-500' },
    { name: 'SWARM', color: 'text-rose-400', bgColor: 'bg-rose-500' }
  ];

  private userLocation: { lat: number; lng: number } | null = null;
  private apiCache$?: BehaviorSubject<Satellite[]>;

  constructor(private http: HttpClient) {
    this.initUserLocation();
  }

  getAllSatellites(): Observable<Satellite[]> {
    if ((environment as any)['useGnssApi']) {
      if (!this.apiCache$) {
        this.apiCache$ = new BehaviorSubject<Satellite[]>([]);
        this.fetchFromGnssApi().subscribe((list) => this.apiCache$?.next(list));
      }
      return this.apiCache$.asObservable();
    }
    return of<Satellite[]>([]);
  }

  getVisibleSatellites(radiusKm: number = 1000): Observable<Satellite[]> {
    if (!this.userLocation) {
      return of<Satellite[]>([]);
    }

    const src: Satellite[] = (this.apiCache$?.value || []);
    const visibleSatellites = src.filter(satellite => {
      const distance = this.calculateDistance(
        this.userLocation!.lat,
        this.userLocation!.lng,
        satellite.latitude,
        satellite.longitude
      );
      return distance <= radiusKm;
    });

    return of<Satellite[]>(visibleSatellites);
  }

  getSatelliteById(id: string): Satellite | null {
    const list = this.apiCache$?.value || [];
    return list.find(s => s.id === id) || null;
  }

  getConstellationColor(constellation: string): ConstellationColor {
    return this.constellationColors.find(c => c.name === constellation) || 
           { name: constellation, color: 'text-gray-400', bgColor: 'bg-gray-500' };
  }

  getUserLocation(): { lat: number; lng: number } | null {
    return this.userLocation;
  }

  private initUserLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
        },
        () => {
          this.userLocation = { lat: 40.7128, lng: -74.0060 };
        }
      );
    } else {
      this.userLocation = { lat: 40.7128, lng: -74.0060 };
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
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

  private fetchFromGnssApi(): Observable<Satellite[]> {
    const base = (environment as any)['gnssApiBase'] || 'https://gnssplanningbeta.azurewebsites.net';
    const candidates = [
      '/api/Satellites',
      '/api/satellites',
      '/api/gnss/satellites',
      '/Satellites',
      '/satellites'
    ];
    const tryOne = (i: number): Observable<Satellite[]> => {
      if (i >= candidates.length) return of<Satellite[]>([]);
      const url = base + candidates[i];
      return this.http.get<any>(url).pipe(
        map((data) => this.normalizeApiSatellites(data)),
        catchError(() => tryOne(i + 1))
      );
    };
    return tryOne(0);
  }

  private normalizeApiSatellites(data: any): Satellite[] {
    const arr: any[] = Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
    const now = new Date();
    return arr.map((raw: any, idx: number) => {
      const lat = raw.lat ?? raw.latitude ?? raw.Latitude ?? raw.Lat ?? raw.latDeg ?? raw.latitudeDeg ?? raw.LatDeg ?? 0;
      const lon = raw.lon ?? raw.longitude ?? raw.Longitude ?? raw.Lon ?? raw.lonDeg ?? raw.longitudeDeg ?? raw.LonDeg ?? 0;
      const id = String(raw.id ?? raw.satelliteId ?? raw.SatelliteId ?? raw.prn ?? raw.satId ?? idx);
      const name = String(raw.name ?? raw.displayName ?? raw.satelliteName ?? raw.svName ?? `SAT-${idx}`);
      const constel = String(raw.constellation ?? raw.system ?? raw.gnss ?? raw.constellationName ?? raw.System ?? 'Unknown');
      return {
        id,
        displayName: name,
        constellation: constel,
        health: 'healthy',
        latitude: Number(lat),
        longitude: Number(lon),
        lastUpdated: now
      } as Satellite;
    });
  }
}
