import { Component, input, output } from '@angular/core';
import { RUTAS } from '../../../../shared/routing/rutas';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { Tabla } from '../../../../shared/ui/tabla/tabla';
import { AccionTabla, Columna, insigniaEstado } from '../../../../shared/ui/tabla/tabla.model';
import { Usuario } from '../../models/usuario.model';

/** Columnas y acciones de la tabla de usuarios. */
@Component({
  selector: 'app-usuario-tabla',
  imports: [Tabla],
  templateUrl: './usuario-tabla.html',
})
export class UsuarioTabla {
  readonly usuarios = input.required<Usuario[]>();
  readonly cargando = input(false);
  readonly editar = output<Usuario>();
  readonly baja = output<Usuario>();
  readonly reactivar = output<Usuario>();

  readonly columnas: Columna<Usuario>[] = [
    { titulo: 'DNI', valor: (u) => u.dni },
    { titulo: 'Nombre', valor: (u) => `${u.apellido}, ${u.nombre}` },
    { titulo: 'Correo', valor: (u) => u.email },
    { titulo: 'Rol', valor: (u) => u.nombreRol },
    { titulo: 'Estado', valor: (u) => (u.estado ? 'Activo' : 'Inactivo'), clase: (u) => insigniaEstado(u.estado) },
    { titulo: 'Creación', valor: (u) => fechaCorta(u.fechaCreacion) },
  ];

  readonly acciones: AccionTabla<Usuario>[] = [
    { clave: 'ver', titulo: 'Ver detalle', icono: 'bi-eye', variante: 'secundario', enlace: (f) => [RUTAS.admin.usuarios, f.idUsuario] },
    { clave: 'editar', titulo: 'Actualizar', icono: 'bi-pencil-square', variante: 'editar' },
    { clave: 'baja', titulo: 'Dar de baja', icono: 'bi-person-dash', variante: 'peligro', visible: (f) => f.estado },
    { clave: 'reactivar', titulo: 'Reactivar', icono: 'bi-arrow-counterclockwise', variante: 'primario', visible: (f) => !f.estado },
  ];

  ejecutar(evento: { clave: string; fila: Usuario }): void {
    if (evento.clave === 'editar') this.editar.emit(evento.fila);
    if (evento.clave === 'baja') this.baja.emit(evento.fila);
    if (evento.clave === 'reactivar') this.reactivar.emit(evento.fila);
  }
}
