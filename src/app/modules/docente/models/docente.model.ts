export interface Docente {
  idDocente: number;
  idUsuario: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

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
