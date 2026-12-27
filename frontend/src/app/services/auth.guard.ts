import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// only checks that a token exists; the backend is what verifies it
export const authGuard: CanActivateFn = () =>
  localStorage.getItem('token') ? true : inject(Router).createUrlTree(['/login']);
