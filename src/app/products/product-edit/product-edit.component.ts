import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ProductService } from '../../services/product.service';
import { UpdateProductRequest } from '../../models/product.model';
import { greaterThanZero } from '../../validators/product.validators';

@Component({
  selector: 'app-product-edit',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-edit.component.html',
  styleUrl: './product-edit.component.scss'
})
export class ProductEditComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  productId = '';
  loading = false;
  loadingProduct = false;
  errorMessage = '';
  fieldErrors: Record<string, string[]> = {};

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(1000)]],
    price: [null as number | null, [Validators.required, greaterThanZero()]],
    stock: [null as number | null, [Validators.required, greaterThanZero()]],
    currency: ['USD', [Validators.maxLength(3)]]
  });

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadProduct();
  }

  loadProduct(): void {
    this.loadingProduct = true;
    this.errorMessage = '';

    this.productService.getProductById(this.productId).subscribe({
      next: (product) => {
        this.form.patchValue({
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          currency: product.currency
        });
        this.loadingProduct = false;
      },
      error: (error) => {
        this.loadingProduct = false;
        this.errorMessage = error.error?.title ?? 'Failed to load product.';
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.fieldErrors = {};

    const value = this.form.getRawValue();
    const request: UpdateProductRequest = {
      name: value.name!.trim(),
      description: value.description ?? '',
      price: Number(value.price),
      stock: Number(value.stock),
      currency: value.currency?.trim().toUpperCase() || 'USD'
    };

    this.productService.updateProduct(this.productId, request).subscribe({
      next: () => {
        this.router.navigate(['/products', this.productId]);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.title ?? 'Failed to update product.';
        this.fieldErrors = error.error?.errors ?? {};
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  getFieldError(field: string): string | null {
    const apiErrors = this.fieldErrors[field];
    if (apiErrors?.length) {
      return apiErrors.join(', ');
    }

    const control = this.form.get(field);
    if (control?.touched && control.errors) {
      if (control.errors['required']) return 'This field is required.';
      if (control.errors['maxlength']) return 'Value is too long.';
      if (control.errors['greaterThanZero']) return 'Value must be greater than 0.';
    }

    return null;
  }
}
