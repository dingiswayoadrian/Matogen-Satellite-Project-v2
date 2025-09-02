import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { AccessControlService, AccessRequest } from '../shared/services/access-control.service';

@Component({
  selector: 'app-spy',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-white mb-2">Spy Stuff</h1>
        <p class="text-gray-400">Classified information - Matogen personnel only</p>
      </div>

      <!-- Access Verification -->
      <div class="card p-6 mb-6">
        <div class="flex items-center gap-3 mb-4">
          <svg class="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
          </svg>
          <h2 class="text-lg font-semibold text-white">Access Verified</h2>
        </div>
        <div class="text-sm text-gray-300">
          <p><strong>User:</strong> {{ authService.currentUser?.firstName }} {{ authService.currentUser?.lastName }}</p>
          <p><strong>Email:</strong> {{ authService.currentUser?.email }}</p>
          <p><strong>Clearance Level:</strong> <span class="text-green-400 font-medium">MATOGEN CLASSIFIED</span></p>
        </div>
      </div>

      <!-- Meme Only -->
      <div class="grid grid-cols-1 gap-6">
        <!-- Meme Card -->
        <div class="card p-6 flex items-center justify-center">
          <img class="max-w-full rounded-lg" alt="spy meme" src="https://i.imgflip.com/7x8m1n.jpg" />
        </div>

        <!-- Removed extra sections -->
        <div class="hidden">
          <h3 class="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            Active Operations
          </h3>
          <div class="space-y-3">
            <div class="bg-gray-800 p-3 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="font-medium text-white">Operation Starwatch</span>
                <span class="text-xs bg-green-600 text-white px-2 py-1 rounded">ACTIVE</span>
              </div>
              <p class="text-xs text-gray-400 mt-1">Deep space monitoring initiative</p>
            </div>
            <div class="bg-gray-800 p-3 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="font-medium text-white">Project Nightfall</span>
                <span class="text-xs bg-yellow-600 text-white px-2 py-1 rounded">STANDBY</span>
              </div>
              <p class="text-xs text-gray-400 mt-1">Emergency communication protocols</p>
            </div>
            <div class="bg-gray-800 p-3 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="font-medium text-white">Guardian Network</span>
                <span class="text-xs bg-blue-600 text-white px-2 py-1 rounded">MONITORING</span>
              </div>
              <p class="text-xs text-gray-400 mt-1">Automated threat detection system</p>
            </div>
          </div>
        </div>

        <div class="hidden">
          <h3 class="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
            Security Alerts
          </h3>
          <div class="space-y-3">
            <div class="bg-red-900 border border-red-700 p-3 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="font-medium text-white">Anomalous Signal Detected</span>
                <span class="text-xs text-red-200">2 hours ago</span>
              </div>
              <p class="text-xs text-red-200 mt-1">Unidentified transmission from Sector 7</p>
            </div>
            <div class="bg-yellow-900 border border-yellow-700 p-3 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="font-medium text-white">System Intrusion Attempt</span>
                <span class="text-xs text-yellow-200">6 hours ago</span>
              </div>
              <p class="text-xs text-yellow-200 mt-1">Blocked unauthorized access to ALPHA network</p>
            </div>
            <div class="bg-green-900 border border-green-700 p-3 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="font-medium text-white">All Systems Nominal</span>
                <span class="text-xs text-green-200">8 hours ago</span>
              </div>
              <p class="text-xs text-green-200 mt-1">Security sweep completed successfully</p>
            </div>
          </div>
        </div>

        <!-- Approvals (Matogen demo only) -->
        <div class="card p-6 lg:col-span-2" *ngIf="authService.isMatogenUser">
          <h3 class="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            Access Requests Approval
          </h3>
          <div *ngIf="pendingRequests.length; else noPending" class="space-y-3">
            <div *ngFor="let r of pendingRequests" class="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <div class="text-white text-sm font-medium">{{ r.name }} <span class="text-gray-400">({{ r.email }})</span></div>
                  <div class="text-xs text-gray-400">Requested {{ r.requestedAt | date:'MMM d, h:mm a' }}</div>
                  <div class="text-xs text-gray-300 mt-1">Roles: <span class="text-primary-300">{{ r.requestedRoles.join(', ') }}</span></div>
                  <p class="text-xs text-gray-300 mt-2">{{ r.reason }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button class="btn-secondary" (click)="reject(r)">Reject</button>
                  <button class="btn-primary" (click)="approve(r)">Approve</button>
                </div>
              </div>
            </div>
          </div>
          <ng-template #noPending>
            <p class="text-sm text-gray-400">No pending requests.</p>
          </ng-template>
        </div>
      </div>

      <!-- Broadcast Modal -->
      <div *ngIf="showBroadcast" class="fixed inset-0 z-50 flex items-center justify-center">
        <div class="absolute inset-0 bg-black/80"></div>
        <div class="relative w-full max-w-lg bg-gray-900 border border-gray-700 rounded-xl p-6 shadow-2xl">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-white font-semibold">Emergency Broadcast</h3>
            <button (click)="closeBroadcast()" class="text-gray-400 hover:text-white">×</button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-xs text-gray-400 mb-1">Severity</label>
              <select class="input w-full" [(ngModel)]="broadcastSeverity">
                <option>INFO</option>
                <option>WARNING</option>
                <option>CRITICAL</option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1">Message</label>
              <textarea class="input w-full" rows="4" [(ngModel)]="broadcastMessage" placeholder="Enter broadcast message..."></textarea>
            </div>
            <div class="flex items-center justify-end gap-2">
              <button class="btn-secondary" (click)="closeBroadcast()">Cancel</button>
              <button class="btn-primary" (click)="sendBroadcast()">Send Broadcast</button>
            </div>
          </div>
        </div>
      </div>


      <!-- Access Control Modal -->
      <div *ngIf="showAccess" class="fixed inset-0 z-50 flex items-center justify-center">
        <div class="absolute inset-0 bg-black/80"></div>
        <div class="relative w-full max-w-xl bg-gray-900 border border-gray-700 rounded-xl p-6 shadow-2xl">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-white font-semibold">Access Control Matrix</h3>
            <button (click)="closeAccess()" class="text-gray-400 hover:text-white">×</button>
          </div>
          <div class="overflow-auto max-h-[60vh]">
            <table class="w-full text-sm">
              <thead>
                <tr class="text-gray-400">
                  <th class="text-left py-2">Role</th>
                  <th class="text-left py-2">View</th>
                  <th class="text-left py-2">Control</th>
                  <th class="text-left py-2">Admin</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of roles" class="border-t border-gray-800">
                  <td class="py-2 text-white">{{ r.name }}</td>
                  <td><input type="checkbox" [(ngModel)]="r.view" /></td>
                  <td><input type="checkbox" [(ngModel)]="r.control" /></td>
                  <td><input type="checkbox" [(ngModel)]="r.admin" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex items-center justify-end gap-2 mt-4">
            <button class="btn-secondary" (click)="closeAccess()">Close</button>
            <button class="btn-primary" (click)="saveAccess()">Save</button>
          </div>
        </div>
      </div>

      <!-- Action Result Toast -->
      <div *ngIf="toast" class="fixed bottom-6 right-6 z-50">
        <div class="bg-gray-900 border border-gray-700 text-white px-4 py-3 rounded-lg shadow-lg">
          {{ toast }}
        </div>
      </div>

      <!-- Disclaimer -->
      <div class="card p-4 mt-6 border border-red-700 bg-red-900">
        <div class="flex items-start gap-3">
          <svg class="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
          </svg>
          <div>
            <h4 class="text-sm font-semibold text-red-300 mb-1">Security Notice</h4>
            <p class="text-xs text-red-200">
              This information is classified and restricted to authorized Matogen personnel only. 
              Unauthorized access, use, disclosure, or distribution is prohibited and may result in severe penalties.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SpyComponent {
  showBroadcast = false;
  showAccess = false;
  toast: string | null = null;

  broadcastSeverity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO';
  broadcastMessage = '';


  roles = [
    { name: 'Operator', view: true, control: true, admin: false },
    { name: 'Analyst', view: true, control: false, admin: false },
    { name: 'Engineer', view: true, control: true, admin: false },
    { name: 'Admin', view: true, control: true, admin: true },
  ];

  pendingRequests: AccessRequest[] = [];

  constructor(public authService: AuthService, private access: AccessControlService) {
    this.refreshPending();
  }

  // Command Center actions
  openBroadcast() { this.showBroadcast = true; }
  closeBroadcast() { this.showBroadcast = false; }
  sendBroadcast() {
    if (!this.broadcastMessage.trim()) { this.showToast('Enter a message first.'); return; }
    this.showBroadcast = false;
    this.showToast(`Broadcast sent (${this.broadcastSeverity}): ${this.broadcastMessage.substring(0, 60)}${this.broadcastMessage.length>60?'...':''}`);
    this.broadcastMessage = '';
    this.broadcastSeverity = 'INFO';
  }

  openAccess() { this.showAccess = true; }
  closeAccess() { this.showAccess = false; }
  saveAccess() {
    this.showAccess = false;
    this.showToast('Access control matrix saved.');
  }

  approve(r: AccessRequest) {
    const reviewer = this.authService.currentUser?.email || 'demo@matogen.com';
    this.access.approveRequest(r.id, reviewer);
    this.showToast('Request approved. Roles granted.');
    this.refreshPending();
  }

  reject(r: AccessRequest) {
    const reviewer = this.authService.currentUser?.email || 'demo@matogen.com';
    this.access.rejectRequest(r.id, reviewer);
    this.showToast('Request rejected.');
    this.refreshPending();
  }

  private refreshPending() {
    this.pendingRequests = this.access.listRequests().filter(r => r.status === 'pending');
  }

  private showToast(message: string) {
    this.toast = message;
    setTimeout(() => { this.toast = null; }, 3000);
  }
}
