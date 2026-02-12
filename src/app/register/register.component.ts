import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/Security/Auth.service';
import { RegisterRequest, LegalIdType } from '../interface/RegisterRequest.interface';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';

// Google Sign-In declaration
declare var google: any;

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  registerData: RegisterRequest = {
    username: '',
    email: '',
    password: '',
    legalIdType: undefined,
    legalIdNumber: '',
    billingAddress: {
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
    }
  };

  // Form state properties
  currentStep: number = 1;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  confirmPassword: string = '';
  idType: string = '';
  idNumber: string = '';
  phoneNumber: string = '';
  acceptTerms: boolean = false;
  isLoading: boolean = false;
  isRegistering: boolean = false;

  // Enum for template access
  legalIdTypeEnum = LegalIdType;
  legalIdTypes = Object.values(LegalIdType);

  constructor(
    private authService: AuthService, 
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // Initialize Google Sign-In on component load to avoid CORS issues
    this.initGoogleSignIn();
  }

  initGoogleSignIn() {
    // Initialize Google Identity Services like in login component
    if (typeof google !== 'undefined' && google.accounts) {
      google.accounts.id.initialize({
        client_id: environment.googleClientId,
        callback: (response: any) => this.handleCredentialResponse(response)
      });
    }
  }

  // Navigation methods
  nextStep(): void {
    if (this.isCurrentStepValid() && this.currentStep < 3) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  // Validation methods
  isCurrentStepValid(): boolean {
    switch (this.currentStep) {
      case 1:
        return this.registerData.username.length >= 3 && 
               this.isValidEmail(this.registerData.email) && 
               this.registerData.password.length >= 8;
      case 2:
        // Legal ID is optional, so we only validate if user started filling it
        const legalIdValid = !this.registerData.legalIdType || 
                            (!!this.registerData.legalIdType && !!this.registerData.legalIdNumber && this.registerData.legalIdNumber.length > 0);
        return !!legalIdValid;
      case 3:
        return this.registerData.billingAddress.addressLine1.length > 0 &&
               this.registerData.billingAddress.city.length > 0 &&
               this.registerData.billingAddress.state.length > 0 &&
               this.registerData.billingAddress.zipCode.length > 0 &&
               this.registerData.billingAddress.country.length > 0;
      default:
        return false;
    }
  }

  // Helper method to get formatted label for legal ID type
  getLegalIdTypeLabel(type: LegalIdType): string {
    const labels: { [key in LegalIdType]: string } = {
      [LegalIdType.DRIVER_LICENSE]: 'Driver License',
      [LegalIdType.PASSPORT]: 'Passport',
      [LegalIdType.NATIONAL_ID]: 'National ID',
      [LegalIdType.SSN]: 'Social Security Number (SSN)',
      [LegalIdType.TAX_ID]: 'Tax ID',
      [LegalIdType.VOTER_ID]: 'Voter ID',
      [LegalIdType.OTHER]: 'Other'
    };
    return labels[type];
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Password methods
  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  isStepValid(): boolean {
    return this.isCurrentStepValid();
  }

  getPasswordStrength(): string {
    const password = this.registerData.password;
    if (!password) return 'strength-none';
    
    let score = 0;
    
    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    
    // Character variety checks
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    if (score < 2) return 'strength-weak';
    if (score < 4) return 'strength-medium';
    if (score < 6) return 'strength-strong';
    return 'strength-very-strong';
  }

  getPasswordStrengthText(): string {
    const strength = this.getPasswordStrength();
    switch (strength) {
      case 'strength-weak': return 'Weak';
      case 'strength-medium': return 'Fair';
      case 'strength-strong': return 'Strong';
      case 'strength-very-strong': return 'Very Strong';
      default: return '';
    }
  }

  // Social registration methods
  registerWithGoogle(): void {
    this.isLoading = true;
    
    this.toastr.info('Connecting with Google...', 'Processing', {
      timeOut: 3000,
      progressBar: true,
      progressAnimation: 'increasing',
      positionClass: 'toast-top-right',
      closeButton: true,
      enableHtml: true,
      toastClass: 'info-toast',
      titleClass: 'info-toast-title',
      messageClass: 'info-toast-message',
    });

    // Simple method without prompt() to avoid CORS and FedCM issues
    if (typeof google !== 'undefined' && google.accounts) {
      try {
        // Reinitialize to ensure clean state
        google.accounts.id.initialize({
          client_id: environment.googleClientId,
          callback: (response: any) => this.handleCredentialResponse(response),
          auto_select: false
        });

        // Create temporary button and trigger it
        const tempDiv = document.createElement('div');
        tempDiv.id = 'temp-google-btn';
        tempDiv.style.position = 'absolute';
        tempDiv.style.top = '-1000px';
        document.body.appendChild(tempDiv);

        google.accounts.id.renderButton(tempDiv, {
          theme: "outline",
          size: "large"
        });

        // Trigger the button automatically
        setTimeout(() => {
          const btn = tempDiv.querySelector('[role="button"]') as HTMLElement;
          if (btn) {
            btn.click();
          } else {
            this.isLoading = false;
            this.toastr.warning('Google Sign-In button not available', 'Warning');
          }
          // Clean up
          if (tempDiv.parentNode) {
            tempDiv.parentNode.removeChild(tempDiv);
          }
        }, 100);

      } catch (error) {
        console.error('Google Sign-In initialization error:', error);
        this.isLoading = false;
        this.toastr.error('Failed to initialize Google Sign-In', 'Error ❌', {
          timeOut: 5000,
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'error-toast',
          titleClass: 'error-toast-title',
          messageClass: 'error-toast-message',
        });
      }
    } else {
      this.isLoading = false;
      this.toastr.error('Google Sign-In is not available. Please check your internet connection.', 'Error ❌', {
        timeOut: 5000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'error-toast',
        titleClass: 'error-toast-title',
        messageClass: 'error-toast-message',
      });
    }
  }

  // Handle Google credential response (renamed for consistency with login)
  private handleCredentialResponse(response: any): void {
    if (response.credential) {
      this.toastr.info('Processing Google account...', 'Please wait', {
        timeOut: 2000,
        progressBar: true
      });

      this.authService.googleLogin(response.credential).subscribe({
        next: (loginResponse) => {
          this.isLoading = false;
          
          this.toastr.success(
            'Account created successfully with Google. Welcome to SMSWeb!', 
            'Welcome! 🎉', {
              timeOut: 4000,
              progressBar: true
            }
          );
          
          // Wait a moment for auth state to be properly set before redirecting
          setTimeout(() => {
            // Redirect based on user role
            if (loginResponse.role === 'ROLE_ADMIN' || loginResponse.role === 'ADMIN' || loginResponse.role === 'admin') {
              this.router.navigate(['/adminDash']);
            } else {
              this.router.navigate(['/dashboard/maindash']);
            }
          }, 1000); // Wait 1 second for auth state to settle
        },
        error: (error) => {
          console.error('Google registration failed', error);
          this.isLoading = false;
          
          let errorMessage = 'Failed to create account with Google. Please try again.';
          
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.status === 409) {
            errorMessage = 'This Google account is already registered. Please sign in instead.';
          } else if (error.status === 400) {
            errorMessage = 'Google account data is invalid. Please try again.';
          } else if (error.status === 500) {
            errorMessage = 'Server error. Please try again later.';
          }
          
          this.toastr.error(errorMessage, 'Google Registration Error ❌', {
            timeOut: 7000,
            progressBar: true
          });
        }
      });
    } else {
      this.isLoading = false;
      this.toastr.error('No credential received from Google. Please try again.', 'Error', {
        timeOut: 5000,
        progressBar: true
      });
    }
  }

  registerWithMicrosoft(): void {
    this.toastr.info('Microsoft functionality coming soon', 'Information', {
      timeOut: 3000,
      progressBar: true
    });
  }

  // Main registration method
  register(): void {
    if (!this.acceptTerms) {
      this.toastr.warning('You must accept the terms and conditions', 'Warning ⚠️', {
        timeOut: 5000,
        progressBar: true,
        progressAnimation: 'increasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'warning-toast',
        titleClass: 'warning-toast-title',
        messageClass: 'warning-toast-message',
      });
      return;
    }

    this.isLoading = true;
    
    this.toastr.info('Creating your account...', 'Processing', {
      timeOut: 3000,
      progressBar: true,
      progressAnimation: 'increasing',
      positionClass: 'toast-top-right',
      closeButton: true,
      enableHtml: true,
      toastClass: 'info-toast',
      titleClass: 'info-toast-title',
      messageClass: 'info-toast-message',
    });

    this.authService.register(this.registerData).subscribe({
      next: (response) => {
        this.isLoading = false;
        
        this.toastr.success(
          'Your account has been created successfully. Welcome to SMSWeb!', 
          'Registration Successful ✅', {
            timeOut: 4000,
            progressBar: true
          }
        );
        
        // Wait a moment for auth state to be properly set before redirecting
        setTimeout(() => {
          // Redirect based on user role
          if (response.role === 'ROLE_ADMIN' || response.role === 'ADMIN' || response.role === 'admin') {
            this.router.navigate(['/adminDash']);
          } else {
            this.router.navigate(['/dashboard/maindash']);
          }
        }, 1000); // Wait 1 second for auth state to settle
      },
      error: (error) => {
        console.error('Registration failed', error);
        this.isLoading = false;
        
        let errorMessage = 'An error occurred during registration. Please try again.';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.status === 409) {
          errorMessage = 'This email is already registered. Use a different email or sign in.';
        } else if (error.status === 400) {
          errorMessage = 'The provided data is not valid. Please check the information.';
        }
        
        this.toastr.error(errorMessage, 'Registration Error ❌', {
          timeOut: 7000,
          progressBar: true
        });
      }
    });
  }
}
