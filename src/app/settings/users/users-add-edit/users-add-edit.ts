import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';

@Component({
  selector: 'app-users-add-edit',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './users-add-edit.html',
  styleUrl: './users-add-edit.scss',
})
export class UsersAddEdit implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);

  loading = signal(false);
  isEdit = signal(false);
  userId: number | null = null;

  genders = ['Male', 'Female', 'Other'];
  maxDate: string = '';


  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    confirm_password: ['', Validators.required],
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    gender: ['Male', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    alternate_email: [''],
    mobile: ['', Validators.pattern('^[0-9]{10}$')],
    address: [''],
    date_of_birth: [''],
    profile_img: [''],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.userId = Number(id);
      this.loadUser();
    }
    this.setMaxDate();
  }

  private setMaxDate() {
    const today = new Date();
    today.setDate(today.getDate() - 1);        // Yesterday
    this.maxDate = today.toISOString().split('T')[0];
  }

  private loadUser() {
    this.loader.show();
    this.api.get(ENDPOINTS.users.getById(this.userId!)).subscribe({
      next: (res: any) => {
        const user = res.data ?? res;
        const { password, confirm_password, ...rest } = user;
        this.form.patchValue(rest);
        this.form.controls.password.clearValidators();
        this.form.controls.password.updateValueAndValidity();
        this.form.controls.confirm_password.clearValidators();
        this.form.controls.confirm_password.updateValueAndValidity();
      },
      error: () => {
        this.toast.error('Failed to load user');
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

    // ✅ remove passwords on edit if empty
    if (this.isEdit()) {
      delete (payload as any).password;
      delete (payload as any).confirm_password;
    }

    const request$ = this.isEdit()
      ? this.api.put(ENDPOINTS.users.update(this.userId!), payload)
      : this.api.post(ENDPOINTS.users.create, payload);

    request$.subscribe({
      next: () => {
        this.toast.success(this.isEdit() ? 'User updated!' : 'User created!');
        this.router.navigate(['/settings/users']);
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