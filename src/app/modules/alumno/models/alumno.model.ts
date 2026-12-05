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
