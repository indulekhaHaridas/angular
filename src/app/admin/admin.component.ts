import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule
  ],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  adminName: string = '';
  
  // Mock data for the user management table
  usersData = [
    { id: '1', name: 'Alice', email: 'alice@example.com', role: 'user', status: 'Active' },
    { id: '2', name: 'Bob', email: 'bob@example.com', role: 'user', status: 'Away' },
    { id: '3', name: 'Charlie', email: 'admin@example.com', role: 'admin', status: 'Online' },
  ];

  displayedColumns: string[] = ['name', 'email', 'role', 'status', 'actions'];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.adminName = user?.name || 'Admin';
  }

  logout() {
    this.authService.logout();
  }

  deleteUser(userId: string) {
    if(confirm('Are you sure you want to remove this user?')) {
      this.usersData = this.usersData.filter(u => u.id !== userId);
    }
  }
}