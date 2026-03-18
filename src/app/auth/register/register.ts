import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  errorMsg = '';
  loading = false;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit() {
    if (this.form.invalid || this.loading) return;
    const { name, email, password, confirm } = this.form.getRawValue();
    if (password !== confirm) { this.errorMsg = 'Passwords do not match'; return; }
    this.loading = true;
    // this.auth.register({ name, email, password }).subscribe({
    //   next: () => this.router.navigate(['/auth/login']),
    //   error: (e) => { this.errorMsg = e?.error?.message ?? 'Registration failed'; this.loading = false; },
    //   complete: () => { this.loading = false; }
    // });
  }
}