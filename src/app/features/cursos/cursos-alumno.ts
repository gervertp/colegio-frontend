import { Component, inject, signal } from '@angular/core';
import { Curso } from '../../modelos/entidades';
import { CursoService } from './curso.service';
import { mensajeError } from '../../shared/mensaje-error';
import { PaginaCursos } from '../../shared/ui/pagina-cursos';
import { RUTAS } from '../../core/rutas';

@Component({
  selector: 'app-cursos-alumno',
  imports: [PaginaCursos],
  template: `
    <app-pagina-cursos [cursos]="registros()" [cargando]="cargando()" [error]="error()"
      mensajeVacio="No tienes cursos de una matrícula activa." [mostrarDocente]="true" textoBoton="Ver notas" [rutaBase]="rutas.alumno.cursos" />
  `,
})
export class CursosAlumno {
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
