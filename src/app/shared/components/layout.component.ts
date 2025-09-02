import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { interval, Subscription } from 'rxjs';
import { AccessControlService } from '../services/access-control.service';
import { I18nService } from '../services/i18n.service';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, TranslatePipe],
  template: `
    <div class="h-screen bg-transparent text-white">
      <!-- Top Bar -->
      <header class="bg-gray-900/50 backdrop-blur-md border-b border-border px-6 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <img
              [src]="logoSrc"
              alt="Matogen Logo"
              class="h-8 w-auto"
              (error)="onLogoError($event)"
            />
            <div>
              <h1 class="text-xl font-semibold">Matogen Satellite Control</h1>
              <p class="text-xs text-gray-400">Real-time satellite monitoring system</p>
            </div>
          </div>

          <!-- Right Controls: Language + Session/User Info -->
          <div class="flex items-center gap-6">
            <!-- Language Selector -->
            <div class="flex items-center gap-2 text-sm">
              <label class="text-gray-400">{{ 'language' | t }}</label>
              <select
                class="input px-2 py-1 text-xs bg-gray-800 border-gray-700"
                [value]="i18n.current"
                (change)="onLanguageChange($event)"
              >
                <option value="en">{{ 'english' | t }}</option>
                <option value="tlh">{{ 'klingon' | t }} 🖖</option>
              </select>
            </div>

            <!-- Session Info & User Area -->
            <div class="flex items-center gap-6" *ngIf="authService.currentUser">
              <!-- Session Timer -->
              <div class="text-center">
                <div class="flex items-center gap-2 text-sm text-green-400">
                  <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span class="font-mono">{{ sessionLabel }}</span>
                </div>
                <p class="text-xs text-gray-500">Session Time</p>
              </div>

              <!-- Last Login -->
              <div class="text-center" *ngIf="authService.currentUser.lastLoginDate">
                <p class="text-sm text-blue-400">{{ authService.currentUser.lastLoginDate | date:'MMM d, h:mm a' }}</p>
                <p class="text-xs text-gray-500">Last Login</p>
              </div>

              <!-- Current Time -->
              <div class="text-center">
                <p class="text-sm text-white font-mono">{{ currentTime | date:'h:mm:ss a' }}</p>
                <p class="text-xs text-gray-500">{{ currentTime | date:'MMM d, yyyy' }}</p>
              </div>

              <!-- User Info -->
              <div class="flex items-center gap-3">
                <div class="text-right">
                  <p class="text-sm text-white">{{ authService.currentUser.email }}</p>
                  <p class="text-xs text-gray-400" *ngIf="authService.currentUser.firstName || authService.currentUser.lastName">
                    {{ authService.currentUser.firstName }} {{ authService.currentUser.lastName }}
                  </p>
                </div>
                <button
                  class="px-3 py-1 text-sm text-primary-400 hover:text-primary-300 hover:bg-gray-800 rounded-lg transition-all duration-200"
                  (click)="signOut()"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Status Bar -->
        <div class="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between text-xs" *ngIf="authService.currentUser">
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-green-500 rounded-full"></div>
              <span class="text-gray-400">System Online</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span class="text-gray-400">Live Data Feed</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span class="text-gray-400">Orbital Tracking Active</span>
            </div>
          </div>
          <div class="text-gray-500 flex items-center gap-3">
            <span>{{ authService.isMatogenUser ? 'MATOGEN ACCESS' : 'STANDARD ACCESS' }}</span>
            <span class="text-gray-600">•</span>
            <span class="text-gray-400" *ngIf="authService.currentUser">Roles: {{ getUserRoles().join(', ') || 'None' }}</span>
          </div>
        </div>
      </header>

      <div class="flex h-[calc(100vh-100px)]">
        <!-- Enhanced Sidebar -->
        <nav class="w-64 bg-gray-900/40 backdrop-blur-md border-r border-border p-4">
          <ul class="space-y-2">
            <li>
              <a
                routerLink="/dashboard/dashboard"
                routerLinkActive="active"
                [routerLinkActiveOptions]="{exact: true}"
                class="sidebar-link flex items-center gap-3"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6a2 2 0 01-2 2H10a2 2 0 01-2-2V5z"></path>
                </svg>
                Dashboard
              </a>
            </li>
            <li>
              <p class="px-4 py-2 text-xs uppercase tracking-wide text-gray-500 font-medium">Satellites</p>
            </li>
            <li>
              <a
                routerLink="/dashboard/satellites/all"
                routerLinkActive="active"
                class="sidebar-link flex items-center gap-3"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                </svg>
                All Satellites
              </a>
            </li>
            <li>
              <a
                routerLink="/dashboard/satellites/visible"
                routerLinkActive="active"
                class="sidebar-link flex items-center gap-3"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
                Visible Satellites
              </a>
            </li>
            <li>
              <a
                routerLink="/dashboard/map"
                routerLinkActive="active"
                class="sidebar-link flex items-center gap-3"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3m6 3V4"></path>
                </svg>
                Map
              </a>
            </li>
            <li>
              <a
                routerLink="/dashboard/access"
                routerLinkActive="active"
                class="sidebar-link flex items-center gap-3"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11c0-1.657-1.343-3-3-3S6 9.343 6 11v2h12v-2c0-1.657-1.343-3-3-3s-3 1.343-3 3zM5 13v4a2 2 0 002 2h10a2 2 0 002-2v-4H5z"></path>
                </svg>
                Access Requests
              </a>
            </li>
            <li *ngIf="authService.isMatogenUser">
              <p class="px-4 py-2 text-xs uppercase tracking-wide text-gray-500 font-medium mt-4">Special Access</p>
            </li>
            <li *ngIf="authService.isMatogenUser">
              <a
                routerLink="/dashboard/spy"
                routerLinkActive="active"
                class="sidebar-link flex items-center gap-3"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                </svg>
                Spy Stuff
              </a>
            </li>
          </ul>
        </nav>

        <!-- Main Content -->
        <main class="flex-1 overflow-auto bg-transparent">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: []
})
export class LayoutComponent implements OnInit, OnDestroy {
  currentTime = new Date();
  sessionLabel = '0s';
  private timeSubscription?: Subscription;
  logoSrc = 'https://cdn.builder.io/api/v1/image/assets%2F29c1a940fbf3464884432c5a7d513208%2F730b8e6f6c4747fc9d7db4a2f42ffedc?format=webp&width=800';

  constructor(
    public authService: AuthService,
    private router: Router,
    private access: AccessControlService,
    public i18n: I18nService
  ) {}

  onLogoError(event: Event) {
    this.logoSrc = 'data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"40\" viewBox=\"0 0 120 40\"><rect width=\"120\" height=\"40\" rx=\"6\" fill=\"%230b1220\"/><text x=\"12\" y=\"26\" font-family=\"Arial, Helvetica, sans-serif\" font-size=\"18\" font-weight=\"700\" fill=\"%233b82f6\">Matogen</text></svg>';
  }

  async ngOnInit() {
    await this.authService.waitForInitialization();
    this.sessionLabel = this.authService.getFormattedSessionDuration();
    this.timeSubscription = interval(1000).subscribe(() => {
      this.currentTime = new Date();
      this.sessionLabel = this.authService.getFormattedSessionDuration();
    });
  }

  ngOnDestroy() {
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
  }

  async signOut() {
    try {
      await this.authService.signOut();
      this.router.navigate(['/auth']);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  }

  getUserRoles(): string[] {
    const email = this.authService.currentUser?.email;
    return email ? this.access.getRoles(email) : [];
  }

  onLanguageChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const value = select.value === 'tlh' ? 'tlh' : 'en';
    this.i18n.setLanguage(value as any);
  }
}
