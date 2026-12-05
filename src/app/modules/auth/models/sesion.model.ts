import { LoginResponse } from '../dto/login.dto';

export type Rol = 'ADMIN' | 'DOCENTE' | 'ALUMNO';

export interface Sesion extends LoginResponse {
  venceEn: number;
}

export function etiquetaRol(rol: Rol): string {
  if (rol === 'ADMIN') return 'Administrador';
  if (rol === 'DOCENTE') return 'Docente';
  return 'Alumno';
}
