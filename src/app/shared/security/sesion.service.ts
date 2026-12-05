import { Injectable, signal } from '@angular/core';
import { LoginResponse } from '../../modules/auth/dto/login.dto';
import { Sesion } from '../../modules/auth/models/sesion.model';

const CLAVE = 'colegio.sesion';

@Injectable({ providedIn: 'root' })
export class SesionService {
  readonly sesion = signal<Sesion | null>(this.leer());

  guardar(respuesta: LoginResponse): void {
    const sesion: Sesion = { ...respuesta, venceEn: Date.now() + respuesta.expiraEn };
    sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
    this.sesion.set(sesion);
  }

  cerrar(): void {
    sessionStorage.removeItem(CLAVE);
    this.sesion.set(null);
  }

  tokenVigente(): string | null {
    const actual = this.sesion();
    if (!actual) return null;
    if (Date.now() >= actual.venceEn) {
      this.cerrar();
      return null;
    }
    return actual.token;
  }

  vigente(): boolean {
    return this.tokenVigente() !== null;
  }

  private leer(): Sesion | null {
    const texto = sessionStorage.getItem(CLAVE);
    if (!texto) return null;
    try {
      const sesion = JSON.parse(texto) as Sesion;
      if (!sesion.token || !sesion.venceEn || !sesion.rol) return null;
      return sesion;
    } catch {
      return null;
    }
  }
}
