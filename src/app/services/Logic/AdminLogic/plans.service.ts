import { Injectable } from '@angular/core';
import { PlanResponse } from 'src/app/interface/plans.interface';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PlansService {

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
  getPlanById(planId: number): Observable<PlanResponse> {
    return this.http.get<PlanResponse>(`${this.apiUrl}/plans/${planId}`);
  }
  addPlan(plan: PlanResponse): Observable<PlanResponse> {
    return this.http.post<PlanResponse>(`${this.apiUrl}/create`, plan);
  }
  updatePlan(planId: number, plan: PlanResponse): Observable<PlanResponse> {
    return this.http.put<PlanResponse>(`${this.apiUrl}/update/${planId}`, plan);
  }
  deletePlan(planId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${planId}`);
  }
}



