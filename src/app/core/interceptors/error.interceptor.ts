import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { LoadingService } from '../services/loading.service';

/**
 * HTTP Interceptor for global error handling
 * Catches all HTTP errors and provides consistent error handling
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unknown error occurred';

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Network Error: ${error.error.message}`;
        console.error('[ErrorInterceptor] Client error:', error.error.message);
      } else {
        // Server-side error
        errorMessage = `Server Error (${error.status}): ${error.message}`;
        console.error('[ErrorInterceptor] Server error:', {
          status: error.status,
          message: error.message,
          url: req.url,
        });

        // Handle specific HTTP errors
        switch (error.status) {
          case 400:
            errorMessage = 'Bad Request: Please check your input';
            break;
          case 401:
            errorMessage = 'Unauthorized: Please log in';
            break;
          case 403:
            errorMessage = 'Forbidden: You do not have permission';
            break;
          case 404:
            errorMessage = 'Not Found: The requested resource was not found';
            break;
          case 429:
            errorMessage = 'Too Many Requests: Please try again later';
            break;
          case 500:
            errorMessage = 'Internal Server Error: Please try again later';
            break;
          case 503:
            errorMessage = 'Service Unavailable: Please try again later';
            break;
        }
      }

      // Return a user-friendly error
      return throwError(() => new Error(errorMessage));
    }),
  );
};
