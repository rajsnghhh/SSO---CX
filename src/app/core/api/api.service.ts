import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  private buildUrl(url: string) {
    return `${this.base}${url.startsWith('/') ? url : '/' + url}`;
  }


  get<T>(url: string, params?: any) {
    return this.http.get<T>(this.buildUrl(url), { params });
  }

  getWithCredentials<T>(url: string, params?: any) {
    return this.http.get<T>(this.buildUrl(url), {
      params,
      // withCredentials: true
    });
  }

  post<T>(url: string, body?: any, params?: any) {
    return this.http.post<T>(this.buildUrl(url), body, { params });
  }

  postWithCredentials<T>(url: string, body?: any, options?: any) {
    return this.http.post<T>(this.buildUrl(url), body, {
      ...options,
      // withCredentials: true
    });
  }

  put<T>(url: string, body?: any, params?: any) {
    return this.http.put<T>(this.buildUrl(url), body, { params });
  }

  delete<T>(url: string, params?: any) {
    return this.http.delete<T>(this.buildUrl(url), { params });
  }

}