import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {

  private apiUrl = 'http://localhost:8080/api/auth';
  private userId = localStorage.getItem('userId');

  constructor(private http: HttpClient) { }

    enable2fa(email: string) {
      const url = `${this.apiUrl}/enable-2fa?email=${encodeURIComponent(email)}`;
      return this.http.post(url, {}, { responseType: 'blob' }); // Configura la respuesta como blob
    }


}



