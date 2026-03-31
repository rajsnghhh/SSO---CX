import { Injectable, inject } from '@angular/core';
import { generatePKCE } from './pkce.util';
import { ENDPOINTS } from '../../core/api/endpoints';
import { ApiService } from '../api/api.service';
import { Observable, from, switchMap, map, tap } from 'rxjs';
import { AuthService } from './auth.service';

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
  private auth = inject(AuthService);


  launchProduct(params: ProductLaunchParams): Observable<void> {
    return from(generatePKCE()).pipe(
      switchMap(({ verifier, challenge }) => {

        // Build query params for GET request
        const queryParams = {
          session_id: this.auth.getSession(),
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


  // private redirectToProduct(authCode: string, verifier: string, redirectUrl: string): void {
  //   try {
  //     const url = new URL(redirectUrl);

  //     url.searchParams.set('auth_code', authCode);
  //     url.searchParams.set('code_verifier', verifier);   

  //     console.log('Opening product with callback URL:', url.toString());

  //     window.open(url.toString(), '_blank');
  //   } catch (error) {
  //     console.error('Failed to open product in new tab:', error);
  //   }
  // }

  private redirectToProduct(authCode: string, verifier: string, redirectUrl: string): void {
    try {
      let finalUrl: string;

      // If redirectUrl already contains hash, use it properly
      if (redirectUrl.includes('#')) {
        const url = new URL(redirectUrl);
        url.searchParams.set('auth_code', authCode);
        url.searchParams.set('code_verifier', verifier);
        finalUrl = url.toString();
      }
      else {
        // No hash present → manually construct with hash + query params after #
        const base = new URL(redirectUrl);
        const callbackPath = '/auth/sso-callback';

        // Build the full hashed URL with query params AFTER the hash
        finalUrl = `${base.origin}/#${callbackPath}?auth_code=${encodeURIComponent(authCode)}&code_verifier=${encodeURIComponent(verifier)}`;
      }

      console.log('✅ Final Callback URL being opened:', finalUrl);

      window.open(finalUrl, '_blank');
    } catch (error) {
      console.error('Failed to open product in new tab:', error);
    }
  }

}