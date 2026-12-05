import { Component, input, output } from '@angular/core';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { AccionTabla, Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Asignacion } from '../../models/asignacion.model';

/** Columnas y acciones de la tabla de asignaciones. */
@Component({
  selector: 'app-asignacion-tabla',
  imports: [Tabla],
  templateUrl: './asignacion-tabla.html',
})
export class AsignacionTabla {
  readonly asignaciones = input.required<Asignacion[]>();
  readonly baja = output<Asignacion>();
  readonly reactivar = output<Asignacion>();

  readonly columnas: Columna<Asignacion>[] = [
    { titulo: 'Código', valor: (x) => x.codigo },
    { titulo: 'Docente', valor: (x) => `${x.apellido}, ${x.nombre}` },
    { titulo: 'DNI', valor: (x) => x.dni },
    { titulo: 'Curso', valor: (x) => x.nombreCurso },
    { titulo: 'Fecha', valor: (x) => fechaCorta(x.fechaAsignacion) },
    { titulo: 'Estado', valor: (x) => (x.estado ? 'Activa' : 'Inactiva'), clase: (x) => insigniaEstado(x.estado) },
  ];

  readonly acciones: AccionTabla<Asignacion>[] = [
    { clave: 'baja', titulo: 'Dar de baja', icono: 'bi-slash-circle', variante: 'peligro', visible: (f) => f.estado },
    { clave: 'reactivar', titulo: 'Reactivar', icono: 'bi-arrow-counterclockwise', variante: 'primario', visible: (f) => !f.estado },
  ];

  ejecutar(evento: { clave: string; fila: Asignacion }): void {
    if (evento.clave === 'baja') this.baja.emit(evento.fila);
    if (evento.clave === 'reactivar') this.reactivar.emit(evento.fila);
  }
}
