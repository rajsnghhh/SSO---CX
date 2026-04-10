import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';

@Component({
  selector: 'app-customer-add-edit',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customer-add-edit.html',
  styleUrl: './customer-add-edit.scss',
})
export class CustomerAddEdit implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);

  loading = signal(false);
  isEdit = signal(false);
  customerId: number | null = null;

  form = this.fb.nonNullable.group({
    // ── Company ──────────────────────────────────────
    company_name: ['', Validators.required],
    company_email: ['', [Validators.required, Validators.email]],
    phone_no: ['', [
      Validators.required,
      Validators.pattern('^[0-9]{10}$')
    ]],
    address: ['', Validators.required],
    // ── User ─────────────────────────────────────────
    username: ['', Validators.required],
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    gender: ['', Validators.required],
    alternate_email: [''],
    mobile: ['', Validators.pattern('^[0-9]{10}$')],
    date_of_birth: [''],
    profile_img: [''],
    tenant_id: [0],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.customerId = Number(id);
      this.loadCustomer();
    }
  }

  private loadCustomer() {
    this.loader.show();
    this.api.get(ENDPOINTS.clients.list).subscribe({
      next: (res: any) => {
        const list = res.data ?? res;
        const customer = list.find((c: any) => c.id === this.customerId);
        if (customer) {
          // ✅ don't patch password on edit
          const { password, ...rest } = customer;
          this.form.patchValue(rest);
          this.form.controls.password.clearValidators();
          this.form.controls.password.updateValueAndValidity();
        } else {
          this.toast.error('Customer not found');
          this.router.navigate(['/customers']);
        }
      },
      error: () => {
        this.toast.error('Failed to load customer');
        this.loader.hide();
      },
      complete: () => this.loader.hide()
    });
  }

  submit() {
    if (this.form.invalid || this.loading()) return;

    this.loading.set(true);
    this.loader.show();

    const payload = this.form.getRawValue();

    // ✅ remove password if empty on edit
    if (this.isEdit() && !payload.password) {
      delete (payload as any).password;
    }

    const request$ = this.isEdit()
      ? this.api.put(ENDPOINTS.clients.update(this.customerId!), payload)
      : this.api.post(ENDPOINTS.clients.create, payload);


    request$.subscribe({
      next: () => {
        this.toast.success(this.isEdit() ? 'Customer updated!' : 'Customer created!');
        this.router.navigate(['/customers']);
      },
      error: (e: any) => {
        this.toast.error(e?.error?.message ?? 'Something went wrong');
        this.loading.set(false);
        this.loader.hide();
      },
      complete: () => {
        this.loading.set(false);
        this.loader.hide();
      }
    });
  }

  onlyNumbers(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);
    if (charCode < 48 || charCode > 57) {   // 0-9 only
      event.preventDefault();
    }
  }
}