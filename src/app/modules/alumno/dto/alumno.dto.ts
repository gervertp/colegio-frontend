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
