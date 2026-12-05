export type Rol = 'ADMIN' | 'DOCENTE' | 'ALUMNO';

export interface Sesion extends LoginResponse {
  venceEn: number;
}

export function etiquetaRol(rol: Rol): string {
  if (rol === 'ADMIN') return 'Administrador';
  if (rol === 'DOCENTE') return 'Docente';
  return 'Alumno';
}

export interface LoginResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  nombre: string;
  apellido: string;
  rol: Rol;
  expiraEn: number;
}
