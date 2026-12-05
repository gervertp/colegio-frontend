import { Component, input, output } from '@angular/core';
import { RUTAS } from '../../../../shared/routing/rutas';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { AccionTabla, Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Curso } from '../../models/curso.model';

/** Columnas y acciones de la tabla de cursos. */
@Component({
  selector: 'app-curso-tabla',
  imports: [Tabla],
  templateUrl: './curso-tabla.html',
})
export class CursoTabla {
  readonly cursos = input.required<Curso[]>();
  readonly editar = output<Curso>();
  readonly baja = output<Curso>();

  readonly columnas: Columna<Curso>[] = [
    { titulo: 'Curso', valor: (c) => c.nombre },
    { titulo: 'Descripción', valor: (c) => c.descripcion },
    { titulo: 'Estado', valor: (c) => (c.estado ? 'Activo' : 'Inactivo'), clase: (c) => insigniaEstado(c.estado) },
  ];

  readonly acciones: AccionTabla<Curso>[] = [
    { clave: 'ver', titulo: 'Ver detalle', icono: 'bi-eye', variante: 'secundario', enlace: (f) => [RUTAS.admin.cursos, f.idCurso] },
    { clave: 'editar', titulo: 'Actualizar', icono: 'bi-pencil-square', variante: 'editar' },
    { clave: 'baja', titulo: 'Dar de baja', icono: 'bi-slash-circle', variante: 'peligro', visible: (f) => f.estado },
  ];

  ejecutar(evento: { clave: string; fila: Curso }): void {
    if (evento.clave === 'editar') this.editar.emit(evento.fila);
    if (evento.clave === 'baja') this.baja.emit(evento.fila);
  }
}
