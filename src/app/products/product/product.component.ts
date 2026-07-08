import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { ProductService } from '../../services/product.service';
import { AlertService } from '../../services/alert.service';
import { PaginatedProducts, Product } from '../../models/product.model';

@Component({
  selector: 'app-product',
  imports: [RouterLink, DatePipe, DecimalPipe, FormsModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.scss'
})
export class ProductComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly alertService = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  products: Product[] = [];
  pagination: Omit<PaginatedProducts, 'items'> | null = null;
  pageNumber = 1;
  pageSize = 10;
  searchInput = '';
  searchTerm = '';
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((term) => {
        this.searchTerm = term.trim();
        this.pageNumber = 1;
        this.loadProducts();
      });

    this.loadProducts();
  }

  onSearchChange(value: string): void {
    this.searchInput = value;
    this.searchSubject.next(value);
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    const request$ = this.searchTerm
      ? this.productService.searchProducts(this.searchTerm, this.pageNumber, this.pageSize)
      : this.productService.getProducts(this.pageNumber, this.pageSize);

    request$.subscribe({
      next: (response) => {
        this.products = response.items;
        this.pagination = {
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalCount: response.totalCount,
          totalPages: response.totalPages,
          hasPreviousPage: response.hasPreviousPage,
          hasNextPage: response.hasNextPage
        };
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        if (error.status === 0) {
          this.errorMessage =
            'Cannot reach the API. Ensure the backend is running on https://localhost:7121 and restart ng serve to apply the dev proxy.';
        } else {
          this.errorMessage = error.error?.title ?? `Failed to load products (${error.status}).`;
        }
      }
    });
  }

  clearSearch(): void {
    this.searchInput = '';
    this.searchTerm = '';
    this.pageNumber = 1;
    this.loadProducts();
  }

  deleteProduct(product: Product): void {
    void this.alertService.confirmDelete(product.name).then((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          void this.alertService.showDeleteSuccess(product.name).then(() => {
            if (this.products.length === 1 && this.pageNumber > 1) {
              this.pageNumber--;
            }
            this.loadProducts();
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

  goToPreviousPage(): void {
    if (this.pagination?.hasPreviousPage) {
      this.pageNumber--;
      this.loadProducts();
    }
  }

  goToNextPage(): void {
    if (this.pagination?.hasNextPage) {
      this.pageNumber++;
      this.loadProducts();
    }
  }
}
