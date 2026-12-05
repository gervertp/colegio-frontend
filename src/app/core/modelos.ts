import { RUTAS } from './rutas';

export type Rol = 'ADMIN' | 'DOCENTE' | 'ALUMNO';

export interface LoginResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  nombre: string;
  apellido: string;
  rol: Rol;
  expiraEn: number;
}

export interface Sesion extends LoginResponse {
  venceEn: number;
}

export function rutaInicio(rol: Rol): string {
  if (rol === 'ADMIN') return RUTAS.admin.inicio;
  if (rol === 'DOCENTE') return RUTAS.docente.inicio;
  return RUTAS.alumno.inicio;
}

export function etiquetaRol(rol: Rol): string {
  if (rol === 'ADMIN') return 'Administrador';
  if (rol === 'DOCENTE') return 'Docente';
  return 'Alumno';
}
