
import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

export interface MenuItem {
  label: string;
  route: string;
  exact?: boolean;
  icon?: string; // svg path string
}

export interface MenuGroup {
  label: string;
  icon: string;
  children: MenuItem[];
}

@Component({
  selector: 'app-sidebar-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar-component.html',
  styleUrl: './sidebar-component.scss'
})
export class SidebarComponent implements OnInit {
  private router = inject(Router);
  private auth = inject(AuthService);

  open = signal(true);
  settingsOpen = signal(false);
  user = this.auth.getUser();


  // ── Top level menu items ──────────────────────────
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      exact: true,
      icon: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z'
    },
    // {
    //   label: 'Reports',
    //   route: '/reports',
    //   exact: false,
    //   icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8'
    // },
    // {
    //   label: 'Customers',
    //   route: '/customers',
    //   exact: false,
    //   icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75'
    // },
  ];

  // ── Settings submenu items ────────────────────────
  // ✅ just add new item here when new settings page added
  settingsItems: MenuItem[] = [
    // { label: 'General', route: '/settings/general', exact: true },
    // { label: 'Products', route: '/settings/products', exact: false },
    { label: 'User-Management', route: '/settings/users', exact: false },
  ];

  getSettingsItems(): MenuItem[] {
    if (this.user?.is_superuser) {
      return this.settingsItems;
    }
    return [];
  }

  settingsIcon = 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z';

  ngOnInit() {
    this.checkRoute(this.router.url);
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