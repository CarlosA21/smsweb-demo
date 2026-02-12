import { Component } from '@angular/core';
import { ProfilesService } from '../services/Logic/Profile/profiles.service';
import { BillingAddress, UserResponse } from '../interface/Profile.interface';
import { AccountValidationStatus } from '../interface/AccountValidationStatus.enum';
import { BillingService } from '../services/Logic/Billing/billing.service';


@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {
  // Variables para almacenar la información de facturación
  userId = localStorage.getItem('userId') || '';
  billingAddress: BillingAddress[] = [];
  profileInfo!: UserResponse;  // 👈 será un solo objeto, no un array
  email = localStorage.getItem('username') || '';
  mfaMessage: string = '';
  mfaSuccess: boolean = false;
  qrCodeImage: string = ''; // Variable para almacenar la URL de la imagen QR
  isLoading: boolean = false; // Variable para controlar el estado de carga
  showModal: any;

  // Validation image upload properties
  selectedValidationFile: File | null = null;
  validationImagePreview: string | null = null;
  uploadMessage: string = '';
  uploadSuccess: boolean = false;
  isUploadingImage: boolean = false;

  // Enum for template access
  ValidationStatus = AccountValidationStatus;

  constructor(private profiles: ProfilesService, private billing: BillingService) { }

  ngOnInit() {
    this.loadBillingInfo();
    this.loadUserProfile();
  }

  loadBillingInfo() {
    this.billing.findBillingAddressByUser(Number(this.userId)).subscribe(
      (data: BillingAddress | null) => {
        this.billingAddress = data ? [data] : [];
      },
      (error: any) => {
        console.error('Error loading billing information:', error);
      }
    );
  }
  loadUserProfile() {
    this.profiles.loadUserProfile().subscribe(
      (data: any) => {
        this.profileInfo = data as UserResponse; // Asegúrate de que el tipo sea correcto
      },
      (error: any) => {
        console.error('Error loading user profile:', error);
      }
    );
  }

  enable2fa() {
    if (!this.email) {
      this.mfaMessage = 'Email is required to enable 2FA.';
      this.mfaSuccess = false;
      return;
    }

    this.isLoading = true; // Inicia la animación de carga

    this.profiles.enable2fa(this.email).subscribe({
      next: (data: Blob) => {
        const objectURL = URL.createObjectURL(data); // Convierte el blob en una URL
        this.qrCodeImage = objectURL; // Asigna la URL a la variable para mostrarla en el modal
        this.mfaMessage = 'Scan the QR code to enable 2FA.';
        this.mfaSuccess = true;
        this.openModal(); // Abre el modal para mostrar la imagen QR
      },
      error: (error: any) => {
        console.error(error);
        this.mfaMessage = 'Failed to enable 2FA. Please try again.';
        this.mfaSuccess = false;
      },
      complete: () => {
        this.isLoading = false; // Detiene la animación de carga
      }
    });
  }

  openModal() {
    const modal = document.getElementById('qrCodeModal');
    if (modal) {
      modal.style.display = 'block'; // Asegúrate de que el modal sea visible
      modal.classList.add('show'); // Agrega una clase para estilos adicionales si es necesario
    }
  }

  closeModal() {
    const modal = document.getElementById('qrCodeModal');
    if (modal) {
      modal.style.display = 'none'; // Oculta el modal
      modal.classList.remove('show'); // Elimina la clase de estilos adicionales
    }
  }

  // Handle file selection for validation image
  onValidationFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        this.uploadMessage = 'Please select a valid image file (JPEG, JPG, PNG, or GIF).';
        this.uploadSuccess = false;
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        this.uploadMessage = 'File size must not exceed 5MB.';
        this.uploadSuccess = false;
        return;
      }

      this.selectedValidationFile = file;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        this.validationImagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      // Clear any previous messages
      this.uploadMessage = '';
      this.uploadSuccess = false;
    }
  }

  // Upload validation image
  uploadValidationImage(): void {
    if (!this.selectedValidationFile) {
      this.uploadMessage = 'Please select a file first.';
      this.uploadSuccess = false;
      return;
    }

    console.log('Starting validation image upload...');
    console.log('File details:', {
      name: this.selectedValidationFile.name,
      size: this.selectedValidationFile.size,
      type: this.selectedValidationFile.type
    });

    this.isUploadingImage = true;
    this.uploadMessage = '';

    this.profiles.uploadValidationImage(this.selectedValidationFile).subscribe({
      next: (response: any) => {
        console.log('Upload successful:', response);
        this.uploadMessage = response.message || 'Validation image uploaded successfully!';
        this.uploadSuccess = true;
        this.isUploadingImage = false;

        // Update profile info with new data
        if (this.profileInfo) {
          this.profileInfo.validationImageName = response.imageName;
          this.profileInfo.accountValidated = response.accountValidated;
          this.profileInfo.validationStatus = response.validationStatus || AccountValidationStatus.PENDING;
        }

        // Update localStorage with new validation status
        if (typeof response.accountValidated !== 'undefined' && response.accountValidated !== null) {
          localStorage.setItem('accountValidated', response.accountValidated.toString());
        }
        if (response.validationStatus) {
          localStorage.setItem('validationStatus', response.validationStatus);
        }

        // Reload profile to get updated information
        this.loadUserProfile();

        // Clear the file selection and preview after successful upload
        setTimeout(() => {
          this.selectedValidationFile = null;
          this.validationImagePreview = null;
          this.uploadMessage = '';
        }, 3000);
      },
      error: (error: any) => {
        console.error('Error uploading validation image:', error);
        console.error('Full error object:', JSON.stringify(error, null, 2));
        
        let errorMessage = 'Failed to upload validation image. Please try again.';
        
        // Handle specific error cases
        if (error.status === 400) {
          console.error('400 Bad Request error details:', error.error);
          
          // Check if it's a server configuration error
          if (error.error?.error && error.error.error.includes('/app/uploads')) {
            errorMessage = 'Server configuration error: Upload directory not accessible. Please contact support.';
          } else if (error.error?.message && error.error.message.includes('/app/uploads')) {
            errorMessage = 'Server configuration error: Upload directory not accessible. Please contact support.';
          } else {
            errorMessage = error.error?.error || error.error?.message || 'Invalid file or request.';
          }
        } else if (error.status === 401) {
          errorMessage = 'Authentication required. Please log in again.';
        } else if (error.status === 413) {
          errorMessage = 'File is too large. Maximum size is 5MB.';
        } else if (error.status === 415) {
          errorMessage = 'Unsupported file type. Please use JPEG, JPG, PNG, or GIF.';
        } else if (error.status === 500) {
          errorMessage = 'Server error occurred. Please try again later or contact support.';
        } else if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        this.uploadMessage = errorMessage;
        this.uploadSuccess = false;
        this.isUploadingImage = false;
      }
    });
  }

  // Get validation status label
  getValidationStatusLabel(): string {
    // Check validationStatus first
    if (this.profileInfo?.validationStatus) {
      switch (this.profileInfo.validationStatus) {
        case AccountValidationStatus.PENDING:
        case 'PENDING':
          return 'Pending Review';
        case AccountValidationStatus.APPROVED:
        case 'APPROVED':
          return 'Verified';
        case AccountValidationStatus.REJECTED:
        case 'REJECTED':
          return 'Rejected';
        default:
          return 'Unknown';
      }
    }

    // Fallback to accountValidated
    if (this.profileInfo?.accountValidated) {
      if (typeof this.profileInfo.accountValidated === 'string') {
        switch (this.profileInfo.accountValidated) {
          case 'PENDING':
            return 'Pending Review';
          case 'APPROVED':
            return 'Verified';
          case 'REJECTED':
            return 'Rejected';
          default:
            return 'Unknown';
        }
      } else if (this.profileInfo.accountValidated === true) {
        return 'Verified';
      }
    }

    return 'Not Verified';
  }

  // Get validation status class
  getValidationStatusClass(): string {
    // Check validationStatus first
    if (this.profileInfo?.validationStatus) {
      switch (this.profileInfo.validationStatus) {
        case AccountValidationStatus.PENDING:
        case 'PENDING':
          return 'bg-warning';
        case AccountValidationStatus.APPROVED:
        case 'APPROVED':
          return 'bg-success';
        case AccountValidationStatus.REJECTED:
        case 'REJECTED':
          return 'bg-danger';
        default:
          return 'bg-secondary';
      }
    }

    // Fallback to accountValidated
    if (this.profileInfo?.accountValidated) {
      if (typeof this.profileInfo.accountValidated === 'string') {
        switch (this.profileInfo.accountValidated) {
          case 'PENDING':
            return 'bg-warning';
          case 'APPROVED':
            return 'bg-success';
          case 'REJECTED':
            return 'bg-danger';
          default:
            return 'bg-secondary';
        }
      } else if (this.profileInfo.accountValidated === true) {
        return 'bg-success';
      }
    }

    return 'bg-secondary';
  }

  // Get validation status icon
  getValidationStatusIcon(): string {
    // Check validationStatus first
    if (this.profileInfo?.validationStatus) {
      switch (this.profileInfo.validationStatus) {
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

    // Fallback to accountValidated
    if (this.profileInfo?.accountValidated) {
      if (typeof this.profileInfo.accountValidated === 'string') {
        switch (this.profileInfo.accountValidated) {
          case 'PENDING':
            return 'bi-clock';
          case 'APPROVED':
            return 'bi-check-circle';
          case 'REJECTED':
            return 'bi-x-circle';
          default:
            return 'bi-question-circle';
        }
      } else if (this.profileInfo.accountValidated === true) {
        return 'bi-check-circle';
      }
    }

    return 'bi-x-circle';
  }

  // Cancel file selection
  cancelValidationImage(): void {
    this.selectedValidationFile = null;
    this.validationImagePreview = null;
    this.uploadMessage = '';
    this.uploadSuccess = false;
  }

  // Check if user can upload validation images
  canUploadValidationImage(): boolean {
    // Get validation status from accountValidated or validationStatus
    let validationStatus = this.profileInfo?.validationStatus;
    
    // If no validationStatus, check accountValidated
    if (!validationStatus && this.profileInfo?.accountValidated) {
      if (typeof this.profileInfo.accountValidated === 'string') {
        validationStatus = this.profileInfo.accountValidated;
      } else if (this.profileInfo.accountValidated === true) {
        validationStatus = AccountValidationStatus.APPROVED;
      }
    }
    
    // Don't allow upload if already approved
    if (validationStatus === AccountValidationStatus.APPROVED || validationStatus === 'APPROVED') {
      return false;
    }
    
    // Don't allow upload if pending and already has an image uploaded
    if ((validationStatus === AccountValidationStatus.PENDING || validationStatus === 'PENDING') && 
        this.profileInfo?.validationImageName) {
      return false;
    }
    
    return true;
  }

  // Get upload disabled message
  getUploadDisabledMessage(): string {
    // Get validation status from accountValidated or validationStatus
    let validationStatus = this.profileInfo?.validationStatus;
    
    // If no validationStatus, check accountValidated
    if (!validationStatus && this.profileInfo?.accountValidated) {
      if (typeof this.profileInfo.accountValidated === 'string') {
        validationStatus = this.profileInfo.accountValidated;
      } else if (this.profileInfo.accountValidated === true) {
        validationStatus = AccountValidationStatus.APPROVED;
      }
    }
    
    if (validationStatus === AccountValidationStatus.APPROVED || validationStatus === 'APPROVED') {
      return 'Your account is already verified. No additional documents needed.';
    }
    
    if ((validationStatus === AccountValidationStatus.PENDING || validationStatus === 'PENDING') && 
        this.profileInfo?.validationImageName) {
      return 'Your document is being reviewed. Please wait for the verification result.';
    }
    
    return '';
  }
}

