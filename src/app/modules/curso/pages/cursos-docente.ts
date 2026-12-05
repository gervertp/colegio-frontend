import { Component, inject, signal } from '@angular/core';
import { Curso } from '../models/curso.model';
import { CursoService } from '../services/curso.service';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { PaginaCursos } from '../components/pagina-cursos';
import { RUTAS } from '../../../shared/routing/rutas';

@Component({
  selector: 'app-cursos-docente',
  imports: [PaginaCursos],
  template: `
    <app-pagina-cursos [cursos]="registros()" [cargando]="cargando()" [error]="error()"
      mensajeVacio="No tienes cursos asignados." [mostrarDocente]="false" textoBoton="Ver curso" [rutaBase]="rutas.docente.cursos" />
  `,
})
export class CursosDocente {
  readonly rutas = RUTAS;
  private readonly servicio = inject(CursoService);
  readonly registros = signal<Curso[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');

  constructor() {
    this.servicio.listar().subscribe({
      next: (lista) => { this.registros.set(lista); this.cargando.set(false); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
