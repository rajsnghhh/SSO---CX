import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
 import { ToasterService } from '../../shared/services/toaster.service';

@Component({
  selector: 'app-verify-company',
  imports: [ReactiveFormsModule],
  templateUrl: './verify-company.html',
  styleUrl: './verify-company.scss',
})
export class VerifyCompany {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToasterService)

  loading = false;
  serverError = '';

  form = this.fb.nonNullable.group({
    company_code: ['', [Validators.required, Validators.minLength(3)]]
  });

  get c() { return this.form.controls; }

  submit() {
    if (this.form.invalid || this.loading) return;

    this.loading = true;
    this.serverError = '';

    this.auth.verifyCompany(this.form.value.company_code!).subscribe({
      next: () => {
        this.loading = false;
        this.toast.success('Company verified successfully!');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.loading = false;
        this.serverError = err?.error?.message ?? err?.message ?? 'Invalid company code.';
        this.toast.error(this.serverError);  
      }
    });
  }
}