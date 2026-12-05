export interface Usuario {
  idUsuario: number;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  fechaCreacion: string;
  nombreRol: string;
}

export interface UsuarioCrear {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  nombreRol: string;
}

export interface UsuarioEditar {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string | null;
  nombreRol: string;
  estado: boolean;
}

export interface CuentaDatos {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string | null;
}
