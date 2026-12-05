export interface DocenteCrear {
  idUsuario: number;
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

export interface DocenteEditar {
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}
