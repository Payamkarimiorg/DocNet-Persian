import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { persianText } from '../localization/persian-text';

function translateError(value: unknown): unknown {
  if (typeof value === 'string') return persianText(value);
  if (Array.isArray(value)) return value.map(translateError);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, /^(message|errorMessage|errors|description|title)$/i.test(key) ? translateError(item) : item]));
  }
  return value;
}

export const persianErrorInterceptor: HttpInterceptorFn = (request, next) => next(request).pipe(
  catchError((error: HttpErrorResponse) => throwError(() => new HttpErrorResponse({
    error: translateError(error.error), headers: error.headers, status: error.status,
    statusText: error.statusText, url: error.url ?? undefined
  })))
);
