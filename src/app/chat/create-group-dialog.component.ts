import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CurrentUser } from './chat.service';

@Component({
  selector: 'app-create-group-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule
  ],
  template: `
  <h2>Create Group</h2>
  
  <mat-form-field style="width:100%">
    <input matInput placeholder="Group Name" [(ngModel)]="groupName" />
  </mat-form-field>

  <div class="user-selection">
    <label *ngFor="let user of data.users">
      <mat-checkbox [(ngModel)]="user.selected">{{ user.name }}</mat-checkbox>
    </label>
  </div>

  <div class="actions">
    <button mat-button (click)="cancel()">Cancel</button>
    <button mat-flat-button color="primary" (click)="create()">Create</button>
  </div>
  `,
  styles: [`
    .user-selection { max-height: 200px; overflow-y: auto; margin: 12px 0; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
  `]
})
export class CreateGroupDialogComponent {
  groupName = '';

  constructor(
    private dialogRef: MatDialogRef<CreateGroupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { users: (CurrentUser & { selected?: boolean })[] }
  ) {}

  cancel() {
    this.dialogRef.close();
  }

  create() {
    const selectedUsers = this.data.users.filter(u => u.selected).map(u => u.id);
    if (!this.groupName || selectedUsers.length === 0) {
      alert('Please enter a group name and select at least one user.');
      return;
    }
    // return the group data to the parent component
    this.dialogRef.close({ name: this.groupName, members: selectedUsers });
  }
}