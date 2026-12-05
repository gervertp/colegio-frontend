import { Component, input, output } from '@angular/core';
import { RUTAS } from '../../../../shared/routing/rutas';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { AccionTabla, Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Docente } from '../../models/docente.model';

/** Columnas y acciones de la tabla de docentes. */
@Component({
  selector: 'app-docente-tabla',
  imports: [Tabla],
  templateUrl: './docente-tabla.html',
})
export class DocenteTabla {
  readonly docentes = input.required<Docente[]>();
  readonly cargando = input(false);
  readonly editar = output<Docente>();
  readonly baja = output<Docente>();

  readonly columnas: Columna<Docente>[] = [
    { titulo: 'Código', valor: (d) => d.codigo },
    { titulo: 'Docente', valor: (d) => `${d.apellido}, ${d.nombre}` },
    { titulo: 'DNI', valor: (d) => d.dni },
    { titulo: 'Correo', valor: (d) => d.email },
    { titulo: 'Especialidad', valor: (d) => d.especialidad },
    { titulo: 'Grado', valor: (d) => d.gradoAcademico },
    { titulo: 'Teléfono', valor: (d) => d.telefono },
    { titulo: 'Estado', valor: (d) => (d.estado ? 'Activo' : 'Inactivo'), clase: (d) => insigniaEstado(d.estado) },
  ];

  readonly acciones: AccionTabla<Docente>[] = [
    { clave: 'ver', titulo: 'Ver detalle', icono: 'bi-eye', variante: 'secundario', enlace: (f) => [RUTAS.admin.docentes, f.idDocente] },
    { clave: 'editar', titulo: 'Actualizar', icono: 'bi-pencil-square', variante: 'editar' },
    { clave: 'baja', titulo: 'Dar de baja', icono: 'bi-person-dash', variante: 'peligro', visible: (f) => f.estado },
  ];

  ejecutar(evento: { clave: string; fila: Docente }): void {
    if (evento.clave === 'editar') this.editar.emit(evento.fila);
    if (evento.clave === 'baja') this.baja.emit(evento.fila);
  }
}
