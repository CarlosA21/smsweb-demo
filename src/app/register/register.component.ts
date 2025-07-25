import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/Security/Auth.service';
import { RegisterRequest } from '../interface/RegisterRequest.interface'; // Import the interface




@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {

  registerData: RegisterRequest = {
    username: '',
    email: '',
    password: '',
    driverLicense: '',
    billingAddress: {
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
    }
};

  constructor(private authService: AuthService, private router: Router) {}



  register() {
    this.authService.register(this.registerData).subscribe({
      next: (response) => {
        console.log('Registration successful', response);
        // The service already redirects on success
      },
      error: (error) => {
        console.error('Registration failed', error);
        // Handle registration errors (e.g., display an error message)
      }
    });
  }
}
