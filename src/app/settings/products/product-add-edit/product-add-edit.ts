import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToasterService } from '../../../shared/services/toaster.service';
import { LoaderService } from '../../../shared/services/loader.service';
import { ApiService } from '../../../core/api/api.service';
import { ENDPOINTS } from '../../../core/api/endpoints';

@Component({
  selector: 'app-product-add-edit',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-add-edit.html',
  styleUrl: './product-add-edit.scss',
})
export class ProductAddEdit implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private loader = inject(LoaderService);

  loading = signal(false);
  isEdit = signal(false);
  productId: number | null = null;

  form = this.fb.nonNullable.group({
    product_name: ['', Validators.required],
    description: ['', Validators.required],
    product_logo: ['', Validators.required],
    product_banner: ['', Validators.required],
    redirect_url: ['', [Validators.required, Validators.pattern('https?://.+')]],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.productId = Number(id);
      this.loadProduct();
    }
  }

  private loadProduct() {
    this.loader.show();
    this.api.get(ENDPOINTS.products.list).subscribe({
      next: (res: any) => {
        const list = res.data?.products;
        const product = list.find((p: any) => p.id === this.productId);
        if (product) {
          this.form.patchValue(product);
        } else {
          this.toast.error('Product not found');
          this.router.navigate(['/settings/products']);
        }
      },
      error: () => {
        this.toast.error('Failed to load product');
        this.loader.hide();
      },
      complete: () => this.loader.hide()
    });
  }

  submit() {
    if (this.form.invalid || this.loading()) return;

    this.loading.set(true);
    this.loader.show();
    const payload = this.form.getRawValue();

    const request$ = this.isEdit()
      ? this.api.put(ENDPOINTS.products.update(this.productId!), payload)
      : this.api.post(ENDPOINTS.products.create, payload);

    request$.subscribe({
      next: () => {
        this.toast.success(this.isEdit() ? 'Product updated!' : 'Product created!');
        this.router.navigate(['/settings/products']);
      },
      error: (e: any) => {
        this.toast.error(e?.error?.message ?? 'Something went wrong');
        this.loading.set(false);
        this.loader.hide();
      },
      complete: () => {
        this.loading.set(false);
        this.loader.hide();
      }
    });
  }
}