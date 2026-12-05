import { Alumno } from '../../alumno/models/alumno.model';
import { Nota } from './nota.model';

export interface FilaNotas {
  alumno: Alumno;
  notas: Nota[];
  promedio: number | null;
}
