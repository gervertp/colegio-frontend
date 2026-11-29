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
  if (rol === 'ADMIN') return '/admin/inicio';
  if (rol === 'DOCENTE') return '/docente/inicio';
  return '/alumno/inicio';
}

export function etiquetaRol(rol: Rol): string {
  if (rol === 'ADMIN') return 'Administrador';
  if (rol === 'DOCENTE') return 'Docente';
  return 'Alumno';
}
