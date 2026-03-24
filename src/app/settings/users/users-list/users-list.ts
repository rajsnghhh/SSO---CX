import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { DataTable, TableColumn, TableAction } from '../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-users-list',
  imports: [RouterLink, DataTable],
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

  users: any[] = [];

  columns: TableColumn[] = [
    { key: 'username', label: 'Username', type: 'text', sortable: true },
    { key: 'first_name', label: 'First Name', type: 'text', sortable: true },
    { key: 'last_name', label: 'Last Name', type: 'text' },
    { key: 'email', label: 'Email', type: 'text', sortable: true },
    { key: 'mobile', label: 'Mobile', type: 'text' },
    { key: 'gender', label: 'Gender', type: 'text' },
  ];

  actions: TableAction[] = [
    { label: 'Edit', type: 'edit' },
    { label: 'Delete', type: 'delete' },
    { label: 'Access', type: 'view' },

  ];

  ngOnInit() {
    Promise.resolve().then(() => this.loadUsers());
  }

  loadUsers() {
    this.loader.show();
    this.api.get(ENDPOINTS.users.list).subscribe({
      next: (res: any) => {
        this.users = res.users ?? res.data?.users ?? res.data ?? [];
        this.cdr.detectChanges(); // ✅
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

  onView(user: any) {

  }
} 