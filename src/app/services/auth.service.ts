import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  StoredAuthUser
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly tokenKey = 'auth_token';
  private readonly userKey = 'auth_user';

  constructor(private readonly http: HttpClient) {}

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap((response) => this.saveAuth(response))
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap((response) => this.saveAuth(response))
    );
  }

  logout(): void {
    this.clearAuth();
  }

  getToken(): string | null {
    if (!this.isAuthenticated()) {
      return null;
    }

    return localStorage.getItem(this.tokenKey);
  }

  getEmail(): string | null {
    const user = this.getStoredUser();
    return user?.email ?? null;
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem(this.tokenKey);
    const user = this.getStoredUser();

    if (!token || !user) {
      return false;
    }

    if (new Date(user.expiresAt) <= new Date()) {
      this.clearAuth();
      return false;
    }

    return true;
  }

  saveAuth(response: AuthResponse): void {
    const user: StoredAuthUser = {
      userId: response.userId,
      email: response.email,
      expiresAt: response.expiresAt
    };

    localStorage.setItem(this.tokenKey, response.token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  clearAuth(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  private getStoredUser(): StoredAuthUser | null {
    const userJson = localStorage.getItem(this.userKey);
    if (!userJson) {
      return null;
    }

    try {
      return JSON.parse(userJson) as StoredAuthUser;
    } catch {
      return null;
    }
  }
}
