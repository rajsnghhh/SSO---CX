import { Injectable, inject } from '@angular/core';
import { generatePKCE } from './pkce.util';
import { ENDPOINTS } from '../../core/api/endpoints';
import { ApiService } from '../api/api.service';
import { Observable, from, switchMap, map, tap } from 'rxjs';

export interface ProductLaunchParams {
  client_id: string | number;
  product_id: string | number;
  redirect_url: string;
}

export interface AuthorizeResponse {
  request_status: string;
  message: string;
  status_code: number;
  auth_code: string;
  tenant?: any;
  client?: any;
  product?: any;
  session?: any;
}

@Injectable({ providedIn: 'root' })
export class OauthService {

  private api = inject(ApiService);

  launchProduct(params: ProductLaunchParams): Observable<void> {
    return from(generatePKCE()).pipe(
      switchMap(({ verifier, challenge }) => {

        // Build query params for GET request
        const queryParams = {
          client_id: String(params.client_id),
          product_id: String(params.product_id),
          redirect_url: params.redirect_url,
          code_challenge: challenge,
          code_challenge_method: 'S256'
        };

        return this.api.getWithCredentials<any>(ENDPOINTS.auth.authorize, queryParams).pipe(
          map((response: any) => response?.body ?? response),

          tap((res: AuthorizeResponse) => {
            if (res?.request_status === '1' && res?.auth_code) {
              this.redirectToProduct(res.auth_code, verifier, params.redirect_url);
            } else {
              console.error('Authorization failed:', res?.message || 'Unknown error');
            }
          }),

          map(() => undefined as void)
        );
      })
    );
  }

  private redirectToProduct(authCode: string, verifier: string, redirectUrl: string): void {
    try {
      const url = new URL(redirectUrl);
      url.searchParams.set('auth_code', authCode);
      url.searchParams.set('verifier', verifier);
      window.open(url.toString(), '_blank');
    } catch (error) {
      console.error('Failed to open product in new tab:', error);
    }
  }
}