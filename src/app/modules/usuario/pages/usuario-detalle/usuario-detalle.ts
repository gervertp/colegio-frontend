import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Ficha } from '../../../../shared/ui/ficha/ficha';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';

@Component({
  selector: 'app-usuario-detalle',
  imports: [Ficha, Encabezado, Alerta, Boton, RouterLink],
  templateUrl: './usuario-detalle.html',
})
export class UsuarioDetalle {
  readonly rutas = RUTAS;
  private readonly servicio = inject(UsuarioService);
  private readonly route = inject(ActivatedRoute);
  readonly fecha = fechaCorta;
  readonly usuario = signal<Usuario | null>(null);
  readonly error = signal('');

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.error.set('El identificador no es válido.');
        return;
      }
      this.servicio.obtener(id).subscribe({
        next: (usuario) => {
          this.usuario.set(usuario);
          this.error.set('');
        },
        error: (err: unknown) => this.error.set(mensajeError(err)),
      });
    });
  }
}
