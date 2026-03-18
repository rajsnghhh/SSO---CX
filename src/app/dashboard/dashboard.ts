import { Component, inject } from '@angular/core';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  private auth = inject(AuthService);
  user = this.auth.getUser();

  stats = [
    { label: 'Total Products',   value: '124',    change: '+12%', up: true,  icon: 'box'    },
    { label: 'Active Customers', value: '3,842',  change: '+8%',  up: true,  icon: 'users'  },
    { label: 'Total Orders',     value: '18,294', change: '+23%', up: true,  icon: 'orders' },
    { label: 'Revenue',          value: '₹4.2L',  change: '-3%',  up: false, icon: 'revenue'},
  ];

  recentActivity = [
    { action: 'New product added',       detail: 'WarehouseX Pro',      time: '2 min ago',   type: 'product'  },
    { action: 'Customer registered',     detail: 'Rajmani Singh',       time: '15 min ago',  type: 'customer' },
    { action: 'Order fulfilled',         detail: 'Order #18294',        time: '1 hour ago',  type: 'order'    },
    { action: 'Product updated',         detail: 'StockMaster v2',      time: '2 hours ago', type: 'product'  },
    { action: 'New customer onboarded',  detail: 'Tech Corp Ltd',       time: '3 hours ago', type: 'customer' },
    { action: 'Order fulfilled',         detail: 'Order #18289',        time: '5 hours ago', type: 'order'    },
  ];

  topProducts = [
    { name: 'WarehouseX Pro',  customers: 142, growth: 85 },
    { name: 'StockMaster',     customers: 98,  growth: 62 },
    { name: 'LogiTrack',       customers: 76,  growth: 48 },
    { name: 'ShipEase',        customers: 54,  growth: 34 },
    { name: 'OrderFlow',       customers: 31,  growth: 20 },
  ];

  get greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  get today(): string {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }
}