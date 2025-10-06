import { Component, OnInit } from '@angular/core';
import { ProfilesService } from '../../services/Logic/Profile/profiles.service';
import { KycValidationItem, ValidationActionRequest } from '../../interface/KycValidation.interface';
import { AccountValidationStatus } from '../../interface/AccountValidationStatus.enum';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-kyc-validation',
  templateUrl: './kyc-validation.component.html',
  styleUrls: ['./kyc-validation.component.scss']
})
export class KycValidationComponent implements OnInit {
  pendingValidations: KycValidationItem[] = [];
  selectedValidation: KycValidationItem | null = null;
  isLoading: boolean = false;
  isProcessing: boolean = false;
  rejectionReason: string = '';
  imageModalOpen: boolean = false;
  currentImageUrl: string = '';
  
  // Filter and pagination
  statusFilter: string = 'ALL';
  searchTerm: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 10;
  
  // Stats
  totalCount: number = 0;
  pendingCount: number = 0;
  approvedCount: number = 0;
  rejectedCount: number = 0;

  // Enum for template access
  ValidationStatus = AccountValidationStatus;
  
  // Math for template access
  Math = Math;

  constructor(
    private profilesService: ProfilesService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadPendingValidations();
  }

  loadPendingValidations(): void {
    this.isLoading = true;
    this.profilesService.getAllPendingValidations().subscribe({
      next: (response: any) => {
        console.log('KYC Validations loaded:', response);
        console.log('Type of response:', typeof response);
        console.log('Is Array:', Array.isArray(response));
        
        if (Array.isArray(response)) {
          this.pendingValidations = response;
          console.log('Loaded validations (array):', this.pendingValidations);
          
          // Log first item structure if available
          if (this.pendingValidations.length > 0) {
            console.log('First validation item structure:', this.pendingValidations[0]);
            console.log('Properties:', Object.keys(this.pendingValidations[0]));
          }
          
          this.updateStats();
        } else if (response.validations) {
          this.pendingValidations = response.validations;
          console.log('Loaded validations (object):', this.pendingValidations);
          
          // Log first item structure if available
          if (this.pendingValidations.length > 0) {
            console.log('First validation item structure:', this.pendingValidations[0]);
            console.log('Properties:', Object.keys(this.pendingValidations[0]));
          }
          
          this.totalCount = response.totalCount || 0;
          this.pendingCount = response.pendingCount || 0;
          this.approvedCount = response.approvedCount || 0;
          this.rejectedCount = response.rejectedCount || 0;
        } else {
          console.error('Unexpected response format:', response);
          this.pendingValidations = [];
        }
        
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading KYC validations:', error);
        this.toastr.error('Failed to load KYC validations', 'Error');
        this.pendingValidations = [];
        this.isLoading = false;
      }
    });
  }

  updateStats(): void {
    this.totalCount = this.pendingValidations.length;
    this.pendingCount = this.pendingValidations.filter(v => 
      v.validationStatus === AccountValidationStatus.PENDING || v.validationStatus === 'PENDING'
    ).length;
    this.approvedCount = this.pendingValidations.filter(v => 
      v.validationStatus === AccountValidationStatus.APPROVED || v.validationStatus === 'APPROVED'
    ).length;
    this.rejectedCount = this.pendingValidations.filter(v => 
      v.validationStatus === AccountValidationStatus.REJECTED || v.validationStatus === 'REJECTED'
    ).length;
    
    console.log('Stats updated:', {
      total: this.totalCount,
      pending: this.pendingCount,
      approved: this.approvedCount,
      rejected: this.rejectedCount
    });
  }

  selectValidation(validation: KycValidationItem): void {
    this.selectedValidation = validation;
    this.rejectionReason = '';
  }

  approveValidation(userId: number | undefined): void {
    if (!userId) {
      this.toastr.error('Invalid user ID', 'Error');
      return;
    }
    
    if (!confirm('Are you sure you want to approve this validation?')) {
      return;
    }

    this.isProcessing = true;
    this.profilesService.validateUserAccount(userId).subscribe({
      next: (response: any) => {
        this.toastr.success('Validation approved successfully', 'Success');
        this.loadPendingValidations();
        this.selectedValidation = null;
        this.isProcessing = false;
      },
      error: (error: any) => {
        console.error('Error approving validation:', error);
        this.toastr.error('Failed to approve validation', 'Error');
        this.isProcessing = false;
      }
    });
  }

