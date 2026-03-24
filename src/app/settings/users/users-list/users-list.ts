// import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
// import { Router, RouterLink } from '@angular/router';
// import { ApiService } from '../../../core/api/api.service';
// import { ENDPOINTS } from '../../../core/api/endpoints';
// import { ToasterService } from '../../../shared/services/toaster.service';
// import { LoaderService } from '../../../shared/services/loader.service';
// import { ConfirmService } from '../../../shared/services/confirm.service';
// import { DataTable, TableColumn, TableAction } from '../../../shared/components/data-table/data-table';

// @Component({
//   selector: 'app-users-list',
//   imports: [RouterLink, DataTable],
//   templateUrl: './users-list.html',
//   styleUrl: './users-list.scss',
// })
// export class UsersList implements OnInit {
//   private api = inject(ApiService);
//   private router = inject(Router);
//   private toast = inject(ToasterService);
//   private loader = inject(LoaderService);
//   private confirm = inject(ConfirmService);
//   private cdr = inject(ChangeDetectorRef);

//   users: any[] = [];

//   columns: TableColumn[] = [
//     { key: 'username', label: 'Username', type: 'text', sortable: true },
//     { key: 'first_name', label: 'First Name', type: 'text', sortable: true },
//     { key: 'last_name', label: 'Last Name', type: 'text' },
//     { key: 'email', label: 'Email', type: 'text', sortable: true },
//     { key: 'mobile', label: 'Mobile', type: 'text' },
//     { key: 'gender', label: 'Gender', type: 'text' },
//   ];

//   actions: TableAction[] = [
//     { label: 'Edit', type: 'edit' },
//     { label: 'Delete', type: 'delete' },
//     { label: 'Access', type: 'view' },

//   ];

//   ngOnInit() {
//     Promise.resolve().then(() => this.loadUsers());
//   }

//   loadUsers() {
//     this.loader.show();
//     this.api.get(ENDPOINTS.users.list).subscribe({
//       next: (res: any) => {
//         this.users = res.users ?? res.data?.users ?? res.data ?? [];
//         this.cdr.detectChanges(); // ✅
//       },
//       error: () => this.toast.error('Failed to load users'),
//       complete: () => this.loader.hide()
//     });
//   }

//   onEdit(user: any) {
//     this.router.navigate(['/settings/users/edit', user.id]);
//   }

//   onDelete(user: any) {
//     this.confirm.open({
//       title: 'Delete User',
//       message: `Are you sure you want to delete "${user.username}"?`,
//       confirmText: 'Delete',
//       type: 'danger'
//     }).subscribe(confirmed => {
//       if (!confirmed) return;
//       this.loader.show();
//       this.api.delete(ENDPOINTS.users.delete(user.id)).subscribe({
//         next: () => {
//           this.toast.success('User deleted!');
//           this.loadUsers();
//         },
//         error: () => {
//           this.toast.error('Delete failed');
//           this.loader.hide();
//         }
//       });
//     });
//   }

//   onView(user: any) {

//   }
// } 

import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { DataTable, TableColumn, TableAction } from '../../../shared/components/data-table/data-table';
import { Modal } from '../../../shared/components/modal/modal';
import { TokenStorage } from '../../../core/auth/token-storage.service';

@Component({
  selector: 'app-users-list',
  imports: [RouterLink, DataTable, Modal],
  templateUrl: './users-list.html',
  styleUrl: './users-list.scss',
})
export class UsersList implements OnInit {
  private api     = inject(ApiService);
  private router  = inject(Router);
  private toast   = inject(ToasterService);
  private loader  = inject(LoaderService);
  private confirm = inject(ConfirmService);
  private cdr     = inject(ChangeDetectorRef);
  private store   = inject(TokenStorage);

  // ✅ get client info from company cookie
  company = this.store.getCompany();

  users: any[] = [];

  // ── Modal state ───────────────────────────────────
  modalVisible  = false;
  modalLoading  = false;
  savingAccess  = false;
  selectedUser: any = null;
  allProducts:  any[] = [];

