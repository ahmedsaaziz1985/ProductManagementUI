import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';

import { ProductService } from '../../services/product.service';
import { AlertService } from '../../services/alert.service';
import { Product } from '../../models/product.model';
@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly alertService = inject(AlertService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  product: Product | null = null;
  productId = '';
  loading = false;
  errorMessage = '';

  ngOnInit(): void {    this.productId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadProduct();
  }

  loadProduct(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getProductById(this.productId).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.title ?? 'Failed to load product.';
      }
    });
  }

  deleteProduct(): void {
    if (!this.product) {
      return;
    }

    const productName = this.product.name;

    void this.alertService.confirmDelete(productName).then((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.productService.deleteProduct(this.productId).subscribe({
        next: () => {
          void this.alertService.showDeleteSuccess(productName).then(() => {
            this.router.navigate(['/products']);
          });
        },
        error: (error) => {
          const message = error.error?.title ?? 'Failed to delete product.';
          this.errorMessage = message;
          void this.alertService.showError('Delete Failed', message);
        }
      });
    });
  }
}