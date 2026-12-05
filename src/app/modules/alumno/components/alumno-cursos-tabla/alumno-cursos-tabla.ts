import { Component, input } from '@angular/core';
import { ResultadoNotaPipe } from '../../../calificacion/pipes/resultado-nota.pipe';
import { PONDERACIONES, claseNota } from '../../../calificacion/utils/promedio';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { Columna } from '../../../../shared/ui/tabla/tabla.model';
import { CursoConNotas } from '../../models/curso-con-notas.model';

/** Cursos que lleva un alumno, con sus calificaciones y promedio final. */
@Component({
  selector: 'app-alumno-cursos-tabla',
  imports: [Tabla],
  templateUrl: './alumno-cursos-tabla.html',
})
export class AlumnoCursosTabla {
  readonly filas = input.required<CursoConNotas[]>();

  readonly columnas: Columna<CursoConNotas>[] = [
    { titulo: 'Curso', valor: (f) => f.curso.nombre },
    { titulo: 'Sección', valor: (f) => f.curso.nombreSeccion },
    { titulo: 'Docente', valor: (f) => f.curso.nombresDocentes || 'Por asignar' },
    ...PONDERACIONES.map((peso, i): Columna<CursoConNotas> => ({
      titulo: `Calificación ${i + 1}`,
      sufijo: `· ${peso}%`,
      valor: (f) => (f.notas[i] ? Number(f.notas[i].calificacion).toFixed(2) : null),
      clase: (f) => claseNota(f.notas[i]?.calificacion),
      ayuda: (f) => f.notas[i]?.nombreEvaluacion ?? '',
    })),
    {
      titulo: 'Promedio final',
      sufijo: '(ponderado)',
      valor: (f) => (f.promedio !== null ? new ResultadoNotaPipe().transform(f.promedio) : `Pendiente · ${f.notas.length} de 3`),
      clase: (f) => claseNota(f.promedio),
    },
  ];
}
