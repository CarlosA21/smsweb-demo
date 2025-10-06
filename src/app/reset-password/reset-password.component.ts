import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/Security/Auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  resetForm!: FormGroup;
  token: string | null = null;
  isLoading = false;
  message = '';
  isError = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    // Verificar token en query params (viene desde el enlace del email)
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      
      if (!this.token) {
        // Si no hay token, redirigir al login con mensaje
        this.router.navigate(['/login'], {
          queryParams: { message: 'Token no válido o expirado' }
        });
        return;
      }
      
      // Inicializar formulario para cambiar contraseña
      this.initResetForm();
    });
  }

  private initResetForm(): void {
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(group: FormGroup) {
    const password = group.get('password');
    const confirmPassword = group.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.resetForm.valid && this.token) {
      this.isLoading = true;
      
      // Cambiar contraseña con token
      this.authService.resetPassword(this.token, this.resetForm.value.password).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.message = 'Contraseña cambiada exitosamente. Serás redirigido al login.';
          this.isError = false;
          
          // Redirigir después de 3 segundos
          setTimeout(() => {
            this.router.navigate(['/login'], {
              queryParams: { message: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión.' }
            });
          }, 3000);
        },
        error: (error) => {
          this.isLoading = false;
          this.message = 'Error al cambiar la contraseña. Verifica que el enlace sea válido y no haya expirado.';
          this.isError = true;
          console.error('Error:', error);
        }
      });
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
