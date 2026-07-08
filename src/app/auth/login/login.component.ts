import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loading = false;
  errorMessage = '';
  fieldErrors: Record<string, string[]> = {};

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
    password: ['', [Validators.required, Validators.maxLength(100)]]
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

    this.authService
      .login({
        email: value.email!.trim(),
        password: value.password!
      })
      .subscribe({
        next: () => {
          void this.router.navigate(['/products']);
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.fieldErrors = error.error?.errors ?? {};

          if (error.status === 401) {
            this.errorMessage = error.error?.detail ?? 'Invalid email or password.';
          } else if (error.status === 400) {
            this.errorMessage = error.error?.detail ?? error.error?.title ?? 'Validation failed.';
          } else {
            this.errorMessage = error.error?.title ?? 'Login failed. Please try again.';
          }
        },
        complete: () => {
          this.loading = false;
        }
      });
  }

  getFieldError(field: string): string | null {
    const apiErrors = this.getApiFieldErrors(field);
    if (apiErrors?.length) {
      return apiErrors.join(', ');
    }

    const control = this.form.get(field);
    if (control?.touched && control.errors) {
      if (control.errors['required']) return 'This field is required.';
      if (control.errors['email']) return 'Enter a valid email address.';
      if (control.errors['maxlength']) return 'Value is too long.';
    }

    return null;
  }

  private getApiFieldErrors(field: string): string[] | undefined {
    const pascalField = field.charAt(0).toUpperCase() + field.slice(1);
    return this.fieldErrors[field] ?? this.fieldErrors[pascalField];
  }
}
