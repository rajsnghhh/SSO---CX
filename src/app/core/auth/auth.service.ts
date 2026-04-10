import { Injectable, inject } from '@angular/core';
import { ApiService } from '../api/api.service';
import { ENDPOINTS } from '../api/endpoints';
import { TokenStorage } from './token-storage.service';
import { tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private store = inject(TokenStorage);
  private router = inject(Router);
  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  // ─── VERIFY COMPANY ──────────────────────────────────
  // ✅ NEW — first step before login
  verifyCompany(company_code: string) {
    return this.api.post(ENDPOINTS.auth.verifyCompany, {
      company_code: company_code
    }).pipe(
      tap((res: any) => {
        if (!res.is_active) {
          throw new Error('Company is inactive. Please contact support.');
        }
        this.store.setCompany(res); // ✅ store in cookie (30 days)
      })
    );
  }

  // ─── LOGIN ───────────────────────────────────────────
  // ✅ tenant_id added from company cookie
  login(data: { username: string; password: string; remember?: boolean }) {
    this.store.setMode(!!data.remember);

    const company = this.store.getCompany(); // ✅ read from cookie

    return this.api.postWithCredentials(ENDPOINTS.auth.login, {
      username: data.username,
      password: data.password,
      // tenant_id: company?.tenant_id ?? null, // ✅ attach tenant_id
    }).pipe(
      tap((res: any) => {
        if (res.user?.is_mfa_enabled) {
          this.store.setMfaPendingUser(res.user);
        } else {
          this.storeToken(res);
          this.startRefreshTimer();
        }
      })
    );
  }

  // ─── VERIFY MFA ──────────────────────────────────────
  verifyMfa(payload: { user_id: number; otp: string }) {
    return this.api.post(ENDPOINTS.auth.verifyMfa, payload).pipe(
      tap((res: any) => {
        this.store.clearMfaPendingUser();
        this.storeToken(res);
        this.startRefreshTimer();
      })
    );
  }

  // ─── RESEND OTP ──────────────────────────────────────
  resendOtp(user_id: number, username: string) {
    return this.api.post(ENDPOINTS.auth.resendOtp, { user_id, username });
  }

  // ─── REFRESH ─────────────────────────────────────────
  refresh() {
    const refreshToken = this.store.getRefreshToken();
    if (!refreshToken) {
      this.clearSession();
      return throwError(() => new Error('No refresh token'));
    }
    return this.api.post(ENDPOINTS.auth.refresh, {
      refresh_token: refreshToken
    }).pipe(
      tap((res: any) => this.storeToken(res))
    );
  }

  // ─── LOGOUT ──────────────────────────────────────────
  logout() {
    this.api.post(ENDPOINTS.auth.logout, {}).subscribe({
      next: () => this.clearSession(),
      error: () => this.clearSession(),
    });
  }

  //   logout(logoutAllApps = true) {
  //   this.api.post(
  //     ENDPOINTS.auth.logout,
  //     {},
  //     { logout_all_apps: logoutAllApps }
  //   ).subscribe({
  //     next: () => this.clearSession(),
  //     error: () => this.clearSession(),
  //   });
  // }

  // ─── CLEAR SESSION ───────────────────────────────────
  // ✅ navigates to /auth/login NOT /auth/verify-company
  // ✅ company cookie untouched — user skips verify-company
  clearSession() {
    this.store.clear();           // ✅ does NOT clear company cookie
    this.stopRefreshTimer();
    this.router.navigate(['/auth/login']);
  }

  // ─── FORGOT PASSWORD ─────────────────────────────────
  forgotPassword(email: string) {
    return this.api.post(ENDPOINTS.auth.forgotPassword, { email });
  }

  // ─── CHANGE PASSWORD ─────────────────────────────────
  changePassword(oldPassword: string, newPassword: string) {
    return this.api.put(ENDPOINTS.auth.changePassword, {
      old_password: oldPassword,
      new_password: newPassword,
    });
  }

  // ─── HELPERS ─────────────────────────────────────────
  isAuthenticated(): boolean {
    return !!this.store.getToken() && !this.store.isExpired();
  }

  getUser() { return this.store.getUser(); }
  getSession() { return this.store.getSessionId(); }
  getCompany() { return this.store.getCompany(); }

  // ─── TIMER ───────────────────────────────────────────
  private startRefreshTimer() {
    this.stopRefreshTimer();
    this.refreshTimer = setInterval(() => {
      if (this.isAuthenticated()) {
        this.refresh().subscribe({
          error: () => this.clearSession()
        });
      }
    }, environment.tokenRefreshInterval);
  }

  private stopRefreshTimer() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  // ─── STORE TOKEN ─────────────────────────────────────
  private storeToken(res: any) {
    let expMs: number;
    if (res.expires_in) {
      expMs = Date.now() + res.expires_in * 1000;
    } else {
      const decoded = this.decode(res.access_token);
      expMs = decoded?.exp
        ? decoded.exp * 1000
        : Date.now() + 3600 * 1000;
    }
    this.store.set(res.access_token, expMs, res.session?.session_id);
    if (res.refresh_token) this.store.setRefreshToken(res.refresh_token);
    if (res.user) this.store.setUser(res.user);
  }

  // ─── DECODE JWT ──────────────────────────────────────
  private decode(token: string | null): any {
    if (!token) return null;
    try {
      const [, payload] = token.split('.');
      return JSON.parse(atob(payload));
    } catch { return null; }
  }
} 