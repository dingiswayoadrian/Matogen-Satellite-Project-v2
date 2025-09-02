import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { I18nService } from '../../shared/services/i18n.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="min-h-screen bg-background flex items-center justify-center px-4">
      <div class="max-w-md w-full card p-8">
        <div class="mb-4 flex justify-end items-center gap-2">
          <label class="text-xs text-gray-400">{{ 'language' | t }}</label>
          <select class="input px-2 py-1 text-xs w-auto" [value]="i18n.current" (change)="onLanguageChange($event)">
            <option value="en">{{ 'english' | t }}</option>
            <option value="tlh">{{ 'klingon' | t }} 🖖</option>
          </select>
        </div>
        <div class="text-center mb-8">
          <img
            [src]="logoSrc"
            alt="Matogen Logo"
            class="h-16 w-auto mx-auto mb-4"
            (error)="onLogoError($event)"
          />
          <h1 class="text-2xl font-semibold text-white">{{ 'welcomeTitle' | t }}</h1>
          <p class="text-gray-400 text-sm mt-2">{{ 'welcomeSubtitle' | t }}</p>
        </div>

        <!-- Enhanced Email/Password Form -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5 mb-6">
          <!-- Email Field -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-300 mb-2">
              {{ 'emailAddress' | t }}
              <span class="text-red-400">*</span>
            </label>
            <div class="relative">
              <input
                id="email"
                type="email"
                formControlName="email"
                class="input w-full pr-10 transition-all duration-200"
                placeholder="your.email@company.com"
                [class.border-red-500]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
                [class.border-green-500]="loginForm.get('email')?.valid && loginForm.get('email')?.touched"
              />
              <!-- Email Icon -->
              <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <svg class="h-4 w-4 text-gray-400" *ngIf="!loginForm.get('email')?.touched" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                </svg>
                <svg class="h-4 w-4 text-red-400" *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <svg class="h-4 w-4 text-green-400" *ngIf="loginForm.get('email')?.valid && loginForm.get('email')?.touched" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
            </div>
            <!-- Email Hints and Validation -->
            <div class="mt-2 space-y-1">
              <p class="text-xs text-gray-500" *ngIf="!loginForm.get('email')?.touched">
                <span class="font-medium">{{ 'format' | t }}</span> {{ 'validEmailExample' | t }}
              </p>
              <p class="text-xs text-red-400 flex items-center gap-1" *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                {{ getEmailErrorMessage() }}
              </p>
              <p class="text-xs text-green-400 flex items-center gap-1" *ngIf="loginForm.get('email')?.valid && loginForm.get('email')?.touched">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                </svg>
                {{ 'emailInvalidFormat' | t }}
              </p>
            </div>
          </div>

          <!-- Password Field -->
          <div>
            <label for="password" class="block text-sm font-medium text-gray-300 mb-2">
              {{ 'password' | t }}
              <span class="text-red-400">*</span>
            </label>
            <div class="relative">
              <input
                id="password"
                [type]="showPassword ? 'text' : 'password'"
                formControlName="password"
                class="input w-full pr-20 transition-all duration-200"
                placeholder="Enter your password"
                [class.border-red-500]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
                [class.border-green-500]="loginForm.get('password')?.valid && loginForm.get('password')?.touched"
              />
              <!-- Password Toggle & Status Icons -->
              <div class="absolute inset-y-0 right-0 flex items-center">
                <button
                  type="button"
                  class="px-2 py-1 text-gray-400 hover:text-white transition-colors"
                  (click)="togglePasswordVisibility()"
                >
                  <svg class="h-4 w-4" *ngIf="!showPassword" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                  <svg class="h-4 w-4" *ngIf="showPassword" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                  </svg>
                </button>
                <div class="pr-3 flex items-center">
                  <svg class="h-4 w-4 text-gray-400" *ngIf="!loginForm.get('password')?.touched" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                  <svg class="h-4 w-4 text-red-400" *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <svg class="h-4 w-4 text-green-400" *ngIf="loginForm.get('password')?.valid && loginForm.get('password')?.touched" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              </div>
            </div>
            <!-- Password Hints and Validation -->
            <div class="mt-2 space-y-1">
              <div class="text-xs text-gray-500" *ngIf="!loginForm.get('password')?.touched">
                <p class="font-medium mb-1">{{ 'demoPassword' | t }}</p>
                <code class="bg-gray-800 px-2 py-1 rounded text-primary-400">P@ssw0rd123</code>
                <p class="mt-1 text-gray-600">{{ 'useExactPassword' | t }}</p>
              </div>
              <p class="text-xs text-red-400 flex items-center gap-1" *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                {{ 'passwordRequired' | t }}
              </p>
              <p class="text-xs text-green-400 flex items-center gap-1" *ngIf="loginForm.get('password')?.valid && loginForm.get('password')?.touched">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                </svg>
                {{ 'passwordEntered' | t }}
              </p>
            </div>
          </div>

          <!-- Enhanced Submit Button -->
          <button
            type="submit"
            class="btn-primary w-full py-3 mt-6 transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100"
            [disabled]="isLoading || loginForm.invalid"
          >
            <div class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" *ngIf="isLoading"></div>
            <span *ngIf="!isLoading" class="flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
              </svg>
              {{ 'signInToMatogen' | t }}
            </span>
          </button>

          <!-- Enhanced Error Message -->
          <div class="text-center mt-4" *ngIf="errorMessage">
            <div class="bg-red-900/20 border border-red-500/20 rounded-lg p-3">
              <div class="flex items-center gap-2 justify-center">
                <svg class="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                <p class="text-red-400 text-sm font-medium">{{ errorMessage }}</p>
              </div>
              <p class="text-red-300 text-xs mt-1">Please check your credentials and try again.</p>
            </div>
          </div>
        </form>

        <!-- Divider -->
        <div class="relative mb-6">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-700"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-gray-800 text-gray-400">{{ 'orContinueWith' | t }}</span>
          </div>
        </div>

        <!-- Enhanced Google Sign In -->
        <div class="space-y-4">
          <button
            class="btn-secondary w-full flex items-center justify-center gap-3 py-3 transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100"
            (click)="openGoogleModal()"
            [disabled]="isLoading"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" *ngIf="!isLoading">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <div class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" *ngIf="isLoading"></div>
            {{ 'continueWithGoogle' | t }}
          </button>
          <p class="text-xs text-gray-500 text-center">
            {{ 'simulatedGoogle' | t }}
          </p>
        </div>
      </div>

      <!-- Google Modal (Simulated) -->
      <div *ngIf="showGoogleModal" class="fixed inset-0 z-50 flex items-center justify-center">
        <div class="absolute inset-0 bg-black/80"></div>
        <div class="relative w-full max-w-sm bg-gray-900 border border-gray-700 rounded-xl p-6 shadow-2xl">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="w-6 h-6 rounded bg-white flex items-center justify-center">
                <svg class="w-4 h-4" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.6h5.1c-.22 1.16-.9 2.14-1.92 2.8l3.1 2.4c1.81-1.67 2.86-4.14 2.86-7.2 0-.69-.06-1.35-.18-1.98H12z"/><path fill="#34A853" d="M6.53 14.32l-.82.62-2.56 2A10.98 10.98 0 0012 23c2.97 0 5.47-.98 7.29-2.65l-3.1-2.4c-.86.58-1.98.94-3.19.94-2.45 0-4.52-1.65-5.27-3.94z"/><path fill="#4A90E2" d="M3.15 7.38A10.98 10.98 0 0012 1c2.97 0 5.47.98 7.29 2.65L16.19 6.1C15.33 5.52 14.21 5.16 13 5.16c-2.45 0-4.52 1.65-5.27 3.94l-.82.62-3.76-2.34z"/><path fill="#FBBC05" d="M3.15 7.38l3.76 2.34c-.19.57-.3 1.18-.3 1.83 0 .65.11 1.26.3 1.83l-3.76 2.34A10.98 10.98 0 011 12c0-1.94.49-3.77 1.35-5.38z"/></svg>
              </div>
              <h3 class="text-white font-semibold">Sign in with Google</h3>
            </div>
            <button (click)="closeGoogleModal()" class="text-gray-400 hover:text-white">×</button>
          </div>
          <form [formGroup]="googleForm" (ngSubmit)="onGoogleSubmit()" class="space-y-4">
            <div>
              <label class="block text-xs text-gray-400 mb-1">{{ 'gmailAddress' | t }}</label>
              <input class="input w-full" type="email" formControlName="gmail" placeholder="demo@matogen.com" />
              <p class="text-xs text-gray-500 mt-1">{{ 'useDemoSpy' | t }}</p>
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1">{{ 'password' | t }}</label>
              <input class="input w-full" type="password" formControlName="password" placeholder="Enter your Google password" />
            </div>
            <div class="flex items-center justify-between">
              <button type="button" class="btn-secondary px-4" (click)="closeGoogleModal()">{{ 'cancel' | t }}</button>
              <button type="submit" class="btn-primary px-4" [disabled]="googleForm.invalid || isLoading">
                <span *ngIf="!isLoading">{{ 'signIn' | t }}</span>
                <div class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" *ngIf="isLoading"></div>
              </button>
            </div>
            <div *ngIf="errorMessage" class="text-red-400 text-xs">{{ errorMessage }}</div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  googleForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;
  showGoogleModal = false;
  logoSrc = 'https://cdn.builder.io/api/v1/image/assets%2F29c1a940fbf3464884432c5a7d513208%2F730b8e6f6c4747fc9d7db4a2f42ffedc?format=webp&width=800';

  private emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    public i18n: I18nService
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.pattern(this.emailRegex)]],
      password: ['', [Validators.required]]
    });
    this.googleForm = this.formBuilder.group({
      gmail: ['demo@matogen.com', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  async ngOnInit() {
    // Wait for auth service to initialize
    await this.authService.waitForInitialization();

    // Check if user is already authenticated
    if (this.authService.isAuthenticated) {
      this.router.navigate(['/dashboard/satellites/all']);
    }
  }

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    try {
      const success = await this.authService.signInWithEmailPassword(email, password);

      if (success) {
        this.router.navigate(['/dashboard/satellites/all']);
      } else {
        this.errorMessage = 'Authentication failed. Please check your email and password.';
      }
    } catch (error) {
      console.error('Sign-in error:', error);
      this.errorMessage = 'Login failed. Please verify your credentials and try again.';
    } finally {
      this.isLoading = false;
    }
  }

  onLogoError(event: Event) {
    this.logoSrc = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="60" viewBox="0 0 160 60"><rect width="160" height="60" rx="8" fill="%230b1220"/><text x="20" y="36" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="%233b82f6">Matogen</text></svg>';
  }

  openGoogleModal() {
    this.showGoogleModal = true;
    this.errorMessage = '';
  }

  closeGoogleModal() {
    if (!this.isLoading) {
      this.showGoogleModal = false;
    }
  }

  async onGoogleSubmit() {
    if (this.googleForm.invalid) {
      this.googleForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    const { gmail } = this.googleForm.value;

    try {
      await this.authService.signInWithGoogleCredentials(gmail);
      this.showGoogleModal = false;
      this.router.navigate(['/dashboard/satellites/all']);
    } catch (error) {
      console.error('Google sign-in error:', error);
      this.errorMessage = 'Google sign-in failed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onLanguageChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const value = select.value === 'tlh' ? 'tlh' : 'en';
    this.i18n.setLanguage(value as any);
  }

  getEmailErrorMessage(): string {
    const emailControl = this.loginForm.get('email');
    if (emailControl?.hasError('required')) {
      return this.i18n.t('emailRequired');
    }
    if (emailControl?.hasError('pattern')) {
      return this.i18n.t('emailInvalid');
    }
    return this.i18n.t('emailInvalidFormat');
  }
}
