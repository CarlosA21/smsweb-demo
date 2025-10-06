import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PlanResponse } from 'src/app/interface/plans.interface';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class PlansClientService {
Plans: PlanResponse[] = [];

  private apiUrl = `${environment.apiUrl}/plans`;


  constructor(private http: HttpClient, private router: Router) { }

  getPlans(): Observable<PlanResponse[]> {
    return this.http.get<PlanResponse[]>(`${this.apiUrl}`).pipe(
      tap((response: PlanResponse[]) => {
        this.Plans = response;
      })
    );
  }
}
