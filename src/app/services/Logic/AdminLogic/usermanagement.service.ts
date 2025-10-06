import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserManagement } from 'src/app/interface/usermanagement.interface';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsermanagementService {

  private apiUrl = `${environment.apiUrl}/auth`;

  Users: UserManagement[] = [];

  constructor(private http: HttpClient) { }

  // Create a new user
  createUser(username: string, email: string, password: string, roles: string): Observable<any> {
    const url = `${this.apiUrl}/createuser`;
    
    // Crear el objeto JSON con los campos que espera el backend
    const userData = {
      username: username,
      email: email,
      Password: password,  // Nota: con P mayúscula como espera el backend
      roles: roles
    };
    
    // Headers para JSON
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    return this.http.post(url, userData, { headers });
  }

  // Edit user details
  editUser(userId: number, username?: string, email?: string, password?: string, driverLicense?: string, roles?: string): Observable<any> {
    const url = `${this.apiUrl}/edit/${userId}`;
    
    // Enviar parámetros como query parameters
    let params = new HttpParams();
    if (username) params = params.set('username', username);
    if (email) params = params.set('email', email);
    if (password) params = params.set('password', password);
    if (driverLicense) params = params.set('driverLicense', driverLicense);
    if (roles) params = params.set('roles', roles);
    
    return this.http.put(url, null, { params });
  }

    // List all users
  listUsers(): Observable<UserManagement[]> {
    const url = `${this.apiUrl}/list`;
    return this.http.get<UserManagement[]>(url);
  }

  // Delete user by ID
  deleteUser(userId: number): Observable<any> {
    const url = `${this.apiUrl}/delete/${userId}`;
    return this.http.delete(url);
  }

  getAllTransactions(): Observable<any> {
    const url = `${this.apiUrl}/transactions/all`;
    return this.http.get(url);
  }

}