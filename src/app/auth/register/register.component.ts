import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { confirmPasswordMatch, passwordStrength } from '../../validators/auth.validators';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loading = false;
  errorMessage = '';
  fieldErrors: Record<string, string[]> = {};

  form = this.fb.group(
    {
      email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
      password: [
        '',
        [Validators.required, Validators.maxLength(100), passwordStrength()]
      ],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: confirmPasswordMatch }
  );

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
      .register({
        email: value.email!.trim(),
        password: value.password!,
        confirmPassword: value.confirmPassword!
      })
      .subscribe({
        next: () => {
          void this.router.navigate(['/products']);
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.fieldErrors = error.error?.errors ?? {};

          if (error.status === 409) {
            this.errorMessage = error.error?.detail ?? 'Email is already registered.';
          } else if (error.status === 400) {
            this.errorMessage = error.error?.detail ?? error.error?.title ?? 'Validation failed.';
          } else {
            this.errorMessage = error.error?.title ?? 'Registration failed. Please try again.';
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

    if (
      field === 'confirmPassword' &&
      this.form.errors?.['passwordMismatch'] &&
      this.form.get('confirmPassword')?.touched
    ) {
      return 'Password and confirmation password do not match.';
    }

    const control = this.form.get(field);
    if (control?.touched && control.errors) {
      if (control.errors['required']) return 'This field is required.';
      if (control.errors['email']) return 'Enter a valid email address.';
      if (control.errors['maxlength']) return 'Value is too long.';
      if (control.errors['minLength']) return 'Password must be at least 6 characters.';
      if (control.errors['uppercase']) return 'Password must contain an uppercase letter.';
      if (control.errors['lowercase']) return 'Password must contain a lowercase letter.';
      if (control.errors['digit']) return 'Password must contain a digit.';
    }

    return null;
  }

  private getApiFieldErrors(field: string): string[] | undefined {
    const pascalField = field.charAt(0).toUpperCase() + field.slice(1);
    return this.fieldErrors[field] ?? this.fieldErrors[pascalField];
  }
}
