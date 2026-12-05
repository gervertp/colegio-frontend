export interface Nota {
  idNota: number;
  idCurso: number;
  nombreCurso: string;
  idAlumno: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
  fechaRegistro: string;
}

export interface Promedio {
  idAlumno: number;
  idCurso: number;
  cantidad: number;
  promedio: number | null;
}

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
