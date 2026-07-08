import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProductService } from '../../services/product.service';
import { CreateProductRequest } from '../../models/product.model';
import { greaterThanZero } from '../../validators/product.validators';

@Component({
  selector: 'app-product-create',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-create.component.html',
  styleUrl: './product-create.component.scss'
})
export class ProductCreateComponent {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  loading = false;
  errorMessage = '';
  fieldErrors: Record<string, string[]> = {};

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(1000)]],
    price: [null as number | null, [Validators.required, greaterThanZero()]],
    stock: [null as number | null, [Validators.required, greaterThanZero()]],
    currency: ['USD', [Validators.maxLength(3)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.fieldErrors = {};

    const value = this.form.getRawValue();
    const request: CreateProductRequest = {
      name: value.name!.trim(),
      description: value.description ?? '',
      price: Number(value.price),
      stock: Number(value.stock),
      currency: value.currency?.trim().toUpperCase() || 'USD'
    };

    this.productService.createProduct(request).subscribe({
      next: (product) => {
        this.router.navigate(['/products', product.id]);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.title ?? 'Failed to create product.';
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
