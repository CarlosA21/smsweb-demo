import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { BillingAddress } from 'src/app/interface/Profile.interface';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BillingService {

  private apiUrl = `${environment.apiUrl}/billing`;
  
  private userId = localStorage.getItem('userId');


  constructor(private http: HttpClient, private router: Router) { }

   saveBillingAddress(address: BillingAddress, userId: number): Observable<any> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.post(`${this.apiUrl}`, address, { params });
  }

  updateBillingAddress(address: BillingAddress, userId: number): Observable<any> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.put(`${this.apiUrl}/update`, address, { params });
  }

  findBillingAddress(id: number): Observable<BillingAddress | null> {
    const params = new HttpParams().set('id', id.toString());
    return this.http.get<BillingAddress | null>(`${this.apiUrl}/find-billing`, { params });
  }

  findBillingAddressByUser(userId: number): Observable<BillingAddress | null> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<BillingAddress | null>(`${this.apiUrl}/find-billing-by-user`, { params });
  }


}
