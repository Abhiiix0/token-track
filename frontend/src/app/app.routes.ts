import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { History } from './pages/history/history';
import { Join } from './pages/join/join';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Ticket } from './pages/ticket/ticket';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  // clinic
  { path: '', component: Register },
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'history', component: History, canActivate: [authGuard] },
  // patient (no account needed)
  { path: 'join', component: Join },
  { path: 'join/:id', redirectTo: 'join' }, // old links and QR codes
  { path: 'ticket/:code', component: Ticket },
  { path: '**', redirectTo: '' },
];
