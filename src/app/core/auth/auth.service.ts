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

  // ─── LOGIN ───────────────────────────────────────────
  login(data: { username: string; password: string; remember?: boolean }) {
    this.store.setMode(!!data.remember);

    return this.api.post(ENDPOINTS.auth.login, {
      username: data.username,
      password: data.password
    }).pipe(
      // tap((res: any) => {
      //   this.storeToken(res);
      //   this.startRefreshTimer(); // ✅ start only on login
      // })
      tap((res: any) => {
        if (res.user?.is_mfa_enabled) {
          // ✅ MFA required — save user temporarily, do NOT store token yet
          this.store.setMfaPendingUser(res.user);
        } else {
          // ✅ No MFA — store token and start timer as before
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
        this.store.clearMfaPendingUser(); // ✅ clear temp MFA user
        this.storeToken(res);             // ✅ now store real token
        this.startRefreshTimer();         // ✅ start refresh timer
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

    // ✅ No require() — use rxjs throwError directly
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
      error: () => this.clearSession()
    });
  }

  // ─── CLEAR SESSION ───────────────────────────────────
  clearSession() {
    this.store.clear();
    this.stopRefreshTimer();
    this.router.navigate(['/auth/login']);
  }

  // ─── IS AUTHENTICATED ────────────────────────────────
  isAuthenticated(): boolean {
    return !!this.store.getToken() && !this.store.isExpired();
  }

  // ─── GET USER ────────────────────────────────────────
  getUser() {
    return this.store.getUser();
  }

  // ─── FORGOT PASSWORD ─────────────────────────────────
  forgotPassword(email: string) {
    return this.api.post(ENDPOINTS.auth.forgotPassword, { email });
  }

  // ─── CHANGE PASSWORD ────────────────────────────────── 
  changePassword(oldPassword: string, newPassword: string) {
    return this.api.put(ENDPOINTS.auth.changePassword, {
      old_password: oldPassword,
      new_password: newPassword
    });
  }

  // ─── TIMER ───────────────────────────────────────────
  private startRefreshTimer() {
    this.stopRefreshTimer();
    this.refreshTimer = setInterval(() => {
      if (this.isAuthenticated()) {
        this.refresh().subscribe({
          error: () => this.clearSession() // ✅ logout if refresh fails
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
  private storeToken(res: any, restartTimer = true) {
    // ✅ Safe expiry calculation — fallback to 60 min if all else fails
    let expMs: number;
    if (res.expires_in) {
      expMs = Date.now() + res.expires_in * 1000;
    } else {
      const decoded = this.decode(res.access_token);
      expMs = decoded?.exp
        ? decoded.exp * 1000
        : Date.now() + 3600 * 1000; // ✅ fallback 60 min
    }

    this.store.set(res.access_token, expMs);
    if (res.refresh_token) this.store.setRefreshToken(res.refresh_token);
    if (res.user) this.store.setUser(res.user);
  }

  // ─── DECODE JWT ──────────────────────────────────────
  private decode(token: string | null): any {
    if (!token) return null;
    try {
      const [, payload] = token.split('.');
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }
}