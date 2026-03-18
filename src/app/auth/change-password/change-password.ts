import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { LoaderService } from '../../shared/services/loader.service';

function passwordMatch(control: AbstractControl) {
  const newPwd = control.get('newPassword');
  const confirm = control.get('confirmPassword');
  if (newPwd && confirm && newPwd.value !== confirm.value) {
    confirm.setErrors({ mismatch: true });
  }
  return null;
}

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './change-password.html',
  styleUrl: './change-password.scss',
})
export class ChangePassword {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);

  loading = signal(false);
  errorMsg = signal('');
  showOld = signal(false);       // ✅ separate toggle for old password
  showPassword = signal(false);  // ✅ toggle for new password
  showConfirm = signal(false);   // ✅ toggle for confirm password


  form = this.fb.nonNullable.group({
    oldPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  }, { validators: passwordMatch });

  submit() {
    if (this.form.invalid || this.loading()) return;

    const { oldPassword, newPassword } = this.form.getRawValue();

    this.loading.set(true);
    this.errorMsg.set('');
    this.loader.show();

    this.auth.changePassword(oldPassword, newPassword).subscribe({
      next: () => {
        this.toast.success('Password changed successfully!');
        this.router.navigate(['/dashboard']);
      },
      error: (e: any) => {
        this.errorMsg.set(e?.error?.message ?? 'Failed. Please try again.');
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