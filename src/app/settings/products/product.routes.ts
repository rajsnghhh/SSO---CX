import { Routes } from '@angular/router';

export const PRODUCT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./product-list/product-list').then(m => m.ProductList)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./product-add-edit/product-add-edit').then(m => m.ProductAddEdit)
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./product-add-edit/product-add-edit').then(m => m.ProductAddEdit)
  }
];

