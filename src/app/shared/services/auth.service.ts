import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Clerk } from '@clerk/clerk-js';
import { environment } from '../../../environments/environment';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  lastLoginDate?: Date;
  sessionStartTime?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();
  private clerk: Clerk | null = null;
  private isInitialized = false;
  private sessionTimer: any = null;

  constructor() {
    this.initializeClerk();
  }

  private async initializeClerk(): Promise<void> {
    try {
      this.clerk = new Clerk(environment.clerkPublishableKey);
      await this.clerk.load();
      this.isInitialized = true;

      // Check if user is already signed in
      if (this.clerk.user) {
        this.updateUserFromClerk();
      }

      // Listen for auth state changes
      if (this.clerk.addListener) {
        this.clerk.addListener((resources) => {
          if (resources.user) {
            this.updateUserFromClerk();
          } else {
            this.userSubject.next(null);
          }
        });
      }
    } catch (error) {
      console.error('Failed to initialize Clerk:', error);
      // Set initialized to true anyway so the app can function in demo mode
      this.isInitialized = true;
    }
  }

  private updateUserFromClerk(): void {
    if (this.clerk?.user) {
      try {
        const user: User = {
          id: this.clerk.user.id || 'unknown',
          email: this.clerk.user.primaryEmailAddress?.emailAddress || 'unknown@example.com',
          firstName: this.clerk.user.firstName || undefined,
          lastName: this.clerk.user.lastName || undefined,
        };
        this.userSubject.next(user);
      } catch (error) {
        console.error('Error updating user from Clerk:', error);
      }
    }
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  get isMatogenUser(): boolean {
    const email = this.currentUser?.email?.toLowerCase() || '';
    return email.includes('matogen');
  }

  async signInWithEmailPassword(email: string, password: string): Promise<boolean> {
    try {
      // Validate email format
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(email)) {
        return false;
      }

      // Check if password matches exactly
      if (password !== 'P@ssw0rd123') {
        return false;
      }

      // Get last login date from localStorage
      const lastLoginKey = `lastLogin_${email}`;
      const lastLoginDate = localStorage.getItem(lastLoginKey);

      // Create user object with the provided email and login times
      const now = new Date();
      const user: User = {
        id: 'user_' + Date.now(),
        email: email,
        firstName: email.split('@')[0], // Use email prefix as first name
        lastName: 'User',
        lastLoginDate: lastLoginDate ? new Date(lastLoginDate) : undefined,
        sessionStartTime: now
      };

      // Store current login time as last login for next time
      localStorage.setItem(lastLoginKey, now.toISOString());

      this.userSubject.next(user);
      this.startSessionTimer();
      return true;
    } catch (error) {
      console.error('Failed to sign in with email/password:', error);
      return false;
    }
  }

  async signInWithGoogle(): Promise<void> {
    // Retained for backward compatibility; prefer signInWithGoogleCredentials from UI modal
    return this.signInWithGoogleCredentials('demo@matogen.com');
  }

  async signInWithGoogleCredentials(email: string): Promise<void> {
    // Accept any email, but encourage demo@matogen.com for Matogen features
    const lastLoginKey = `lastLogin_${email}`;
    const lastLoginDate = typeof window !== 'undefined' ? localStorage.getItem(lastLoginKey) : null;

    const now = new Date();
    const mockUser: User = {
      id: 'user_google_' + Date.now(),
      email,
      firstName: email.split('@')[0],
      lastName: 'User',
      lastLoginDate: lastLoginDate ? new Date(lastLoginDate) : undefined,
      sessionStartTime: now
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(lastLoginKey, now.toISOString());
    }

    this.userSubject.next(mockUser);
    this.startSessionTimer();
  }

  isGoogleAuthAvailable(): boolean {
    return true;
  }

  async signOut(): Promise<void> {
    try {
      if (this.clerk && typeof this.clerk.signOut === 'function') {
        await this.clerk.signOut();
      }
      this.stopSessionTimer();
      this.userSubject.next(null);
    } catch (error) {
      console.error('Failed to sign out:', error);
      // Always clear the user state even if Clerk fails
      this.stopSessionTimer();
      this.userSubject.next(null);
    }
  }

  async waitForInitialization(): Promise<void> {
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds max wait

    while (!this.isInitialized && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }

    if (!this.isInitialized) {
      console.warn('Clerk initialization timed out, proceeding anyway');
      this.isInitialized = true; // Force initialization to avoid infinite wait
    }
  }

  getSessionDuration(): number {
    const user = this.currentUser;
    if (!user || !user.sessionStartTime) {
      return 0;
    }
    return Math.floor((Date.now() - user.sessionStartTime.getTime()) / 1000);
  }

  getFormattedSessionDuration(): string {
    const seconds = this.getSessionDuration();
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  }

  private startSessionTimer(): void {
    // Update session duration every second
    this.sessionTimer = setInterval(() => {
      // Force observable update to trigger UI refresh
      const currentUser = this.currentUser;
      if (currentUser) {
        this.userSubject.next({ ...currentUser });
      }
    }, 1000);
  }

  private stopSessionTimer(): void {
    if (this.sessionTimer) {
      clearInterval(this.sessionTimer);
      this.sessionTimer = null;
    }
  }
}
