import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type AccessRequestStatus = 'pending' | 'approved' | 'rejected';

export interface AccessRequest {
  id: string;
  email: string;
  name: string;
  requestedRoles: string[];
  reason: string;
  status: AccessRequestStatus;
  requestedAt: string; // ISO date
  reviewedAt?: string;
  reviewedBy?: string;
}

@Injectable({ providedIn: 'root' })
export class AccessControlService {
  private readonly STORAGE_KEY = 'matogen_access_requests_v1';
  private readonly ROLES_KEY = 'matogen_user_roles_v1';

  private requestsSubject = new BehaviorSubject<AccessRequest[]>(this.loadRequests());
  public readonly requests$ = this.requestsSubject.asObservable();

  constructor() {}

  // Requests
  submitRequest(email: string, name: string, requestedRoles: string[], reason: string): AccessRequest {
    const request: AccessRequest = {
      id: 'req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      email,
      name,
      requestedRoles,
      reason,
      status: 'pending',
      requestedAt: new Date().toISOString()
    };
    const all = [request, ...this.loadRequests()];
    this.saveRequests(all);
    return request;
  }

  listRequests(): AccessRequest[] {
    return this.loadRequests();
  }

  listRequestsForUser(email: string): AccessRequest[] {
    return this.loadRequests().filter(r => r.email.toLowerCase() === email.toLowerCase());
  }

  approveRequest(id: string, reviewerEmail: string): AccessRequest | null {
    const all = this.loadRequests();
    const idx = all.findIndex(r => r.id === id);
    if (idx === -1) return null;
    const req = all[idx];
    if (req.status !== 'pending') return req;
    req.status = 'approved';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = reviewerEmail;
    this.saveRequests(all);
    // Grant roles to user
    this.addRoles(req.email, req.requestedRoles);
    return req;
  }

  rejectRequest(id: string, reviewerEmail: string): AccessRequest | null {
    const all = this.loadRequests();
    const idx = all.findIndex(r => r.id === id);
    if (idx === -1) return null;
    const req = all[idx];
    if (req.status !== 'pending') return req;
    req.status = 'rejected';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = reviewerEmail;
    this.saveRequests(all);
    return req;
  }

  // User roles persistence
  getRoles(email: string): string[] {
    const map = this.loadRolesMap();
    return map[email.toLowerCase()] || [];
  }

  addRoles(email: string, roles: string[]) {
    const map = this.loadRolesMap();
    const key = email.toLowerCase();
    const cur = new Set(map[key] || []);
    roles.forEach(r => cur.add(r));
    map[key] = Array.from(cur);
    this.saveRolesMap(map);
  }

  removeRoles(email: string, roles: string[]) {
    const map = this.loadRolesMap();
    const key = email.toLowerCase();
    const cur = new Set(map[key] || []);
    roles.forEach(r => cur.delete(r));
    map[key] = Array.from(cur);
    this.saveRolesMap(map);
  }

  hasRole(email: string, role: string): boolean {
    return this.getRoles(email).includes(role);
  }

  // Private helpers
  private loadRequests(): AccessRequest[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) as AccessRequest[] : [];
    } catch {
      return [];
    }
  }

  private saveRequests(requests: AccessRequest[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(requests));
    this.requestsSubject.next(requests);
  }

  private loadRolesMap(): Record<string, string[]> {
    try {
      const raw = localStorage.getItem(this.ROLES_KEY);
      return raw ? JSON.parse(raw) as Record<string, string[]> : {};
    } catch {
      return {};
    }
  }

  private saveRolesMap(map: Record<string, string[]>) {
    localStorage.setItem(this.ROLES_KEY, JSON.stringify(map));
  }
}
