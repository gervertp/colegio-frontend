import { Nota } from '../../calificacion/models/nota.model';
import { Curso } from '../../curso/models/curso.model';

export interface CursoConNotas {
  curso: Curso;
  notas: Nota[];
  promedio: number | null;
}
