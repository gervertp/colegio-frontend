import { Asignacion } from '../../asignacion/models/asignacion.model';

export interface CursoDictado {
  asignacion: Asignacion;
  periodo: string;
  alumnos: number;
}
