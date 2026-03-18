import { Component, inject, Output, EventEmitter, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../shared/services/confirm.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { UpperCasePipe } from '@angular/common';

@Component({
  selector: 'app-header-component',
  imports: [UpperCasePipe],
  templateUrl: './header-component.html',
  styleUrl: './header-component.scss'
})
export class HeaderComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private confirm = inject(ConfirmService);
  private toast = inject(ToasterService);

  user = this.auth.getUser();
  dropdownOpen = signal(false);

  @Output() toggleSidebar = new EventEmitter<void>();

  toggleDropdown() {
    this.dropdownOpen.set(!this.dropdownOpen());
  }

  closeDropdown() {
    this.dropdownOpen.set(false);
  }

  goToChangePassword() {
    this.closeDropdown();
    this.router.navigate(['/change-password']);
  }

  logout() {
    this.closeDropdown();
    // this.confirm.open({
    //   title: 'Logout',
    //   message: 'Are you sure you want to logout?',
    //   confirmText: 'Yes, Logout',
    //   cancelText: 'Cancel',
    //   type: 'danger'
    // }).subscribe(confirmed => {
    //   if (confirmed) {
    this.auth.logout();
    this.toast.success('Logged out successfully!');
    //   }
    // });
  }
}