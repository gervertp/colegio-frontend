import { Component, input } from '@angular/core';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { ResultadoNotaPipe } from '../../pipes/resultado-nota.pipe';
import { claseNota } from '../../utils/promedio';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { Columna } from '../../../../shared/ui/tabla/tabla.model';
import { Nota } from '../../models/nota.model';

/** Calificaciones de un curso, como las ve el alumno. */
@Component({
  selector: 'app-notas-tabla',
  imports: [Tabla],
  templateUrl: './notas-tabla.html',
})
export class NotasTabla {
  readonly notas = input.required<Nota[]>();
  readonly mensajeVacio = input('Sin notas todavía.');
  readonly plana = input(false);

  readonly columnas: Columna<Nota>[] = [
    { titulo: 'Evaluación', valor: (n) => n.nombreEvaluacion },
    { titulo: 'Nota', valor: (n) => new ResultadoNotaPipe().transform(n.calificacion), clase: (n) => claseNota(n.calificacion) },
    { titulo: 'Ponderación', valor: (n) => `${n.ponderacion}%` },
    { titulo: 'Fecha', valor: (n) => fechaCorta(n.fechaRegistro) },
  ];
}
