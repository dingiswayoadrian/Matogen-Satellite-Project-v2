import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Wait for Clerk to initialize
  await authService.waitForInitialization();
  
  if (authService.isAuthenticated) {
    return true;
  } else {
    router.navigate(['/auth']);
    return false;
  }
};

export const matogenGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for Clerk to initialize
  await authService.waitForInitialization();

  if (!authService.isAuthenticated) {
    router.navigate(['/auth']);
    return false;
  }

  if (authService.isMatogenUser) {
    return true;
  } else {
    router.navigate(['/dashboard/satellites/all']);
    return false;
  }
};
