export interface NotaCrear {
  idCurso: number;
  idAlumno: number;
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
}

export interface NotaEditar {
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
}