  rejectValidation(userId: number | undefined): void {
    if (!userId) {
      this.toastr.error('Invalid user ID', 'Error');
      return;
    }

    if (!this.selectedValidation) {
      this.toastr.error('No validation selected', 'Error');
      return;
    }

    // Get email from selected validation
    const email = this.selectedValidation.email || this.selectedValidation.userInfo?.email;
    if (!email) {
      this.toastr.error('User email not found', 'Error');
      return;
    }
    
    if (!confirm('Are you sure you want to reject this validation?')) {
      return;
    }

    this.isProcessing = true;
    this.profilesService.denyUserAccount(userId, email).subscribe({
      next: (response: any) => {
        this.toastr.success('Validation rejected successfully', 'Success');
        this.loadPendingValidations();
        this.selectedValidation = null;
        this.rejectionReason = '';
        this.isProcessing = false;
      },
      error: (error: any) => {
        console.error('Error rejecting validation:', error);
        this.toastr.error('Failed to reject validation', 'Error');
        this.isProcessing = false;
      }
    });
  }

  viewImage(imageName?: string): void {
    if (!this.selectedValidation) {
      this.toastr.error('No validation selected', 'Error');
      return;
    }

    // Get userId from the selected validation
    const userId = this.selectedValidation.userId || this.selectedValidation.userInfo?.id;
    if (!userId) {
      this.toastr.error('Invalid user ID', 'Error');
      return;
    }

    console.log('Loading validation image for userId:', userId);
    
    this.profilesService.getValidationImage(userId).subscribe({
      next: (blob: Blob) => {
        this.currentImageUrl = URL.createObjectURL(blob);
        this.imageModalOpen = true;
      },
      error: (error: any) => {
        console.error('Error loading image:', error);
        if (error.status === 404) {
          this.toastr.error('Validation image not found', 'Error');
        } else {
          this.toastr.error('Failed to load validation image', 'Error');
        }
      }
    });
  }

  closeImageModal(): void {
    this.imageModalOpen = false;
    if (this.currentImageUrl) {
      URL.revokeObjectURL(this.currentImageUrl);
      this.currentImageUrl = '';
    }
  }

  getStatusClass(status: string | undefined): string {
    if (!status) {
      return 'badge bg-secondary';
    }
    switch (status) {
      case AccountValidationStatus.PENDING:
      case 'PENDING':
        return 'badge bg-warning text-dark';
      case AccountValidationStatus.APPROVED:
      case 'APPROVED':
        return 'badge bg-success';
      case AccountValidationStatus.REJECTED:
      case 'REJECTED':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  getStatusIcon(status: string | undefined): string {
    if (!status) {
      return 'bi-question-circle';
    }
    switch (status) {
      case AccountValidationStatus.PENDING:
      case 'PENDING':
        return 'bi-clock';
      case AccountValidationStatus.APPROVED:
      case 'APPROVED':
        return 'bi-check-circle';
      case AccountValidationStatus.REJECTED:
      case 'REJECTED':
        return 'bi-x-circle';
      default:
        return 'bi-question-circle';
    }
  }

  getFilteredValidations(): KycValidationItem[] {
    let filtered = this.pendingValidations;

    // Apply status filter
    if (this.statusFilter !== 'ALL') {
      filtered = filtered.filter(v => 
        v.validationStatus === this.statusFilter || 
        v.validationStatus === AccountValidationStatus[this.statusFilter as keyof typeof AccountValidationStatus]
      );
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(v => {
        const username = v.username || v.userInfo?.username || '';
        const email = v.email || v.userInfo?.email || '';
        const userId = v.userId || v.userInfo?.id || 0;
        
        return username.toLowerCase().includes(searchLower) ||
               email.toLowerCase().includes(searchLower) ||
               userId.toString().includes(searchLower);
      });
    }

    return filtered;
  }

  getPaginatedValidations(): KycValidationItem[] {
    const filtered = this.getFilteredValidations();
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return filtered.slice(startIndex, startIndex + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.getFilteredValidations().length / this.itemsPerPage);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.getTotalPages()) {
      this.currentPage = page;
    }
  }

  refreshData(): void {
    this.loadPendingValidations();
  }
}