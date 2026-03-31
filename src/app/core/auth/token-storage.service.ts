import { Injectable } from '@angular/core';

const TOKEN_KEY = 'auth_token';
const EXPIRY_KEY = 'auth_expiry';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'auth_user';
const MFA_USER_KEY = 'mfa_pending_user';
const COMPANY_COOKIE = 'company_name';
const SESSION_ID_KEY = 'session_id';


@Injectable({ providedIn: 'root' })
export class TokenStorage {
  private useSession = false;

  setMode(remember: boolean) {
    this.useSession = !remember;
  }

  private get storage(): Storage {
    return this.useSession ? sessionStorage : localStorage;
  }

  set(token: string, expiryMs: number, session_id: any) {
    this.storage.setItem(TOKEN_KEY, token);
    this.storage.setItem(EXPIRY_KEY, expiryMs.toString());
    this.storage.setItem(SESSION_ID_KEY, session_id);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
      || sessionStorage.getItem(TOKEN_KEY);
  }

  getSessionId(): string | null {
    return localStorage.getItem(SESSION_ID_KEY)
      || sessionStorage.getItem(SESSION_ID_KEY);
  }

  setRefreshToken(token: string) {
    this.storage.setItem(REFRESH_TOKEN_KEY, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
      || sessionStorage.getItem(REFRESH_TOKEN_KEY);
  }

  setUser(user: any) {
    this.storage.setItem(USER_KEY, JSON.stringify(user));
  }

  getUser(): any {
    const user = localStorage.getItem(USER_KEY)
      || sessionStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  isExpired(): boolean {
    const expiry = localStorage.getItem(EXPIRY_KEY)
      || sessionStorage.getItem(EXPIRY_KEY);
    if (!expiry) return true;
    return Date.now() > parseInt(expiry);
  }

  setMfaPendingUser(user: any) {
    this.storage.setItem(MFA_USER_KEY, JSON.stringify(user));
  }

  getMfaPendingUser(): any {
    const data = localStorage.getItem(MFA_USER_KEY)
      || sessionStorage.getItem(MFA_USER_KEY);
    return data ? JSON.parse(data) : null;
  }

  clearMfaPendingUser() {
    localStorage.removeItem(MFA_USER_KEY);
    sessionStorage.removeItem(MFA_USER_KEY);
  }

  // ── Company Cookie Methods ────────────────────────────
  // ✅ called after verify-company success
  setCompany(data: any) {
    const value = JSON.stringify({
      tenant_id: data.tenant_id,
      tenant_name: data.tenant_name,
      is_active: data.is_active,
      is_trial: data.is_trial,
      is_paid: data.is_paid,
    });
    const expires = new Date();
    expires.setDate(expires.getDate() + 30);   // ✅ 30 days
    document.cookie = `${COMPANY_COOKIE}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  }

  getCompany(): any {
    const match = document.cookie
      .split('; ')
      .find(row => row.startsWith(`${COMPANY_COOKIE}=`));
    if (!match) return null;
    try {
      return JSON.parse(decodeURIComponent(match.split('=')[1]));
    } catch {
      return null;
    }
  }

  // ✅ only called on "Change Company" click — NOT on logout
  clearCompany() {
    document.cookie = `${COMPANY_COOKIE}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
  }

  clear() {
    [TOKEN_KEY, EXPIRY_KEY, REFRESH_TOKEN_KEY, USER_KEY, SESSION_ID_KEY].forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    this.clearMfaPendingUser();
  }
}