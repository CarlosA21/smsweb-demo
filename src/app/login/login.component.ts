import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/Security/Auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

declare var google: any; // Declarar google para usar en TypeScript
declare var bootstrap: any; // Declarar bootstrap para usarlo en TypeScript

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup; // Reactive Form
  verificationCode: string = ''; // Almacena el código ingresado
  secretKey: string | null = null; // Almacena el secretKey recibido
  private twoFAModal: any; // Referencia al modal de Bootstrap

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router, 
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // Initialize reactive form
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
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
    // Inicializamos la nueva API de Google Identity Services
    google.accounts.id.initialize({
      client_id: '344365743547-965vrlju1l75ot5agnbv6g22l3c71isa.apps.googleusercontent.com',  // Tu client_id de Google
      callback: (response: any) => this.handleCredentialResponse(response)  // Callback para manejar la respuesta
    });

    // Renderizamos el botón de Google Sign-In
    google.accounts.id.renderButton(
      document.getElementById("google-signin-button"), // Aquí se renderiza el botón
      { theme: "outline", size: "large" }  // Opciones para el botón
    );
  }

  handleCredentialResponse(response: any) {
    // Obtén el ID token desde la respuesta
    const idToken = response.credential;

    // Llama a tu servicio para enviar el ID Token al backend
    this.authService.googleLogin(idToken).subscribe(response => {
      console.log('Logged in with Google:', response);
    });
  }

login(): void {
    if (this.loginForm.valid) {
        const { email, password } = this.loginForm.value;

        this.authService.login(email, password).subscribe({
            next: (response) => {
                if (response.secretKey) {
                    this.secretKey = response.secretKey; // Guarda el secretKey temporalmente
                    this.twoFAModal.show(); // Muestra el modal para ingresar el código 2FA
                } else {
                    // Si no se requiere 2FA, guarda los datos y redirige
                    this.handleLoginSuccess(response);
                }
            },
            error: (err) => {
                console.error('Login failed', err);
                if (err.status === 401) {
                    // Notifica al usuario que el email o la contraseña son inválidos
                    this.toastr.error('Invalid email or password.', 'Error ❌', {
                        timeOut: 3000,
                        progressBar: true,
                        progressAnimation: 'decreasing',
                        positionClass: 'toast-top-right', // Posición en la parte superior derecha
                        enableHtml: true,
                        toastClass: 'error-toast',
                        titleClass: 'error-toast-title',
                        messageClass: 'error-toast-message',
                    });
                } else {
                    // Notifica un error genérico
                    this.toastr.error('An unexpected error occurred.', 'Error ❌', {
                        timeOut: 3000,
                        progressBar: true,
                        progressAnimation: 'decreasing',
                        positionClass: 'toast-top-right', // Posición en la parte superior derecha
                        closeButton: true,
                        enableHtml: true,
                        toastClass: 'error-toast',
                        titleClass: 'error-toast-title',
                        messageClass: 'error-toast-message',
                    });
                }
            }
        });
    }
}

close2FAModal(): void {
    this.twoFAModal.hide(); // Oculta el modal
    this.verificationCode = ''; // Limpia el código ingresado
}

verify2FACode(): void {
    const email = this.loginForm.get('email')?.value; // Obtén el email del formulario
    if (email && this.verificationCode) {
        this.authService.verify2fa(email, Number(this.verificationCode)).subscribe({
            next: (verifyResponse) => {
                console.log('Respuesta del servidor:', verifyResponse); // Depuración
                if (verifyResponse === true) { // Verifica si el código es válido
                    this.close2FAModal();

                    // Recupera los datos necesarios del backend
                    this.authService.login(email, this.loginForm.get('password')?.value).subscribe({
                        next: (response) => {
                            this.handleLoginSuccess(response); // Completa el flujo de autenticación
                        },
                        error: (err) => {
                            console.error('Error al completar el login después del 2FA:', err);
                        }
                    });
                } else {
                    console.error('Código de verificación incorrecto o respuesta inesperada:', verifyResponse);
                }
            },
            error: (err) => {
                console.error('Error al verificar el código 2FA:', err);
            }
        });
    } else {
        console.error('Email o código de verificación no proporcionados');
    }
}

private handleLoginSuccess(response: any): void {
    if (response.role === 'ADMIN') {
        console.log('User is an admin');
        this.router.navigate(['/adminDash']); // Redirige a la página de administrador
    } else if (response.role === 'USER') {
        console.log('Login successful, token:', response.token);
        this.router.navigate(['/maindash']); // Redirige a la página principal
    } else {
        console.log('User role not recognized');
        this.router.navigate(['/']); // Redirige a la página por defecto
    }

    localStorage.setItem('jwt', response.token);
    localStorage.setItem('userId', response.userId.toString()); // Guarda el ID del usuario
    localStorage.setItem('username', response.username); // Guarda el nombre de usuario
}

  eraseLocalStorage() {
    localStorage.removeItem('jwt');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  }
}
