export interface CursoCrear {
  idSeccion: number;
  nombre: string;
  descripcion: string | null;
}

export interface CursoEditar extends CursoCrear {
  estado: boolean;
}
