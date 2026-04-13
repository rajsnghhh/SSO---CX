import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { LoaderService } from '../../shared/services/loader.service';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss'
})
export class ForgotPassword {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);

  loading = signal(false);
  errorMsg = signal('');
  submitted = signal(false); // ✅ show success state after submit

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  submit() {
    if (this.form.invalid || this.loading()) return;

    const { email } = this.form.getRawValue();

    this.loading.set(true);
    this.errorMsg.set('');
    this.loader.show();

    this.auth.forgotPassword(email.trim()).subscribe({
      next: () => {
        this.submitted.set(true);
        this.toast.success('Reset link sent to your email!');
      },
      error: (e: any) => {
        this.errorMsg.set(e?.error?.detail?.msg ?? 'Something went wrong');
        this.toast.error(this.errorMsg());
        this.loading.set(false);
        this.loader.hide();
      },
      complete: () => {
        this.loading.set(false);
        this.loader.hide();
      }
    });
  }
}
