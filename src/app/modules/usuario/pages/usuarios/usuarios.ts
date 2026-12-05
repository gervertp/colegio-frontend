import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';
import { UsuarioForm } from '../../components/usuario-form/usuario-form';
import { UsuarioTabla } from '../../components/usuario-tabla/usuario-tabla';
import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  selector: 'app-usuarios',
  imports: [Encabezado, Alerta, Boton, Buscador, RouterLink, UsuarioTabla, UsuarioForm],
  templateUrl: './usuarios.html',
})
export class Usuarios {
  readonly rutas = RUTAS;
  private readonly servicio = inject(UsuarioService);
  readonly registros = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly filtrados = computed(() =>
    this.registros()
      .filter((item) => coincide([item.dni, item.nombre, item.apellido, item.email, item.nombreRol], this.busqueda()))
      .sort((a, b) => b.idUsuario - a.idUsuario),
  );
  constructor() {
    this.cargar();
  }

  buscar(texto: string): void {
    this.busqueda.set(texto);
  }

  async baja(usuario: Usuario): Promise<void> {
    const ok = await confirmar('Dar de baja', `El usuario ${usuario.nombre} ${usuario.apellido} quedará inactivo.`);
    if (!ok) return;
    this.servicio.eliminar(usuario.idUsuario).subscribe({
      next: () => {
        avisarOk('Usuario dado de baja');
        this.cargar();
      },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  reactivar(usuario: Usuario): void {
    this.servicio
      .actualizar(usuario.idUsuario, {
        dni: usuario.dni,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        password: null,
        nombreRol: usuario.nombreRol,
        estado: true,
      })
      .subscribe({
        next: () => {
          avisarOk('Usuario reactivado');
          this.cargar();
        },
        error: (err: unknown) => avisarError(mensajeError(err)),
      });
  }

  cargar(): void {
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: (lista) => {
        this.registros.set(lista);
        this.cargando.set(false);
        this.error.set('');
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeError(err));
      },
    });
  }
}
