import { Component, input } from '@angular/core';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { CursoDictado } from '../../models/curso-dictado.model';

/** Cursos que dicta un docente. */
@Component({
  selector: 'app-docente-cursos-tabla',
  imports: [Tabla],
  templateUrl: './docente-cursos-tabla.html',
})
export class DocenteCursosTabla {
  readonly filas = input.required<CursoDictado[]>();

  readonly columnas: Columna<CursoDictado>[] = [
    { titulo: 'Curso', valor: (f) => f.asignacion.nombreCurso },
    { titulo: 'Sección', valor: (f) => f.asignacion.nombreSeccion },
    { titulo: 'Periodo', valor: (f) => f.periodo },
    { titulo: 'Alumnos', valor: (f) => f.alumnos },
    { titulo: 'Estado', valor: (f) => (f.asignacion.estado ? 'Asignado' : 'Retirado'), clase: (f) => insigniaEstado(f.asignacion.estado) },
  ];
}