  columns: TableColumn[] = [
    { key: 'username',   label: 'Username',   type: 'text', sortable: true },
    { key: 'first_name', label: 'First Name',  type: 'text', sortable: true },
    { key: 'last_name',  label: 'Last Name',   type: 'text'                 },
    { key: 'email',      label: 'Email',       type: 'text', sortable: true },
    { key: 'mobile',     label: 'Mobile',      type: 'text'                 },
    { key: 'gender',     label: 'Gender',      type: 'text'                 },
  ];

  actions: TableAction[] = [
    { label: 'Edit',   type: 'edit'   },
    { label: 'Delete', type: 'delete' },
    { label: 'Access', type: 'view'   },
  ];

  ngOnInit() {
    Promise.resolve().then(() => this.loadUsers());
  }

  loadUsers() {
    this.loader.show();
    this.api.get(ENDPOINTS.users.list).subscribe({
      next: (res: any) => {
        this.users = res.users ?? res.data?.users ?? res.data ?? [];
        this.cdr.detectChanges();
      },
      error: () => this.toast.error('Failed to load users'),
      complete: () => this.loader.hide()
    });
  }

  onEdit(user: any) {
    this.router.navigate(['/settings/users/edit', user.id]);
  }

  onDelete(user: any) {
    this.confirm.open({
      title:       'Delete User',
      message:     `Are you sure you want to delete "${user.username}"?`,
      confirmText: 'Delete',
      type:        'danger'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.loader.show();
      this.api.delete(ENDPOINTS.users.delete(user.id)).subscribe({
        next: () => {
          this.toast.success('User deleted!');
          this.loadUsers();
        },
        error: () => {
          this.toast.error('Delete failed');
          this.loader.hide();
        }
      });
    });
  }

  // ✅ open access modal
  onView(user: any) {
    this.selectedUser = user;
    this.modalVisible = true;
    this.modalLoading = true;
    this.allProducts  = [];
    this.loadClientProducts();
  }

  closeModal() {
    this.modalVisible  = false;
    this.selectedUser  = null;
    this.allProducts   = [];
  }

  // ✅ load all client products
  loadClientProducts() {
    const clientId = this.company?.tenant_id ?? 0;
    this.api.get(ENDPOINTS.clientProducts.getByClient(clientId)).subscribe({
      next: (res: any) => {
        const products = res?.data?.products ?? [];
        // ✅ add has_access flag to each product
        this.allProducts = products.map((p: any) => ({
          ...p,
          has_access: false,  // default unchecked
        }));
        this.modalLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toast.error('Failed to load products');
        this.modalLoading = false;
        this.modalVisible = false;
      }
    });
  }

  // ✅ select all
  get allSelected(): boolean {
    return this.allProducts.length > 0 &&
           this.allProducts.every(p => p.has_access);
  }

  toggleAll(checked: boolean) {
    this.allProducts = this.allProducts.map(p => ({ ...p, has_access: checked }));
  }

  toggleProduct(product: any, checked: boolean) {
    product.has_access = checked;
  }

  // ✅ save access
  saveAccess() {
    if (this.savingAccess) return;
    this.savingAccess = true;

    const clientId = this.company?.tenant_id ?? 0;

    const payload = {
      user_id:    this.selectedUser.id,
      product_id: this.allProducts.map(p => ({
        product_id:   p.id,
        has_access:   p.has_access,
        access_level: 'view',
        expires_at:   null,
      }))
    };

    // ✅ use POST for grant, PUT for update
    // backend uses same structure — confirm with backend which to use
    this.api.post(
      ENDPOINTS.clientProducts.grantAccess(clientId),
      payload
    ).subscribe({
      next: () => {
        this.toast.success('Access updated successfully!');
        this.savingAccess = false;
        this.closeModal();
      },
      error: (e: any) => {
        // ✅ if already exists try PUT
        this.api.put(
          ENDPOINTS.clientProducts.updateAccess(clientId),
          payload
        ).subscribe({
          next: () => {
            this.toast.success('Access updated successfully!');
            this.savingAccess = false;
            this.closeModal();
          },
          error: (e2: any) => {
            this.toast.error(e2?.error?.message ?? 'Failed to save access');
            this.savingAccess = false;
          }
        });
      }
    });
  }
}