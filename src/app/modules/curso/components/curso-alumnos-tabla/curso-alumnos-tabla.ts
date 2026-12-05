import { Component, input } from '@angular/core';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { Columna } from '../../../../shared/ui/tabla/tabla.model';
import { Alumno } from '../../../alumno/models/alumno.model';

/** Alumnos matriculados en un curso. */
@Component({
  selector: 'app-curso-alumnos-tabla',
  imports: [Tabla],
  templateUrl: './curso-alumnos-tabla.html',
})
export class CursoAlumnosTabla {
  readonly alumnos = input.required<Alumno[]>();
  readonly cargando = input(false);

  readonly columnas: Columna<Alumno>[] = [
    { titulo: 'Código', valor: (a) => a.codigo },
    { titulo: 'Alumno', valor: (a) => `${a.apellido}, ${a.nombre}` },
    { titulo: 'DNI', valor: (a) => a.dni },
    { titulo: 'Correo', valor: (a) => a.email },
  ];
}
