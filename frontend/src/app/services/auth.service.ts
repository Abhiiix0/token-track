import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap } from 'rxjs';

export interface User {
  id: number;
  name: string;
  slug: string;
  email: string;
}

// turns a failed request into a message for the screen
export const errorMessage = (err: HttpErrorResponse) =>
  err.error?.message ?? 'Could not reach the server';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  register(data: { name: string; email: string; password: string }) {
    return this.http.post<User>('/api/user', data);
  }

  logout() {
    localStorage.removeItem('token');
  }

  login(data: { email: string; password: string }) {
    return this.http
      .post<{ token: string; user: User }>('/api/auth/login', data)
      .pipe(tap(res => localStorage.setItem('token', res.token)));
  }
}
