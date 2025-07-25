import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PlanResponse } from '../../interface/plans.interface';
import { PlansService } from 'src/app/services/Logic/AdminLogic/plans.service';

import * as bootstrap from 'bootstrap'; // Import Bootstrap for modal functionality

@Component({
  selector: 'app-plans',
  templateUrl: './plans.component.html',
  styleUrls: ['./plans.component.scss']
})
export class PlansComponent implements OnInit {
  plans: PlanResponse[] = []; // Array to store plans
  planForm!: FormGroup; // Reactive form for the modal
  isEditMode: boolean = false; // Flag to toggle between Add and Edit mode
  selectedPlanId: number | null = null; // ID of the plan being edited

  constructor(private fb: FormBuilder, private plansService: PlansService) {}

  ngOnInit(): void {
    // Initialize the form
    this.planForm = this.fb.group({
      name: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      credits: [0, [Validators.required, Validators.min(0)]] // Add credits field with validation
    });

    // Load plans from the service
    this.loadPlans();
  }

  // Load plans from the API
  loadPlans(): void {
    this.plansService.getPlans().subscribe({
      next: (response) => {
        this.plans = response;
      },
      error: (err) => {
        console.error('Error loading plans:', err);
      }
    });
  }

  // Open the modal for adding a new plan
  openAddModal(): void {
    this.isEditMode = false;
    this.selectedPlanId = null;
    this.planForm.reset(); // Clear the form
    const modal = new bootstrap.Modal(document.getElementById('planModal')!);
    modal.show();
  }

  // Open the modal for editing an existing plan
  openEditModal(plan: PlanResponse): void {
    this.isEditMode = true;
    this.selectedPlanId = plan.id;
    this.planForm.patchValue({
      name: plan.name,
      price: plan.price,
      credits: plan.credits // Populate credits field
    });
    const modal = new bootstrap.Modal(document.getElementById('planModal')!);
    modal.show();
  }

  // Save the plan (add or edit)
  savePlan(): void {
    if (this.planForm.invalid) {
      return;
    }

    const formValue = this.planForm.value;

    const planData: PlanResponse = {
      id: this.selectedPlanId || 0, // ID is ignored for new plans
      name: formValue.name,
      price: formValue.price,
      credits: formValue.credits || 0 // Default value for credits
    };

    if (this.isEditMode && this.selectedPlanId !== null) {
      // Update existing plan
      this.plansService.updatePlan(this.selectedPlanId, planData).subscribe({
        next: () => {
          this.loadPlans(); // Reload plans after update
          this.closeModal();
        },
        error: (err) => {
          console.error('Error updating plan:', err);
        }
      });
    } else {
      // Add new plan
      this.plansService.addPlan(planData).subscribe({
        next: () => {
          this.loadPlans(); // Reload plans after addition
          this.closeModal();
        },
        error: (err) => {
          console.error('Error adding plan:', err);
        }
      });
    }
  }

  // Delete a plan
  deletePlan(planId: number): void {
    this.plansService.deletePlan(planId).subscribe({
      next: () => {
        this.loadPlans(); // Reload plans after deletion
      },
      error: (err) => {
        console.error('Error deleting plan:', err);
      }
    });
  }

  // Close the modal
  private closeModal(): void {
    const modal = bootstrap.Modal.getInstance(document.getElementById('planModal')!);
    modal?.hide();
  }
}
