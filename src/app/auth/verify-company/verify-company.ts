import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api/api.service';
import { ENDPOINTS } from '../../core/api/endpoints';
import { TokenStorage } from '../../core/auth/token-storage.service';


@Component({
  selector: 'app-verify-company',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './verify-company.html',
  styleUrl: './verify-company.scss',
})
export class VerifyCompany {
  #fb = inject(FormBuilder);
  #api = inject(ApiService);
  #router = inject(Router);
  #token = inject(TokenStorage)

  loading = false;
  serverError = '';

  form = this.#fb.group({
    companyName: ['', [Validators.required, Validators.minLength(2)]]
  });


  get f() { return this.form.controls; }

  submit() {
    if (this.form.invalid || this.loading) return;

    this.loading = true;
    this.serverError = '';

    const body = { companyName: this.form.value.companyName };

    // this.#api.post<{ tenantId: string }>(VERIFY_ENDPOINT, body).subscribe({
    //   next: (res) => {
    //     this.loading = false;

    //     // store tenantId for subsequent login
        // this.#token.setTenantID('tenantId', res?.tenantId);

    //     // route to login page
    //     this.#router.navigate(['/auth/login']);
    //   },
    //   error: (err) => {
    //     this.loading = false;
    //     this.serverError = err?.error?.message || 'Invalid company. Please try again.';
    //   }
    // });
  }


}