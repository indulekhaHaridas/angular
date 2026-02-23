import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

export interface AuthUser {
  id: string;
  name: string;
  role: 'user' | 'admin';
  email: string;
  password?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser?: AuthUser;

  private mockUsers: AuthUser[] = [
    { id: '1', name: 'Alice', role: 'user', email: 'alice@example.com', password: '123' },
    { id: '2', name: 'Bob', role: 'user', email: 'bob@example.com', password: '123' },
    { id: '3', name: 'Charlie', role: 'admin', email: 'admin@example.com', password: 'admin123' }
  ];

  constructor(private router: Router) {
    const stored = localStorage.getItem('app_user');
    if (stored) {
      try {
        this.currentUser = JSON.parse(stored);
      } catch (e) {
        localStorage.removeItem('app_user');
      }
    }
  }

  async login(email: string, password: string): Promise<any> {
    const user = this.mockUsers.find(u => u.email === email && u.password === password);
    if (!user) throw new Error('Invalid credentials');

    const token = `${user.id}-${Date.now().toString(36)}`;
    
    // Create clean user object without password
    const sessionUser: AuthUser = {
      id: user.id,
      name: user.name,
      role: user.role,
      email: user.email
    };

    this.setCurrentUser(sessionUser);
    localStorage.setItem('app_token', token);
    
    return { ...sessionUser, token };
  }

  logout() {
    localStorage.removeItem('app_token');
    localStorage.removeItem('app_user');
    this.currentUser = undefined;
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('app_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): AuthUser | undefined {
    if (!this.currentUser) {
      const stored = localStorage.getItem('app_user');
      if (stored) this.currentUser = JSON.parse(stored);
    }
    return this.currentUser;
  }

  setCurrentUser(user: AuthUser) {
    this.currentUser = user;
    localStorage.setItem('app_user', JSON.stringify(user));
  }
}