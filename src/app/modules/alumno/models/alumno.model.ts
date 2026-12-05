export interface Alumno {
  idAlumno: number;
  idUsuario: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  dniApoderado: string | null;
  telefono: string | null;
  fechaNacimiento: string | null;
}

export interface AlumnoCrear {
  idUsuario: number;
  dniApoderado: string | null;
  telefono: string | null;
  fechaNacimiento: string | null;
}

export interface AlumnoEditar {
  dniApoderado: string | null;
  telefono: string | null;
  fechaNacimiento: string | null;
}
