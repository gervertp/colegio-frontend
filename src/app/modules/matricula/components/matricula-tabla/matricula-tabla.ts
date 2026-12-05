import { Component, input, output } from '@angular/core';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { AccionTabla, Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Matricula } from '../../models/matricula.model';

/** Columnas y acciones de la tabla de matriculas. */
@Component({
  selector: 'app-matricula-tabla',
  imports: [Tabla],
  templateUrl: './matricula-tabla.html',
})
export class MatriculaTabla {
  readonly matriculas = input.required<Matricula[]>();
  readonly baja = output<Matricula>();
  readonly reactivar = output<Matricula>();

  readonly columnas: Columna<Matricula>[] = [
    { titulo: 'Código', valor: (m) => m.codigo },
    { titulo: 'Alumno', valor: (m) => `${m.apellido}, ${m.nombre}` },
    { titulo: 'DNI', valor: (m) => m.dni },
    { titulo: 'Fecha', valor: (m) => fechaCorta(m.fechaMatricula) },
    { titulo: 'Estado', valor: (m) => (m.estado ? 'Activa' : 'Inactiva'), clase: (m) => insigniaEstado(m.estado) },
  ];

  readonly acciones: AccionTabla<Matricula>[] = [
    { clave: 'baja', titulo: 'Dar de baja', icono: 'bi-slash-circle', variante: 'peligro', visible: (f) => f.estado },
    { clave: 'reactivar', titulo: 'Reactivar', icono: 'bi-arrow-counterclockwise', variante: 'primario', visible: (f) => !f.estado },
  ];

  ejecutar(evento: { clave: string; fila: Matricula }): void {
    if (evento.clave === 'baja') this.baja.emit(evento.fila);
    if (evento.clave === 'reactivar') this.reactivar.emit(evento.fila);
  }
}
