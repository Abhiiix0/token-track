import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

// puts the backend's address in front of every /api request
export const apiUrlInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.url.startsWith('/api/') ? req.clone({ url: environment.apiUrl + req.url }) : req);
