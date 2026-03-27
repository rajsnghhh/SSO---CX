import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { LoaderService } from '../../shared/services/loader.service';
import { maxLength } from '@angular/forms/signals';
import { HttpClient } from '@angular/common/http';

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
  private http = inject(HttpClient)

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


          const oauthUrl = `https://sftwh-api.shyamfuture.in/api/client/oauth/authorize?client_id=1&product_id=4&redirect_url=http://tenant1-dev.localhost:5200/auth/callback&code_challenge=VXXgjziGrKxpTT4nANmRUMzTxWnKX1Xs6p26rPfMHSg&code_challenge_method=S256`;

          this.http.get(oauthUrl).subscribe({
            next: (oauthRes: any) => {
              console.log("OAuth Response:", oauthRes);
            }
            });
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