import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Loader } from './shared/components/loader/loader';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Loader],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('SFT Warehouse');
  private auth = inject(AuthService);


  ngOnInit() {
    const hasSession = localStorage.getItem('auth_expiry')
      || sessionStorage.getItem('auth_expiry');

    if (hasSession && !this.auth.isAuthenticated()) {
      this.auth.refresh().subscribe({
        error: () => this.auth.clearSession()
      });
    }
  }
  
}