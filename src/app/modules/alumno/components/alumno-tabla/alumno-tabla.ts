import { Component, input, output } from '@angular/core';
import { RUTAS } from '../../../../shared/routing/rutas';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { AccionTabla, Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Alumno } from '../../models/alumno.model';

/** Columnas y acciones de la tabla de alumnos. */
@Component({
  selector: 'app-alumno-tabla',
  imports: [Tabla],
  templateUrl: './alumno-tabla.html',
})
export class AlumnoTabla {
  readonly alumnos = input.required<Alumno[]>();
  readonly cargando = input(false);
  readonly editar = output<Alumno>();
  readonly baja = output<Alumno>();

  readonly columnas: Columna<Alumno>[] = [
    { titulo: 'Código', valor: (a) => a.codigo },
    { titulo: 'Alumno', valor: (a) => `${a.apellido}, ${a.nombre}` },
    { titulo: 'DNI', valor: (a) => a.dni },
    { titulo: 'Correo', valor: (a) => a.email },
    { titulo: 'Apoderado', valor: (a) => a.dniApoderado },
    { titulo: 'Teléfono', valor: (a) => a.telefono },
    { titulo: 'Nacimiento', valor: (a) => fechaCorta(a.fechaNacimiento) },
    { titulo: 'Estado', valor: (a) => (a.estado ? 'Activo' : 'Inactivo'), clase: (a) => insigniaEstado(a.estado) },
  ];

  readonly acciones: AccionTabla<Alumno>[] = [
    { clave: 'ver', titulo: 'Ver detalle', icono: 'bi-eye', variante: 'secundario', enlace: (f) => [RUTAS.admin.alumnos, f.idAlumno] },
    { clave: 'editar', titulo: 'Actualizar', icono: 'bi-pencil-square', variante: 'editar' },
    { clave: 'baja', titulo: 'Dar de baja', icono: 'bi-person-dash', variante: 'peligro', visible: (f) => f.estado },
  ];

  ejecutar(evento: { clave: string; fila: Alumno }): void {
    if (evento.clave === 'editar') this.editar.emit(evento.fila);
    if (evento.clave === 'baja') this.baja.emit(evento.fila);
  }
}
