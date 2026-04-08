import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { TokenStorage } from '../../../core/auth/token-storage.service';

import { DataTable, TableColumn, TableAction } from '../../../shared/components/data-table/data-table';
import { Modal } from '../../../shared/components/modal/modal';

@Component({
  selector: 'app-users-list',
  imports: [RouterLink, DataTable, Modal],
  templateUrl: './users-list.html',
  styleUrl: './users-list.scss',
})
export class UsersList implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);
  private confirm = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);
  private store = inject(TokenStorage);

  company = this.store.getCompany();
  users: any[] = [];

  // Modal state
  modalVisible = false;
  modalLoading = false;
  savingAccess = false;
  selectedUser: any = null;

  // Products (same for all users)
  allProducts: any[] = [];

  columns: TableColumn[] = [
    { key: 'username', label: 'Username', type: 'text', sortable: true },
    { key: 'first_name', label: 'First Name', type: 'text', sortable: true },
    { key: 'last_name', label: 'Last Name', type: 'text' },
    { key: 'email', label: 'Email', type: 'text', sortable: true },
    { key: 'mobile', label: 'Mobile', type: 'text' },
    { key: 'gender', label: 'Gender', type: 'text' },
  ];

  actions: TableAction[] = [
    { label: 'Edit', type: 'edit', icon: 'fa fa-pencil' },
    { label: 'Delete', type: 'delete', icon: 'fa fa-trash' },
    { label: 'Manage Product Access', type: 'view', icon: 'fa fa-sliders' }
  ];

  ngOnInit() {
    Promise.resolve().then(() => {
      this.loadUsers();
      this.loadClientProducts();
    });
  }

  // ── Load Users ───────────────────────────────────── 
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
      title: 'Delete User',
      message: `Are you sure you want to delete "${user.username}"?`,
      confirmText: 'Delete',
      type: 'danger'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      this.loader.show();
      this.api.delete(ENDPOINTS.users.delete(user.id)).subscribe({
        next: () => {
          this.toast.success('User deleted successfully!');
          this.loadUsers();
        },
        error: () => {
          this.toast.error('Failed to delete user');
          this.loader.hide();
        }
      });
    });
  }

  // Open modal for a specific user
  onView(user: any) {
    this.selectedUser = user;
    this.modalVisible = true;
    this.modalLoading = true;

    this.applyUserAccessToProducts(user);
  }

  // Match user's products array with allProducts and set has_access correctly
  private applyUserAccessToProducts(user: any) {
    const userProducts = user?.products ?? [];   // This is the array coming in user response

    this.allProducts.forEach(product => {
      // Find matching product from user's access list
      const userProduct = userProducts.find((up: any) => up.product_id === product.id);

      // Set has_access from user's data (default false if not found)
      product.has_access = userProduct?.has_access ?? false;
    });

    this.modalLoading = false;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.modalVisible = false;
    this.selectedUser = null;
    this.modalLoading = false;
    this.savingAccess = false;
    this.cdr.detectChanges();
  }

  // ── Load all client products (once) ────────────────
  loadClientProducts() {
    const clientId = this.company?.tenant_id ?? 0;

    this.api.get(ENDPOINTS.clientProducts.getByClient(clientId)).subscribe({
      next: (res: any) => {
        const products = res?.data?.products ?? [];
        this.allProducts = products.map((p: any) => ({
          ...p,
          has_access: false
        }));
        this.cdr.detectChanges();
      },
      error: () => this.toast.error('Failed to load products')
    });
  }

  // ── Select All ─────────────────────────────────────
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

  get hasAnySelected(): boolean {
    return this.allProducts.some(p => p.has_access);
  }

  // ── Save Access (Always PUT) ─────────────────────── 
  saveAccess() {
    if (this.savingAccess || !this.selectedUser) return;

    // ✅ disable if nothing selected
    // const hasAnySelected = this.allProducts.some(p => p.has_access);
    // if (!hasAnySelected) {
    //   this.toast.error('Please select at least one product');
    //   return;
    // }

    this.savingAccess = true;
    this.loader.show();

    const clientId = this.company?.tenant_id ?? 0;
    const userId = this.selectedUser.id;

    const product_access_items = this.allProducts.map(p => ({
      product_id: p.id,
      has_access: p.has_access,
      access_level: 'view',
      expires_at: p.has_access ? null : undefined
    }));
    this.api.put(ENDPOINTS.clientProducts.manageUserProductAccess(clientId, userId),
      { product_access_items }
    ).subscribe({
      next: () => {
        this.savingAccess = false;
        this.loader.hide();
        this.toast.success('Product access updated successfully!');
        this.closeModal();
        this.loadUsers();        // ✅ refresh user list
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.toast.error(err?.error?.message || 'Failed to save access');
        this.savingAccess = false;
        this.loader.hide();
        this.cdr.detectChanges();
      }
    });
  }
}