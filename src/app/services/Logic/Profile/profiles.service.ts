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
      const formData = new FormData();
      formData.append('file', file);
      
      const url = `${this.apiUrl}/upload-validation-image/${this.userId}`;
      return this.http.post(url, formData);
    }

    // Admin KYC validation methods
    getAllPendingValidations() {
      const url = `${this.apiUrl}/admin/pending-validations`;
      return this.http.get(url);
    }

    getValidationDetails(userId: number) {
      const url = `${this.apiUrl}/admin/validation-details/${userId}`;
      return this.http.get(url);
    }

    validateUserAccount(userId: number, validated: boolean) {
      const url = `${this.apiUrl}/validate-account/${userId}?validated=${validated}`;
      return this.http.post(url, {});
    }

    getValidationImage(imageName: string) {
      const url = `${this.apiUrl}/admin/validation-image/${imageName}`;
      return this.http.get(url, { responseType: 'blob' });
    }


}



