import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class AlertService {
  confirmDelete(productName: string): Promise<boolean> {
    return Swal.fire({
      title: 'Delete this product?',
      html: `
        <p>You are about to permanently delete:</p>
        <p><strong>${this.escapeHtml(productName)}</strong></p>
        <p class="swal-warning-text">This action cannot be undone.</p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      reverseButtons: true,
      focusCancel: true,
      customClass: {
        htmlContainer: 'swal-delete-container'
      }
    }).then((result) => result.isConfirmed);
  }

  showDeleteSuccess(productName: string): Promise<void> {
    return Swal.fire({
      title: 'Deleted!',
      text: `"${productName}" has been removed successfully.`,
      icon: 'success',
      confirmButtonColor: '#2563eb',
      timer: 2000,
      timerProgressBar: true
    }).then(() => undefined);
  }

  showError(title: string, message: string): Promise<void> {
    return Swal.fire({
      title,
      text: message,
      icon: 'error',
      confirmButtonColor: '#2563eb'
    }).then(() => undefined);
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
