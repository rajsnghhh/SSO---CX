import { Component, inject, signal, OnInit, OnDestroy, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { TokenStorage } from '../../core/auth/token-storage.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { LoaderService } from '../../shared/services/loader.service';

@Component({
  selector: 'app-check-email',
  imports: [],
  templateUrl: './check-email.html',
  styleUrl: './check-email.scss',
})
export class CheckEmail implements OnInit, OnDestroy {
  private auth         = inject(AuthService);
  private tokenStorage = inject(TokenStorage);
  private router       = inject(Router);
  private toast        = inject(ToasterService);
  private loader       = inject(LoaderService);

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  loading   = signal(false);
  userEmail = signal('');
  userId    = signal<number | null>(null);
  username  = signal('');          
  errorMsg  = signal('');

  otp       = signal<string[]>(['', '', '', '', '', '']);

  timer     = signal(60);
  canResend = signal(false);
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit() {
    const user = this.tokenStorage.getMfaPendingUser();
    this.userEmail.set(user.email);
    this.userId.set(user.id);
    this.username.set(user.username);  // ✅ store username
    this.startTimer();
  }

  // ── OTP Input Handling ───────────────────────────────
  onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '');
    input.value = val ? val[val.length - 1] : '';

    const arr = [...this.otp()];
    arr[index] = input.value;
    this.otp.set(arr);

    if (input.value && index < 5) {
      this.otpInputs.toArray()[index + 1].nativeElement.focus();
    }

    if (arr.every(v => v !== '')) {
      this.submit();
    }
  }

  onKeydown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace') {
      const arr = [...this.otp()];
      if (!arr[index] && index > 0) {
        arr[index - 1] = '';
        this.otp.set(arr);
        this.otpInputs.toArray()[index - 1].nativeElement.focus();
      }
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) ?? '';
    const arr = [...this.otp()];
    pasted.split('').forEach((char, i) => { arr[i] = char; });
    this.otp.set(arr);

    const inputs = this.otpInputs.toArray();
    arr.forEach((val, i) => { if (inputs[i]) inputs[i].nativeElement.value = val; });
    const lastFilled = Math.min(pasted.length, 5);
    inputs[lastFilled].nativeElement.focus();

    if (arr.every(v => v !== '')) this.submit();
  }

  // ── Submit ───────────────────────────────────────────
  submit() {
    const otpValue = this.otp().join('');
    if (otpValue.length !== 6 || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');
    this.loader.show();

    this.auth.verifyMfa({
      user_id: this.userId()!,
      otp: otpValue
    }).subscribe({
      next: () => {
        this.toast.success('Login successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (e: any) => {
        this.errorMsg.set(e?.error?.message ?? 'Invalid OTP. Please try again.');
        this.toast.error(this.errorMsg());
        this.clearOtp();
        this.loading.set(false);
        this.loader.hide();
      },
      complete: () => {
        this.loading.set(false);
        this.loader.hide();
      }
    });
  }

  // ── Resend OTP ───────────────────────────────────────
  resend() {
    if (!this.canResend() || this.loading()) return;

    this.loader.show();

    this.auth.resendOtp(this.userId()!, this.username()).subscribe({   
      next: () => {
        this.toast.success('OTP resent to your email!');
        this.clearOtp();
        this.errorMsg.set('');
        this.canResend.set(false);
        this.startTimer();  // ✅ restart timer
      },
      error: (e: any) => {
        this.toast.error(e?.error?.message ?? 'Failed to resend OTP');
        this.loader.hide();
      },
      complete: () => this.loader.hide()
    });
  }

  // ── Back to Login ────────────────────────────────────
  backToLogin() {
    this.tokenStorage.clearMfaPendingUser();
    this.router.navigate(['/auth/login']);
  }

  // ── Helpers ──────────────────────────────────────────
  private clearOtp() {
    this.otp.set(['', '', '', '', '', '']);
    this.otpInputs?.toArray().forEach(i => i.nativeElement.value = '');
    this.otpInputs?.toArray()[0]?.nativeElement.focus();
  }

  private startTimer() {
    this.timer.set(60);
    this.canResend.set(false);
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.timer.update(t => t - 1);
      if (this.timer() <= 0) {
        clearInterval(this.timerInterval!);
        this.canResend.set(true);
      }
    }, 1000);
  }

  get formattedTimer(): string {
    const m = Math.floor(this.timer() / 60).toString().padStart(2, '0');
    const s = (this.timer() % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  ngOnDestroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
  }
}