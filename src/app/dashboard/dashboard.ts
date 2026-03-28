import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../core/auth/auth.service';
import { ApiService } from '../core/api/api.service';
import { ENDPOINTS } from '../core/api/endpoints';
import { Modal } from '../shared/components/modal/modal';
import { ToasterService } from '../shared/services/toaster.service';
import { OauthService, ProductLaunchParams } from '../core/auth/oauth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard',
  imports: [Modal],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToasterService);
  private cdr = inject(ChangeDetectorRef);
  private oauth = inject(OauthService);


  user = this.auth.getUser();
  client = this.auth.getCompany();
  productLists: Array<any> = [];
  // ✅ modal state
  modalVisible = false;
  modalLoading = false;
  selectedProduct: any = null;

  stats = [
    { label: 'Total Products', value: '0', change: '+0%', up: true, icon: 'box' },
    { label: 'Active Users', value: '0', change: '+0%', up: true, icon: 'users' },
    { label: 'Total Orders', value: '0', change: '+0%', up: true, icon: 'orders' },
    { label: 'Revenue', value: '₹0', change: '+0%', up: true, icon: 'revenue' },
  ];

  recentActivity = [
    { action: 'New product added', detail: 'WarehouseX Pro', time: '2 min ago', type: 'product' },
    { action: 'Customer registered', detail: 'Rajmani Singh', time: '15 min ago', type: 'customer' },
    { action: 'Order fulfilled', detail: 'Order #18294', time: '1 hour ago', type: 'order' },
    { action: 'Product updated', detail: 'StockMaster v2', time: '2 hours ago', type: 'product' },
    { action: 'New customer onboarded', detail: 'Tech Corp Ltd', time: '3 hours ago', type: 'customer' },
    { action: 'Order fulfilled', detail: 'Order #18289', time: '5 hours ago', type: 'order' },
  ];

  topProducts = [
    { name: 'WarehouseX Pro', customers: 142, growth: 85 },
    { name: 'StockMaster', customers: 98, growth: 62 },
    { name: 'LogiTrack', customers: 76, growth: 48 },
    { name: 'ShipEase', customers: 54, growth: 34 },
    { name: 'OrderFlow', customers: 31, growth: 20 },
  ];

  ngOnInit() {
    Promise.resolve().then(() => this.loadClientProducts());
  }

  /*  // this.stats = [
          //   {
          //     label: 'Total Products',
          //     value: String(products.length),
          //     change: '+0%',
          //     up: true,
          //     icon: 'box'
          //   },
          //   {
          //     label: 'Active Users',
          //     value: '0',
          //     change: '+0%',
          //     up: true,
          //     icon: 'users'
          //   },
          //   {
          //     label: 'Total Orders',
          //     value: '0',
          //     change: '+0%',
          //     up: true,
          //     icon: 'orders'
          //   },
          //   {
          //     label: 'Revenue',
          //     value: '₹0',
          //     change: '+0%',
          //     up: true,
          //     icon: 'revenue'
          //   },
          // ];

          // // ✅ update top products from API
          // this.topProducts = products.slice(0, 5).map((p: any, i: number) => ({
          //   name: p.product_name,
          //   customers: p.modules_count ?? 0,
          //   growth: Math.max(10, 85 - (i * 15)), // ✅ relative growth bar
          // }));
 */
  loadClientProducts() {
    const clientId = this.user?.id ?? 0;

    const endpoint = this.user?.is_superuser
      ? ENDPOINTS.clientProducts.getByClient(clientId)
      : ENDPOINTS.userProducts.getByUser(clientId);

    this.api.get(endpoint).subscribe({
      next: (res: any) => {
        this.productLists = res.data?.products ?? [];
        if (!this.user?.is_superuser) {
          this.productLists = this.productLists.filter((res: any) => res.has_access)
        }
        this.cdr.detectChanges();
      },
      error: () => console.error('Failed to load products')
    });
  }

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

  // ✅ open modal and fetch product details
  openProductDetails(product: any) {
    this.modalVisible = true;
    this.modalLoading = true;
    this.selectedProduct = null;

    const clientId = this.client?.tenant_id ?? 0;
    const productId = product.id;

    this.api.get(ENDPOINTS.clientProducts.getDetails, {
      client_id: clientId,
      product_id: productId
    }).subscribe({
      next: (res: any) => {

        this.selectedProduct = res.data ?? res;
        this.modalLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toast.error('Failed to load product details');
        this.modalLoading = false;
        this.modalVisible = false;
      }
    });
  }

  closeModal() {
    this.modalVisible = false;
    this.selectedProduct = null;
  }

  navigateToProduct(product: any) {
    if (!this.selectedProduct || !product) {
      this.toast.error('Product information not available');
      return;
    }

    const launchParams: ProductLaunchParams = {
      client_id: this.client?.tenant_id,
      product_id: product.id,
      redirect_url: product.redirect_url
    };

    this.oauth.launchProduct(launchParams).subscribe({
      next: () => {
        // Optional: Close modal after launching
        // this.modalVisible = false;
      },
      error: (err: any) => {
        console.error('Launch failed', err);
        this.toast.error('Failed to launch product. Please try again.');
      }
    });

  }
}