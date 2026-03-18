import { Component, inject, signal } from '@angular/core';
import { Subject } from 'rxjs';

export interface ConfirmConfig {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss'
})
export class ConfirmDialog {
  visible = signal(false);
  config = signal<ConfirmConfig>({ message: '' });

  private result$ = new Subject<boolean>();

  open(config: ConfirmConfig): Subject<boolean> {
    this.config.set({
      title: config.title ?? 'Are you sure?',
      message: config.message,
      confirmText: config.confirmText ?? 'Confirm',
      cancelText: config.cancelText ?? 'Cancel',
      type: config.type ?? 'danger'
    });
    this.visible.set(true);
    this.result$ = new Subject<boolean>();
    return this.result$;
  }

  confirm() {
    this.visible.set(false);
    this.result$.next(true);
    this.result$.complete();
  }

  cancel() {
    this.visible.set(false);
    this.result$.next(false);
    this.result$.complete();
  }
}