import { inject, Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of } from 'rxjs';
import { SesionService } from '../security/sesion.service';

const RAICES_POR_ROL = ['admin', 'docente', 'alumno'];

/**
 * Precarga en segundo plano solo el código del rol de quien inició sesión.
 * `PreloadAllModules` ignora `canMatch`, así que un alumno descargaría también las pantallas del admin.
 */
@Injectable({ providedIn: 'root' })
export class PrecargaPorRol implements PreloadingStrategy {
  private readonly sesion = inject(SesionService);

  preload(ruta: Route, cargar: () => Observable<unknown>): Observable<unknown> {
    if (ruta.path && RAICES_POR_ROL.includes(ruta.path)) {
      return ruta.path === this.sesion.sesion()?.rol.toLowerCase() ? cargar() : of(null);
    }
    return cargar();
  }
}
