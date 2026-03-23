import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  loading = signal(false);

  // show() { this.loading.set(true); }
  // hide() { this.loading.set(false); }
  show() {
    Promise.resolve().then(() => this.loading.set(true));  // ✅
  }

  hide() {
    Promise.resolve().then(() => this.loading.set(false)); // ✅
  }
  // private hideTimer: ReturnType<typeof setTimeout> | null = null;
  // private readonly MIN_DISPLAY_MS = 1000; // ✅ minimum visible time

  // show() {
  //   if (this.hideTimer) {
  //     clearTimeout(this.hideTimer);
  //     this.hideTimer = null;
  //   }
  //   this.loading.set(true);
  // }

  // hide() {
  //   // ✅ delay hide so loader is visible for at least 800ms
  //   this.hideTimer = setTimeout(() => {
  //     this.loading.set(false);
  //     this.hideTimer = null;
  //   }, this.MIN_DISPLAY_MS);
  // }
}

