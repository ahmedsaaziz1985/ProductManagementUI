import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function greaterThanZero(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === '') {
      return null;
    }

    const value = Number(control.value);
    return !Number.isNaN(value) && value > 0 ? null : { greaterThanZero: true };
  };
}
