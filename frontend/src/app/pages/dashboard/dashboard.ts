import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private auth = inject(AuthService);
  private router = inject(Router);

  user = httpResource<User>(() => '/api/auth/me'); // private API

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
