import { Injectable, ApplicationRef, createComponent, EnvironmentInjector, inject } from '@angular/core';
import { ConfirmDialog, ConfirmConfig } from '../components/confirm-dialog/confirm-dialog';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private appRef = inject(ApplicationRef);
  private injector = inject(EnvironmentInjector);

  open(config: ConfirmConfig) {
    const ref = createComponent(ConfirmDialog, {
      environmentInjector: this.injector
    });

    // Attach to DOM
    document.body.appendChild(ref.location.nativeElement);
    this.appRef.attachView(ref.hostView);

    const result$ = ref.instance.open(config);

    // Cleanup after close
    result$.subscribe({
      complete: () => {
        this.appRef.detachView(ref.hostView);
        ref.destroy();
      }
    });

    return result$;
  }
}