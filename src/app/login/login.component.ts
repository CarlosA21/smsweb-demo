import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/Security/Auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserStateService } from '../services/user-state.service';
import { environment } from '../../environments/environment';

declare var google: any; // Declarar google para usar en TypeScript
declare var bootstrap: any; // Declarar bootstrap para usarlo en TypeScript

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup; // Reactive Form
  resetPasswordForm!: FormGroup; // Formulario para reset password
  verificationCode: string = ''; // Almacena el código ingresado
  secretKey: string | null = null; // Almacena el secretKey recibido
  private twoFAModal: any; // Referencia al modal de Bootstrap
  isLoadingReset = false; // Variable para controlar el spinner del reset password
  
  // New properties for modern UI
  showPassword: boolean = false;
  isLoading: boolean = false;
  isVerifying: boolean = false;
  isDemoMode: boolean = false;

  // Usar un solo Client ID consistente desde environment
  private readonly GOOGLE_CLIENT_ID = '790410421867-v8dtetqbt6tfk4eoip774ciojbmfoo5r.apps.googleusercontent.com'

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router, 
    private toastr: ToastrService,
    private modalService: NgbModal,
    private userStateService: UserStateService
  ) {}

  ngOnInit(): void {
    // Detectar si estamos en modo demo
    this.isDemoMode = (environment as any).demo || false;

    // Initialize reactive form
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });

    // Initialize reset password form
    this.resetPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.initGoogleSignIn();
    this.eraseLocalStorage(); // Clear local storage on component initialization

    // Inicializar el modal de Bootstrap
    const modalElement = document.getElementById('twoFAModal');
    if (modalElement) {
      this.twoFAModal = new bootstrap.Modal(modalElement);
    }
  }

  initGoogleSignIn() {
    // Esperar a que el DOM esté listo
    setTimeout(() => {
      if (typeof google !== 'undefined' && google.accounts) {
        try {
          // Inicializamos la nueva API de Google Identity Services
          google.accounts.id.initialize({
            client_id: environment.googleClientId,
            callback: (response: any) => this.handleCredentialResponse(response),
            auto_select: false,
            cancel_on_tap_outside: false,
            use_fedcm_for_prompt: false // Evitar FedCM para reducir problemas CORS
          });

          // Verificar que el elemento existe antes de renderizar
          const element = document.getElementById("google-signin-button");
          if (element) {
            // Renderizamos el botón de Google Sign-In
            google.accounts.id.renderButton(element, { 
              theme: "outline", 
              size: "large",
              type: "standard",
              text: "signin_with"
            });
            // Google Sign-In button rendered successfully
          } else {
            console.error('Element with id "google-signin-button" not found');
          }
        } catch (error) {
          console.error('Error initializing Google Sign-In:', error);
          // Fallback: intentar nuevamente sin configuraciones avanzadas
          this.initBasicGoogleSignIn();
        }
      } else {
        console.error('Google Identity Services not available');
        // Reintentar después de un tiempo
        setTimeout(() => this.initGoogleSignIn(), 1000);
      }
    }, 100);
  }

  // Método de fallback más básico
  private initBasicGoogleSignIn() {
    try {
      google.accounts.id.initialize({
        client_id: environment.googleClientId,
        callback: (response: any) => this.handleCredentialResponse(response)
      });

      const element = document.getElementById("google-signin-button");
      if (element) {
        google.accounts.id.renderButton(element, { 
          theme: "outline", 
          size: "large"
        });
        // Basic Google Sign-In initialized
      }
    } catch (error) {
      console.error('Basic Google Sign-In also failed:', error);
    }
  }

  private handleCredentialResponse(response: any): void {
  const idToken = response?.credential; // Google ID Token JWT
  if (!idToken) {
    this.toastr.error(
      'No credential received from Google. Please try again.',
      'Error ❌',
      { timeOut: 5000, progressBar: true }
    );
    return;
  }

  // Debug: log truncado
  console.debug(
    'Google credential raw (truncated):',
    idToken.slice(0, 60) + '...'
  );

  // Opcional: decode local para inspección
  try {
    const parts = idToken.split('.');
    if (parts.length >= 2) {
      const payload = JSON.parse(
        decodeURIComponent(
          atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
            .split('')
            .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        )
      );
      console.debug('Google credential payload:', {
        aud: payload.aud,
        iss: payload.iss,
        exp: payload.exp,
        email: payload.email,
        hd: payload.hd
      });
      if (payload.aud !== this.GOOGLE_CLIENT_ID) {
        console.warn(
          'Google credential aud does not match configured client id',
          payload.aud,
          this.GOOGLE_CLIENT_ID
        );
      }
    }
  } catch (err) {
    console.warn('Failed to decode Google credential locally:', err);
  }

  this.toastr.info('Processing Google account...', 'Please wait', {
    timeOut: 2000,
    progressBar: true
  });

  // Enviar el ID Token JWT al backend
  this.authService.googleLogin(idToken).subscribe({
    next: (loginResponse) => {
      this.toastr.success(
        'Welcome back! Successfully signed in with Google.',
        'Google Sign-In Success ✅',
        { timeOut: 3000, progressBar: true }
      );
      this.handleLoginSuccess(loginResponse);
    },
    error: (error) => {
      console.error('Google login failed', error);
      console.error('Backend error body:', error?.error);
      console.error('Backend status:', error?.status);

      let errorMessage = 'Failed to sign in with Google. Please try again.';
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.status === 401) {
        errorMessage = 'Google authentication failed. Please try again.';
      } else if (error.status === 404) {
        errorMessage = 'No account found with this Google account. Please register first.';
      }

      this.toastr.error(errorMessage, 'Google Sign-In Error ❌', {
        timeOut: 3000,
        progressBar: true
      });
    }
  });
}

  login(): void {
    if (this.loginForm.valid) {
        this.isLoading = true;
        const { email, password } = this.loginForm.value;

        this.toastr.info('Signing you in...', 'Please wait', {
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

        this.authService.login(email, password).subscribe({
            next: (response) => {
                this.isLoading = false;
                if (response.secretKey) {
                    this.secretKey = response.secretKey; // Guarda el secretKey temporalmente
                    this.twoFAModal.show(); // Muestra el modal para ingresar el código 2FA
                } else {
                    // Si no se requiere 2FA, guarda los datos y redirige
                    this.handleLoginSuccess(response);
                }
            },
            error: (err) => {
                this.isLoading = false;
                console.error('Login failed', err);
                if (err.status === 401) {
                    this.toastr.error('Invalid email or password.', 'Authentication Failed ❌', {
                        timeOut: 5000,
                        progressBar: true,
                        progressAnimation: 'decreasing',
                        positionClass: 'toast-top-right',
                        enableHtml: true,
                        toastClass: 'error-toast',
                        titleClass: 'error-toast-title',
                        messageClass: 'error-toast-message',
                    });
                } else {
                    this.toastr.error('An unexpected error occurred. Please try again.', 'Login Error ❌', {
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
        });
    } else {
        this.toastr.warning('Please fill in all required fields correctly.', 'Form Validation ⚠️', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'increasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'warning-toast',
          titleClass: 'warning-toast-title',
          messageClass: 'warning-toast-message',
        });
    }
}

  // Reemplaza el método loginWithGoogle() actual con este:
loginWithGoogle(): void {
  // Forzar click en el botón real de Google
  const googleButton = document.getElementById("google-signin-button");
  const googleButtonElement = googleButton?.querySelector('[role="button"]') as HTMLElement;
  if (googleButtonElement) {
    googleButtonElement.click();
  } else {
    this.toastr.warning(
      'Google Sign-In button not ready. Please try again.',
      'Warning ⚠️',
      { timeOut: 3000, progressBar: true }
    );
  }
}

  close2FAModal(): void {
    this.twoFAModal.hide();
    this.verificationCode = '';
  }

  verify2FACode(): void {
    const email = this.loginForm.get('email')?.value;
    if (email && this.verificationCode) {
        this.isVerifying = true;
        
        this.toastr.info('Verifying code...', 'Please wait', {
          timeOut: 2000,
          progressBar: true,
          progressAnimation: 'increasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'info-toast',
          titleClass: 'info-toast-title',
          messageClass: 'info-toast-message',
        });

        this.authService.verify2fa(email, Number(this.verificationCode)).subscribe({
            next: (verifyResponse) => {
                this.isVerifying = false;
                
                // Be more flexible with the response check
                const isVerificationSuccessful = verifyResponse === true || 
                                               verifyResponse === 'true' || 
                                               verifyResponse?.success === true ||
                                               verifyResponse?.verified === true ||
                                               (typeof verifyResponse === 'object' && verifyResponse?.token);
                
                if (isVerificationSuccessful) {
                    this.toastr.success('2FA verification successful!', 'Verified ✅', {
                      timeOut: 2000,
                      progressBar: true,
                      progressAnimation: 'increasing',
                      positionClass: 'toast-top-right',
                      closeButton: true,
                      enableHtml: true,
                      toastClass: 'modern-toast',
                      titleClass: 'modern-toast-title',
                      messageClass: 'modern-toast-message',
                    });
                    
                    this.close2FAModal();

                    // If the verify2fa response already contains a token, use it directly
                    if (verifyResponse?.token) {
                        this.handleLoginSuccess(verifyResponse);
                    } else {
                        // Otherwise, perform a second login
                        this.authService.login(email, this.loginForm.get('password')?.value).subscribe({
                            next: (response) => {
                                this.handleLoginSuccess(response);
                            },
                            error: (err) => {
                                console.error('Error al completar el login después del 2FA:', err);
                                this.toastr.error('Failed to complete sign-in after verification.', 'Error ❌', {
                                  timeOut: 5000,
                                  progressBar: true
                                });
                            }
                        });
                    }
                } else {
                    console.error('Código de verificación incorrecto o respuesta inesperada:', verifyResponse);
                    this.toastr.error('Invalid verification code. Please try again.', 'Verification Failed ❌', {
                      timeOut: 5000,
                      progressBar: true
                    });
                }
            },
            error: (err) => {
                this.isVerifying = false;
                console.error('Error al verificar el código 2FA:', err);
                this.toastr.error('Failed to verify code. Please try again.', 'Verification Error ❌', {
                  timeOut: 5000,
                  progressBar: true
                });
            }
        });
    } else {
        this.toastr.warning('Please enter a valid verification code.', 'Code Required', {
          timeOut: 3000,
          progressBar: true
        });
        console.error('Email o código de verificación no proporcionados');
    }
}

private handleLoginSuccess(response: any): void {
    if (!response || !response.token || !response.role) {
        console.error('Invalid response structure:', response);
        this.toastr.error('Error en la respuesta del servidor', 'Error ❌', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'error-toast',
          titleClass: 'error-toast-title',
          messageClass: 'error-toast-message',
        });
        return;
    }

    try {
        this.secureStoreUserData(response);
        this.handleRoleBasedNavigation(response.role);

        const welcomeMessage = `Welcome ${response.username || 'User'}!`;
        this.toastr.success(welcomeMessage, 'Login Successful ✅', {
            progressBar: true,
                      progressAnimation: 'increasing',
                      positionClass: 'toast-top-right',
                      closeButton: true,
                      enableHtml: true,
                      toastClass: 'modern-toast',
                      titleClass: 'modern-toast-title',
                      messageClass: 'modern-toast-message',
        });
        
    } catch (error) {
        console.error('Error processing login success:', error);
        this.toastr.error('Error al procesar el login', 'Error ❌', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'error-toast',
          titleClass: 'error-toast-title',
          messageClass: 'error-toast-message',
        });
        this.clearUserSession();
    }
}

private secureStoreUserData(response: any): void {
    const userData = {
        jwt: response.token?.trim(),
        userId: response.userId ? response.userId.toString() : null,
        username: response.username?.trim(),
        role: response.role ? response.role.trim().toUpperCase() : 'USER',
        accountValidated: response.accountValidated,
        validationStatus: response.validationStatus
    };

    if (!userData.jwt || !userData.userId) {
        throw new Error('Missing critical user data');
    }

    localStorage.setItem('jwt', userData.jwt);
    localStorage.setItem('userId', userData.userId);
    localStorage.setItem('username', userData.username || '');
    localStorage.setItem('userRole', userData.role);
    
    // Store account validation status if present
    if (typeof userData.accountValidated !== 'undefined' && userData.accountValidated !== null) {
        localStorage.setItem('accountValidated', userData.accountValidated.toString());
    }
    
    // Store validation status (PENDING, APPROVED, REJECTED)
    if (userData.validationStatus) {
        localStorage.setItem('validationStatus', userData.validationStatus);
    }
    
    this.userStateService.setUserState({
        userId: userData.userId,
        username: userData.username || '',
        userRole: userData.role
    });
}

private handleRoleBasedNavigation(role: string): void {
    
    
    const normalizedRole = role?.toUpperCase().trim();
    
    // Check for admin roles (more comprehensive)
    const isAdmin = normalizedRole === 'ADMIN' || 
                   normalizedRole === 'ROLE_ADMIN' || 
                   normalizedRole === 'ADMINISTRATOR' ||
                   normalizedRole.includes('ADMIN');
    
    const isUser = normalizedRole === 'USER' || 
                  normalizedRole === 'ROLE_USER' ||
                  normalizedRole === 'CUSTOMER' ||
                  !normalizedRole || // Default to user if no role
                  normalizedRole === '';
    
    // Add delay to ensure auth state is properly set
    setTimeout(() => {
        if (isAdmin) {
            this.router.navigate(['/adminDash']);
        } else if (isUser) {
            
            this.router.navigate(['/dashboard/maindash']);
        } else {
            this.toastr.warning(`Unrecognized user role: ${role}`, 'Warning ⚠️', {
              timeOut: 3000,
              progressBar: true,
              progressAnimation: 'increasing',
              positionClass: 'toast-top-right',
              closeButton: true,
              enableHtml: true,
              toastClass: 'warning-toast',
              titleClass: 'warning-toast-title',
              messageClass: 'warning-toast-message',
            });
            // Default to user dashboard for unknown roles
            this.router.navigate(['/dashboard/maindash']);
        }
    }, 1000); // Wait 1 second for auth state to settle
}

  private clearUserSession(): void {
    try {
      const userDataKeys = [
        'jwt',
        'userId', 
        'username',
        'userRole',
        'rememberMe',
        'lastLogin'
      ];

      userDataKeys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (error) {

        }
      });

      this.secretKey = null;
      this.verificationCode = '';

      
    } catch (error) {

      try {
        localStorage.clear();
        
      } catch (clearError) {
        
      }
    }
  }

  eraseLocalStorage() {
    this.clearUserSession();
  }

  openResetPasswordModal(content: any): void {
    this.resetPasswordForm.reset();
    this.modalService.open(content, { centered: true, backdrop: 'static' });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  loginWithMicrosoft(): void {
    this.toastr.info('Microsoft functionality coming soon', 'Information', {
      timeOut: 3000,
      progressBar: true
    });
  }

  sendResetRequest(): void {
    if (this.resetPasswordForm.valid) {
      this.isLoadingReset = true;
      const email = this.resetPasswordForm.get('email')?.value;
      
      this.authService.sendResetPasswordRequest(email).subscribe({
        next: (response) => {
          this.isLoadingReset = false;
          this.toastr.success('A recovery link has been sent to your email', 'Request Sent ✅', {
            timeOut: 5000,
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-top-right',
            enableHtml: true
          });
          this.modalService.dismissAll();
        },
        error: (err) => {
          this.isLoadingReset = false;
          this.toastr.error('Error sending request. Please check your email and try again.', 'Error ❌', {
            timeOut: 3000,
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
      });
    } else {
      this.toastr.warning('Please enter a valid email', 'Required Fields', {
        timeOut: 3000,
        progressBar: true,
        positionClass: 'toast-top-right'
      });
    }
  }
}
