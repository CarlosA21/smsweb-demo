import { Component, EventEmitter, Input, Output, HostListener, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../services/Security/Auth.service';
import { UserStateService } from '../services/user-state.service';
import { Subscription } from 'rxjs';
import { AccountValidationStatus } from '../interface/AccountValidationStatus.enum';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() isMobile = false;
  @Input() isClosed = false;
  @Output() toggle = new EventEmitter<boolean>();
  @Output() close = new EventEmitter<void>();

  public username: string | null = null;
  public validationStatus: AccountValidationStatus | null = null;
  public ValidationStatus = AccountValidationStatus; // Para usar en el template
  private userStateSubscription: Subscription = new Subscription();

  constructor(
    private authService: AuthService,
    private userStateService: UserStateService
  ) {}

  ngOnInit(): void {
    // Suscribirse al estado del usuario
    this.userStateSubscription = this.userStateService.userState$.subscribe(state => {
      this.username = state.username;
    });
    
    // Get account validation status
    this.checkAccountValidation();
  }

  ngOnDestroy(): void {
    // Limpiar suscripciones
    this.userStateSubscription.unsubscribe();
  }

  @HostListener('window:resize', [])
  onResize(): void {
    this.checkScreenSize();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    // Auto-close sidebar on mobile when clicking outside
    if (this.isMobile && !this.isClosed) {
      const target = event.target as HTMLElement;
      const sidebar = document.querySelector('.sidebar');
      
      if (sidebar && !sidebar.contains(target)) {
        this.close.emit();
      }
    }
  }

  checkScreenSize(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 768;

    // Auto-close sidebar when switching to mobile
    if (this.isMobile && !wasMobile && !this.isClosed) {
      this.close.emit();
    }
  }

  toggleSidebar(): void {
    this.toggle.emit(!this.isClosed);
  }

  closeSidebar(): void {
    this.close.emit();
  }

  logout(): void {
    this.authService.performLogout();
  }

  checkAccountValidation(): void {
    const validationStatusStr = localStorage.getItem('validationStatus');
    
    if (validationStatusStr && Object.values(AccountValidationStatus).includes(validationStatusStr as AccountValidationStatus)) {
      this.validationStatus = validationStatusStr as AccountValidationStatus;
    } else {
      // Retrocompatibilidad con accountValidated
      const accountValidatedStr = localStorage.getItem('accountValidated');
      if (accountValidatedStr === 'true') {
        this.validationStatus = AccountValidationStatus.APPROVED;
      } else {
        this.validationStatus = null;
      }
    }
  }

  isRestrictedRoute(route: string): boolean {
    const restrictedRoutes = ['/dashboard/contacts', '/dashboard/sms', '/dashboard/scheduled-messages'];
    return restrictedRoutes.includes(route);
  }

  isAccountApproved(): boolean {
    return this.validationStatus === AccountValidationStatus.APPROVED;
  }

  getValidationMessage(): string {
    switch (this.validationStatus) {
      case AccountValidationStatus.PENDING:
        return 'Verification pending review';
      case AccountValidationStatus.REJECTED:
        return 'Verification rejected - resubmit';
      default:
        return 'Upload ID to unlock features';
    }
  }

  getValidationButtonText(): string {
    switch (this.validationStatus) {
      case AccountValidationStatus.PENDING:
        return 'View Status';
      case AccountValidationStatus.REJECTED:
        return 'Resubmit Document';
      default:
        return 'Verify Now';
    }
  }
}
