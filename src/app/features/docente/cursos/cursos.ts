import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Curso } from '../../../modelos/entidades';
import { CursoService } from '../../../servicios/curso.service';
import { mensajeError } from '../../../shared/mensaje-error';
import { coincide } from '../../../shared/texto';

@Component({
  selector: 'app-cursos-docente',
  imports: [RouterLink],
  templateUrl: './cursos.html',
})
export class CursosDocente {
  private readonly servicio = inject(CursoService);
  readonly porPagina = 8;
  readonly registros = signal<Curso[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly filtrados = computed(() => this.registros().filter((item) => coincide([item.nombre, item.nombreSeccion], this.busqueda())));
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.filtrados().length / this.porPagina))));

  constructor() {
    this.servicio.listar().subscribe({
      next: (lista) => { this.registros.set(lista); this.cargando.set(false); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }

  buscar(evento: Event): void { this.busqueda.set((evento.target as HTMLInputElement).value); this.pagina.set(1); }
}
