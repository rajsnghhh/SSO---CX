import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';

interface Product {
  id: number;
  name: string;
  description: string;
  color: string;
  subscribed: boolean;
  redirect_url?: string;
}

@Component({
  selector: 'app-customer-subscribed-products',
  imports: [],
  templateUrl: './customer-subscribed-products.html',
  styleUrl: './customer-subscribed-products.scss',
})
export class CustomerSubscribedProducts {
  private auth = inject(AuthService);
  user = this.auth.getUser();

  products: Product[] = [
    { id: 1, name: 'SFT Evolve', description: 'Smart HR and payroll platform', color: '#215BB3', subscribed: true },
    { id: 2, name: 'SFT Construct', description: 'Integrated construction management suite', color: '#b45309', subscribed: true },
    { id: 3, name: 'SFT Dox', description: 'Secure digital workspace for documents', color: '#312e81', subscribed: true },
    { id: 4, name: 'SFT Bites', description: 'All-in-one canteen and food ordering solution', color: '#14532d', subscribed: true },
    { id: 5, name: 'SFT TravelDesk', description: 'Centralized corporate travel management tool', color: '#10106d', subscribed: false },
    { id: 6, name: 'SFT Assetracko', description: 'End-to-end asset management system', color: '#991b1b', subscribed: false },
    { id: 7, name: 'SFT CRM', description: 'Unified platform to manage leads, customers, sales', color: '#155e75', subscribed: false },
    { id: 8, name: 'SFT VMS', description: 'Smart visitor registration and access-control system', color: '#5b21b6', subscribed: false },
    { id: 9, name: 'SFT Roll Call', description: 'EdTech ERP for schools & colleges', color: '#1e3a5f', subscribed: false },
  ];

  subscribedProducts() {
    return this.products.filter(p => p.subscribed);
  }

  otherProducts() {
    return this.products.filter(p => !p.subscribed);
  }

  getInitials(name: string): string {
    return name.split(' ').slice(0, 2).map(w => w[0]).join('');
  }

  navigate(product: Product) {
    if (!product.subscribed || !product.redirect_url) return;
    window.open(product.redirect_url, '_blank');
  }
}