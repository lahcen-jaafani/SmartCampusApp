import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { ACCESS_TOKEN_KEY, USER_STORAGE_KEY } from '../shared/academic-options';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(this.getUserFromStorage());
  private studentId?: number;

  getToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  decodeToken(): void {
    const token = this.getToken();
    if (!token) return;
    try {
      const decoded: any = jwtDecode(token);
      this.studentId = decoded?.user?.id ?? decoded?.id;
    } catch {
      this.studentId = undefined;
    }
  }

  getStudentId(): number | undefined {
    return this.studentId ?? this.getCurrentUser()?.id;
  }

  getCurrentUser$(): Observable<any> {
    return this.currentUserSubject.asObservable();
  }

  getCurrentProfessorId(): number | null {
    const user = this.getCurrentUser();
    return user?.professorId ?? user?.id ?? null;
  }

  private getUserFromStorage(): any {
    const userStr = localStorage.getItem(USER_STORAGE_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  setUser(user: any, token: string): void {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
    this.currentUserSubject.next(user);
  }

  login(user: any, token: string): void {
    this.setUser(user, token);
  }

  clearUser(): void {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    this.studentId = undefined;
    this.currentUserSubject.next(null);
  }

  logout(): void {
    this.clearUser();
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  getUserRole(): string {
    return this.getCurrentUser()?.role || '';
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const decoded: { exp?: number } = jwtDecode(token);
      return !decoded.exp || decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}
