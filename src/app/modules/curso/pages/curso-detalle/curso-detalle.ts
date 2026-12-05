import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Ficha } from '../../../../shared/ui/ficha/ficha';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Curso } from '../../models/curso.model';
import { CursoService } from '../../services/curso.service';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';

@Component({
  selector: 'app-curso-detalle',
  imports: [Ficha, Encabezado, Alerta, Boton, RouterLink],
  templateUrl: './curso-detalle.html',
})
export class CursoDetalle {
  readonly rutas = RUTAS;
  private readonly servicio = inject(CursoService);
  private readonly route = inject(ActivatedRoute);
  readonly fecha = fechaCorta;
  readonly curso = signal<Curso | null>(null);
  readonly error = signal('');

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.servicio.obtener(id).subscribe({
        next: (curso) => { this.curso.set(curso); this.error.set(''); },
        error: (err: unknown) => this.error.set(mensajeError(err)),
      });
    });
  }
}
