export interface Curso {
  idCurso: number;
  idSeccion: number;
  nombreSeccion: string;
  periodoAcademico: string;
  nombre: string;
  descripcion: string | null;
  nombresDocentes: string;
  estado: boolean;
  fechaCreacion: string;
}

export interface CursoCrear {
  idSeccion: number;
  nombre: string;
  descripcion: string | null;
}

export interface CursoEditar extends CursoCrear {
  estado: boolean;
}
