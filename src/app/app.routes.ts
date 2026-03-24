import { Routes } from '@angular/router';
import { authGuard, mfaGuard, publicGuard, companyGuard, verifyCompanyGuard } from './core/auth/auth.guard';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  // ── Default redirect to verify-company ───────────── 
  { path: '', redirectTo: '/auth/verify-company', pathMatch: 'full' },

  // ── Public Auth Routes ──────────────────────────────
  {
    path: 'auth',
    children: [

      // ✅ NEW — first step, no companyGuard needed here
      {
        path: 'verify-company',
        canActivate: [verifyCompanyGuard],
        loadComponent: () =>
          import('./auth/verify-company/verify-company').then(m => m.VerifyCompany)
      },

      // ✅ companyGuard added — can't reach login without company
      {
        path: 'login',
        canActivate: [companyGuard, publicGuard],
        loadComponent: () =>
          import('./auth/login/login').then(m => m.Login)
      },

      // ✅ companyGuard added
      {
        path: 'forgot-password',
        canActivate: [companyGuard, publicGuard],
        loadComponent: () =>
          import('./auth/forgot-password/forgot-password').then(m => m.ForgotPassword)
      },

      // ✅ companyGuard + mfaGuard both required
      {
        path: 'check-email',
        canActivate: [companyGuard, mfaGuard],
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
          },
          {
            path: 'users',
            loadChildren: () =>
              import('./settings/users/users.routes').then(r => r.USERS_ROUTES)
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