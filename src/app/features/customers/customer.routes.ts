 import { Routes } from '@angular/router';

export const CUSTOMER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./customer-list/customer-list').then(m => m.CustomerList)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./customer-add-edit/customer-add-edit').then(m => m.CustomerAddEdit)
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./customer-add-edit/customer-add-edit').then(m => m.CustomerAddEdit)
  },
   {
    path: 'subscribed-products',
    loadComponent: () =>
      import('./customer-subscribed-products/customer-subscribed-products').then(m => m.CustomerSubscribedProducts)
  },
];