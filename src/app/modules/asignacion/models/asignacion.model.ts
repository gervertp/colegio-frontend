export interface Asignacion {
  idAsignacion: number;
  idDocente: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  idCurso: number;
  nombreCurso: string;
  idSeccion: number;
  nombreSeccion: string;
  estado: boolean;
  fechaAsignacion: string;
}
