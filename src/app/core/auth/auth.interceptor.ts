import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { catchError, throwError } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toastr = inject(ToastrService);
  const router = inject(Router);
  const token = auth.getToken();

  // 1. Add Token to Headers
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // 2. Handle Global Errors
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred';

      if (error.status === 401) {
        errorMessage = 'Session expired. Please login again.';
        auth.logout(); // Clear local storage
        router.navigate(['/login']);
      } else if (error.status === 403) {
        errorMessage = 'You do not have permission to access this resource.';
      } else if (error.status === 0) {
        errorMessage = 'Could not connect to server. Check your internet.';
      } else {
        errorMessage = error.error?.message || errorMessage;
      }

      // Requirement #5: Provide user feedback through toast notifications
      toastr.error(errorMessage, 'Error');
      
      return throwError(() => error);
    })
  );
};