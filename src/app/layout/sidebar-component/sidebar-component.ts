import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-sidebar-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar-component.html',
  styleUrl: './sidebar-component.scss'
})
export class SidebarComponent implements OnInit {
  private router = inject(Router);

  open = signal(true);
  settingsOpen = signal(false);

  ngOnInit() {
    // ✅ set initial state on load
    this.checkRoute(this.router.url);

    // ✅ update on every navigation
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => this.checkRoute(e.urlAfterRedirects));
  }

  private checkRoute(url: string) {
    this.settingsOpen.set(url.startsWith('/settings'));
  }

  toggle() { this.open.set(!this.open()); }
  toggleSettings() { this.settingsOpen.set(!this.settingsOpen()); }
}