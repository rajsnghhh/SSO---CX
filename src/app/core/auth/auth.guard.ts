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

// ✅  Protects login + all auth pages after verify-company
// If company cookie missing → must verify company first
export const companyGuard: CanActivateFn = () => {
  const store = inject(TokenStorage);
  const router = inject(Router);

  if (store.getCompany()) return true;
  return router.createUrlTree(['/auth/verify-company']);
};

// ✅ NEW — Only for verify-company page itself
// If company already verified → skip to login
// If already logged in → skip to dashboard
export const verifyCompanyGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const store = inject(TokenStorage);
  const router = inject(Router);

  if (auth.isAuthenticated()) return router.createUrlTree(['/dashboard']);
  if (store.getCompany()) return router.createUrlTree(['/auth/login']);
  return true;
};