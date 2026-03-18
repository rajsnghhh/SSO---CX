import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { LoaderService } from '../../shared/services/loader.service';
import { maxLength } from '@angular/forms/signals';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})

export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToasterService)
  private loader = inject(LoaderService);

  // Use signals instead of plain variables 
  loading = signal(false);
  errorMsg = signal('');

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    remember: [false],
  });

  submit() {
    if (this.form.invalid || this.loading()) return;

    const { username, password, remember } = this.form.getRawValue();
    const dto = { username: username.trim(), password: password.trim(), remember };

    this.loading.set(true);
    this.errorMsg.set('');
    this.loader.show();

    this.auth.login(dto).subscribe({
      next: (res: any) => {
        // this.toast.success('Login successful!');
        // this.redirect();
        if (res.user?.is_mfa_enabled) {
          // ✅ MFA required — go to OTP page
          this.toast.success('OTP sent to your email!');
          this.router.navigate(['/auth/check-email']);
        } else {
          // ✅ No MFA — go to dashboard directly
          this.toast.success('Login successful!');
          this.router.navigate(['/dashboard']);
        }
      },
      error: (e) => {
        this.errorMsg.set(e?.error?.message ?? 'Login failed');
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

  showPassword = signal(false);
  togglePassword() {
    this.showPassword.set(!this.showPassword());
  }
  private redirect() {
    this.router.navigate(['/dashboard']);
  }
}