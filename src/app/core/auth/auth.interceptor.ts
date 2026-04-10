import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenStorage } from './token-storage.service';
import { AuthService } from './auth.service';
import { catchError, switchMap, throwError } from 'rxjs';
import { ENDPOINTS } from '../api/endpoints';

let isRefreshing = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(TokenStorage);
  const auth = inject(AuthService);

  const isRefreshCall = req.url.includes(ENDPOINTS.auth.refresh);
  const isLoginCall = req.url.includes(ENDPOINTS.auth.login);

  const token = store.getToken();
  const authReq = (token && !isLoginCall)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {

      // ✅ Refresh call itself failed — clear session and logout
      if (err.status === 401 && isRefreshCall) {
        isRefreshing = false;
        auth.clearSession(); // ✅ use clearSession instead of store.clear()
        return throwError(() => err);
      }

      // ✅ Already refreshing — don't trigger again
      if (isRefreshing) {
        return throwError(() => err);
      }

      // ✅ 401 on normal call — try refresh once
      if (err.status === 401 && !isLoginCall) {
        isRefreshing = true;

        return auth.refresh().pipe(
          switchMap(() => {
            isRefreshing = false;
            const newToken = store.getToken();
            const retryReq = newToken
              ? req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } })
              : req;
            return next(retryReq);
          }),
          catchError(e => {
            isRefreshing = false;
            auth.clearSession(); // ✅ use clearSession
            return throwError(() => e);
          })
        );
      }

      return throwError(() => err);
    })
  );
};