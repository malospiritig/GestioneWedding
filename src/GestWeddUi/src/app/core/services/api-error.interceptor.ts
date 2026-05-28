import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export class GestWeddApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly detail: string,
    public readonly originalError: HttpErrorResponse
  ) {
    super(detail);
  }
}

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const detail = extractDetail(error);
        return throwError(() => new GestWeddApiError(error.status, detail, error));
      }

      return throwError(() => error);
    })
  );
};

function extractDetail(error: HttpErrorResponse): string {
  if (typeof error.error === 'string' && error.error.trim().length > 0) {
    return error.error;
  }

  if (error.error && typeof error.error === 'object') {
    const payload = error.error as Record<string, unknown>;
    if (typeof payload['detail'] === 'string') {
      return payload['detail'];
    }

    if (typeof payload['title'] === 'string') {
      return payload['title'];
    }

    if (payload['errors'] && typeof payload['errors'] === 'object') {
      return 'La richiesta contiene campi non validi. Controlla i messaggi di validazione.';
    }
  }

  if (error.status === 0) {
    return 'Impossibile raggiungere la Web API. Verifica che GestWeddApi sia avviata e che il proxy Angular punti alla porta corretta.';
  }

  return `Errore HTTP ${error.status}: ${error.statusText || 'errore non specificato'}`;
}
