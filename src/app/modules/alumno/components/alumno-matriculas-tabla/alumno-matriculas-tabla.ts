import { Component, input } from '@angular/core';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Matricula } from '../../../matricula/models/matricula.model';

/** Historial de matrículas de un alumno. */
@Component({
  selector: 'app-alumno-matriculas-tabla',
  imports: [Tabla],
  templateUrl: './alumno-matriculas-tabla.html',
})
export class AlumnoMatriculasTabla {
  readonly matriculas = input.required<Matricula[]>();

  readonly columnas: Columna<Matricula>[] = [
    { titulo: 'Sección', valor: (m) => m.nombreSeccion },
    { titulo: 'Periodo', valor: (m) => m.periodoAcademico },
    { titulo: 'Fecha de matrícula', valor: (m) => fechaCorta(m.fechaMatricula) },
    { titulo: 'Estado', valor: (m) => (m.estado ? 'Matriculado' : 'Dado de baja'), clase: (m) => insigniaEstado(m.estado) },
  ];
}
