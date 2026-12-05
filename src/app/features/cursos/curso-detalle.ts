import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Curso } from '../../modelos/entidades';
import { CursoService } from './curso.service';
import { fechaCorta } from '../../shared/fecha';
import { mensajeError } from '../../shared/mensaje-error';
import { RUTAS } from '../../core/rutas';

@Component({
  selector: 'app-curso-detalle',
  imports: [RouterLink],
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
