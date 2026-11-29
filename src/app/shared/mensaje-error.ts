import { HttpErrorResponse } from '@angular/common/http';

export function mensajeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const cuerpo = error.error as { error?: string; campos?: Record<string, string> } | string | null;
    if (cuerpo && typeof cuerpo === 'object') {
      if (cuerpo.campos && Object.keys(cuerpo.campos).length > 0) {
        return Object.values(cuerpo.campos).join(' ');
      }
      if (cuerpo.error) return cuerpo.error;
    }
    if (error.status === 0) return 'No hay conexión con el servidor.';
  }
  return 'No se pudo completar la operación.';
}
