import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AccountValidationStatus } from '../../interface/AccountValidationStatus.enum';

@Injectable({
  providedIn: 'root'
})
export class AccountValidationGuard implements CanActivate {
  // Rutas que requieren cuenta validada
  private readonly restrictedRoutes = [
    '/dashboard/contacts',
    '/dashboard/sms',
    '/dashboard/scheduled-messages'
  ];

  constructor(
    private router: Router,
    private toastr: ToastrService
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const currentUrl = state.url;
    
    // Verificar si la ruta requiere validación de cuenta
    if (!this.requiresValidation(currentUrl)) {
      return true;
    }

    // Obtener el estado de validación de la cuenta
    const validationStatus = this.getValidationStatus();
    
    // Solo permitir acceso si está APPROVED
    if (validationStatus !== AccountValidationStatus.APPROVED) {
      this.handleValidationStatus(validationStatus);
      this.router.navigate(['/dashboard/profile']);
      return false;
    }

    return true;
  }

  private requiresValidation(url: string): boolean {
    return this.restrictedRoutes.some(route => url.startsWith(route));
  }

  private getValidationStatus(): AccountValidationStatus | null {
    try {
      const validationStatusStr = localStorage.getItem('validationStatus');
      
      if (!validationStatusStr) {
        // Si no hay validationStatus, verificar accountValidated (retrocompatibilidad)
        const accountValidatedStr = localStorage.getItem('accountValidated');
        if (accountValidatedStr === 'true') {
          return AccountValidationStatus.APPROVED;
        }
        return null;
      }
      
      // Verificar si es un estado válido
      if (Object.values(AccountValidationStatus).includes(validationStatusStr as AccountValidationStatus)) {
        return validationStatusStr as AccountValidationStatus;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting validation status:', error);
      return null;
    }
  }

  private handleValidationStatus(status: AccountValidationStatus | null): void {
    let message = '';
    let title = 'Account Verification Required';

    switch (status) {
      case AccountValidationStatus.PENDING:
        title = 'Verification Pending';
        message = 'Your account verification is under review. You will be notified once approved.';
        this.toastr.info(message, title, {
          timeOut: 7000,
          progressBar: true,
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true
        });
        break;

      case AccountValidationStatus.REJECTED:
        title = 'Verification Rejected';
        message = 'Your account verification was rejected. Please upload a valid ID document in your profile.';
        this.toastr.error(message, title, {
          timeOut: 8000,
          progressBar: true,
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true
        });
        break;

      case null:
      default:
        message = 'Please verify your account by uploading an ID document in your profile to access this feature.';
        this.toastr.warning(message, title, {
          timeOut: 7000,
          progressBar: true,
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true
        });
        break;
    }
  }
}
