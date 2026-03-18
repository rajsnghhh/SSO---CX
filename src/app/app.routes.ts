import { Routes } from '@angular/router';
import { authGuard, mfaGuard, publicGuard } from './core/auth/auth.guard';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  // Default redirect
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },

  // ── Public Auth Routes ──────────────────────────────
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        canActivate: [publicGuard],
        loadComponent: () =>
          import('./auth/login/login').then(m => m.Login)
      },
      {
        path: 'forgot-password',
        canActivate: [publicGuard],
        loadComponent: () =>
          import('./auth/forgot-password/forgot-password').then(m => m.ForgotPassword)
      },
      {
        path: 'check-email',
        canActivate: [mfaGuard],
        loadComponent: () =>
          import('./auth/check-email/check-email').then(m => m.CheckEmail)
      },
    ]
  },

  // ── Change Password (no layout) ─────────────────────
  {
    path: 'change-password',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./auth/change-password/change-password').then(m => m.ChangePassword)
  },

  // ── Protected Routes (with layout) ─────────────────
  {
    path: '',
    canActivate: [authGuard],
    component: MainLayout,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('./features/customers/customer.routes').then(r => r.CUSTOMER_ROUTES)
      },

      // ── Settings ──────────────────────────────────
      {
        path: 'settings',
        children: [
          {
            path: 'general',
            loadComponent: () =>
              import('./settings/general/general').then(m => m.General)
          },
          {
            path: 'products',
            loadChildren: () =>
              import('./settings/products/product.routes').then(r => r.PRODUCT_ROUTES)
          }
        ]
      }
    ]
  },

  // ── 404 ────────────────────────────────────────────
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/not-found/not-found').then(m => m.NotFound)
  }
];