import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { TokenStorage } from './token-storage.service';

// ✅ Protects dashboard & private routes
// Redirects to login if not authenticated
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) return true;

  return router.createUrlTree(['/auth/login']);
};

// ✅ Protects public routes (login, verify-company)
// Redirects to dashboard if already logged in
export const publicGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) return true;

  return router.createUrlTree(['/dashboard']);
};

// ✅ Protects check-email OTP page
// Only accessible when MFA is pending after login attempt
// Redirects to login if no MFA pending user found
export const mfaGuard: CanActivateFn = () => {
  const tokenStorage = inject(TokenStorage);
  const router = inject(Router);

  const pendingUser = tokenStorage.getMfaPendingUser();

  if (pendingUser) return true;

  return router.createUrlTree(['/auth/login']);
};