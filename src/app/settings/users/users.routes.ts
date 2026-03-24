import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./users-list/users-list').then(m => m.UsersList)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./users-add-edit/users-add-edit').then(m => m.UsersAddEdit)
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./users-add-edit/users-add-edit').then(m => m.UsersAddEdit)
  }
];

