import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';
import { DataTable, TableColumn, TableAction } from '../../../shared/components/data-table/data-table';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';

@Component({
  selector: 'app-customer-list',
  imports: [RouterLink, DataTable],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
})
export class CustomerList implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private confirm = inject(ConfirmService);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);

  customers = signal<any[]>([]);

  columns: TableColumn[] = [
    { key: 'company_name', label: 'Company', type: 'text' },
    { key: 'company_email', label: 'Company Email', type: 'text', sortable: true },
    { key: 'phone_no', label: 'Phone', type: 'text' },
    { key: 'username', label: 'Username', type: 'text', sortable: true },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'gender', label: 'Gender', type: 'text' },
  ];

  actions: TableAction[] = [
    { label: 'Edit', type: 'edit' },
    { label: 'Delete', type: 'delete' },
  ];

  ngOnInit() { this.loadCustomers(); }

  loadCustomers() {
    this.loader.show();
    this.api.get(ENDPOINTS.clients.list).subscribe({
      next: (res: any) => {
        console.log(res);
        this.customers.set(res.data ?? res);
      },
      error: () => this.toast.error('Failed to load customers'),
      complete: () => this.loader.hide()
    });
  }

  onEdit(customer: any) {
    this.router.navigate(['/customers/edit', customer.id]);
  }

  onDelete(customer: any) {
    this.confirm.open({
      title: 'Delete Customer',
      message: `Are you sure you want to delete "${customer.company_name}"?`,
      confirmText: 'Delete',
      type: 'danger'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.loader.show();
      this.api.delete(ENDPOINTS.products.delete(customer.id)).subscribe({
        next: () => {
          this.toast.success('Customer deleted!');
          this.loadCustomers();
        },
        error: () => {
          this.toast.error('Delete failed');
          this.loader.hide();
        }
      });
    });
  }
}