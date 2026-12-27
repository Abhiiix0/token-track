import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

// top bar shared by the clinic's private pages
@Component({
  selector: 'app-clinic-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './clinic-header.html',
})
export class ClinicHeader {
  private auth = inject(AuthService);
  private router = inject(Router);

  user = httpResource<User>(() => '/api/auth/me');

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
