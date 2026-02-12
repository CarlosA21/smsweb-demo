import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {

  
  private apiUrl = `${environment.apiUrl}/auth`;
  private userId = localStorage.getItem('userId');

  constructor(private http: HttpClient) { }

    enable2fa(email: string) {
      const url = `${this.apiUrl}/enable-2fa?email=${encodeURIComponent(email)}`;
      return this.http.post(url, {}, { responseType: 'blob' }); // Configura la respuesta como blob
    }

    loadUserProfile() {
      const url = `${this.apiUrl}/getuserinfo/${this.userId}`;
      return this.http.get(url);
    }

    // Upload validation image for user verification
    uploadValidationImage(file: File) {
      console.log('ProfilesService: uploadValidationImage called');
      console.log('File details:', {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
      });
      console.log('User ID:', this.userId);
      
      const formData = new FormData();
      formData.append('file', file);
      
      const url = `${this.apiUrl}/upload-validation-image/${this.userId}`;
      console.log('Upload URL:', url);
      
      return this.http.post(url, formData);
    }

    // Admin KYC validation methods
    getAllPendingValidations() {
      const url = `${this.apiUrl}/pending-validations`;
      return this.http.get(url);
    }

    getValidationDetails(userId: number) {
      const url = `${this.apiUrl}/admin/validation-details/${userId}`;
      return this.http.get(url);
    }

    validateUserAccount(userId: number) {
      const url = `${this.apiUrl}/validate-account/${userId}`;
      return this.http.post(url, {});
    }

    denyUserAccount(userId: number, email: string) {
      const url = `${this.apiUrl}/deny-account/${userId}`;
      return this.http.post(url, {});
    }

    getValidationImage(userId: number) {
      const url = `${this.apiUrl}/validation-image/${userId}`;
      return this.http.get(url, { responseType: 'blob' });
    }

}