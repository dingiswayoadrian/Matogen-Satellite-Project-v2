import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccessControlService, AccessRequest } from '../shared/services/access-control.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-access-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-white mb-2">Access & Permissions</h1>
        <p class="text-gray-400">Request additional permissions or roles. Requests are reviewed on the demo page.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Request Form -->
        <div class="card p-6">
          <h2 class="text-lg font-semibold text-white mb-4">New Access Request</h2>
          <form (submit)="$event.preventDefault()" class="space-y-4">
            <div>
              <label class="block text-xs text-gray-400 mb-1">Your Email</label>
              <input class="input w-full" [value]="authService.currentUser?.email || ''" disabled />
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-2">Requested Roles</label>
              <div class="grid grid-cols-2 gap-2">
                <label class="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" [(ngModel)]="roles.operator" name="role-operator" />
                  Operator
                </label>
                <label class="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" [(ngModel)]="roles.analyst" name="role-analyst" />
                  Analyst
                </label>
                <label class="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" [(ngModel)]="roles.engineer" name="role-engineer" />
                  Engineer
                </label>
                <label class="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" [(ngModel)]="roles.admin" name="role-admin" />
                  Admin
                </label>
              </div>
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1">Reason</label>
              <textarea class="input w-full" rows="4" [(ngModel)]="reason" name="reason" placeholder="Describe why you need these permissions"></textarea>
            </div>
            <div class="flex items-center justify-end">
              <button class="btn-primary" type="button" (click)="submit()" [disabled]="submitting">Submit Request</button>
            </div>
            <p class="text-xs text-gray-500" *ngIf="!canSubmit">Select at least one role and provide a reason.</p>
            <div *ngIf="toast" class="text-xs text-green-400">{{ toast }}</div>
          </form>
        </div>

        <!-- My Requests -->
        <div class="card p-6">
          <h2 class="text-lg font-semibold text-white mb-4">My Requests</h2>
          <div class="space-y-3" *ngIf="myRequests.length; else noRequests">
            <div *ngFor="let r of myRequests" class="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <div class="flex items-center justify-between">
                <div>
                  <div class="text-white text-sm font-medium">{{ r.requestedRoles.join(', ') }}</div>
                  <div class="text-xs text-gray-400">Requested {{ r.requestedAt | date:'MMM d, h:mm a' }}</div>
                </div>
                <span class="text-xs px-2 py-1 rounded"
                  [ngClass]="{
                    'bg-yellow-700 text-yellow-200': r.status === 'pending',
                    'bg-green-700 text-green-200': r.status === 'approved',
                    'bg-red-700 text-red-200': r.status === 'rejected'
                  }"
                >{{ r.status | titlecase }}</span>
              </div>
              <p class="text-xs text-gray-300 mt-2">{{ r.reason }}</p>
              <div class="text-[10px] text-gray-500 mt-1" *ngIf="r.reviewedAt">
                Reviewed {{ r.reviewedAt | date:'MMM d, h:mm a' }} by {{ r.reviewedBy }}
              </div>
            </div>
          </div>
          <ng-template #noRequests>
            <p class="text-sm text-gray-400">No requests yet. Use the form to submit a new request.</p>
          </ng-template>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AccessRequestsComponent implements OnInit {
  roles = { operator: false, analyst: false, engineer: false, admin: false };
  reason = '';
  submitting = false;
  myRequests: AccessRequest[] = [];
  toast: string | null = null;

  constructor(public authService: AuthService, private access: AccessControlService) {}

  ngOnInit(): void {
    this.refreshMyRequests();
  }

  get canSubmit(): boolean {
    const selected = this.selectedRoles().length > 0;
    return selected && this.reason.trim().length > 0 && !!this.authService.currentUser?.email;
  }

  submit() {
    if (!this.authService.currentUser) {
      this.showToast('Please sign in first.');
      return;
    }
    if (!this.canSubmit) {
      this.showToast('Select at least one role and provide a reason.');
      return;
    }
    this.submitting = true;
    const email = this.authService.currentUser.email;
    const name = `${this.authService.currentUser.firstName || ''} ${this.authService.currentUser.lastName || ''}`.trim() || email;
    this.access.submitRequest(email, name, this.selectedRoles(), this.reason.trim());
    this.submitting = false;
    this.reason = '';
    this.roles = { operator: false, analyst: false, engineer: false, admin: false };
    this.showToast('Request submitted. Awaiting approval.');
    this.refreshMyRequests();
  }

  private selectedRoles(): string[] {
    const roles: string[] = [];
    if (this.roles.operator) roles.push('Operator');
    if (this.roles.analyst) roles.push('Analyst');
    if (this.roles.engineer) roles.push('Engineer');
    if (this.roles.admin) roles.push('Admin');
    return roles;
  }

  private refreshMyRequests() {
    const email = this.authService.currentUser?.email;
    this.myRequests = email ? this.access.listRequestsForUser(email) : [];
  }

  private showToast(msg: string) {
    this.toast = msg;
    setTimeout(() => (this.toast = null), 2500);
  }
}
