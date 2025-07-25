import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserManagement } from 'src/app/interface/usermanagement.interface';

@Injectable({
  providedIn: 'root'
})
export class UsermanagementService {

  private apiUrl = 'http://localhost:8080/api/auth';

  Users: UserManagement[] = [];

  constructor(private http: HttpClient) { }

  // Create a new user
  createUser(email: string, password: string, roles: string): Observable<any> {
    const url = `${this.apiUrl}/createadmin`;
    const body = { email, password, roles };
    return this.http.post(url, body);
  }

  // Edit user details
  editUser(userId: number, email?: string, password?: string, driverLicense?: string, roles?: string): Observable<any> {
    const url = `${this.apiUrl}/edit/${userId}`;
    const body: any = { email, password, driverLicense, roles };
    return this.http.put(url, body);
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


}
