import { Injectable } from '@angular/core';

const TOKEN_KEY = 'auth_token';
const EXPIRY_KEY = 'auth_expiry';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'auth_user';
const MFA_USER_KEY = 'mfa_pending_user';


@Injectable({ providedIn: 'root' })
export class TokenStorage {
  private useSession = false;

  setMode(remember: boolean) {
    this.useSession = !remember;
  }

  private get storage(): Storage {
    return this.useSession ? sessionStorage : localStorage;
  }

  set(token: string, expiryMs: number) {
    this.storage.setItem(TOKEN_KEY, token);
    this.storage.setItem(EXPIRY_KEY, expiryMs.toString());
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
      || sessionStorage.getItem(TOKEN_KEY);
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

  clear() {
    [TOKEN_KEY, EXPIRY_KEY, REFRESH_TOKEN_KEY, USER_KEY].forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    this.clearMfaPendingUser();
  }
}