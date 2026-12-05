import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Curso } from '../../../curso/models/curso.model';
import { CalificacionService } from '../../../calificacion/services/calificacion.service';
import { CursoService } from '../../../curso/services/curso.service';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';
import { TarjetaResumen } from '../../../../shared/ui/tarjeta-resumen/tarjeta-resumen';

@Component({
  selector: 'app-inicio-docente',
  imports: [Encabezado, Alerta, TarjetaResumen],
  templateUrl: './inicio-docente.html',
})
export class InicioDocente {
  readonly rutas = RUTAS;
  private readonly cursosServicio = inject(CursoService);
  private readonly notasServicio = inject(CalificacionService);
  readonly cursos = signal<Curso[]>([]);
  readonly notas = signal(0);
  readonly error = signal('');

  constructor() {
    forkJoin({ cursos: this.cursosServicio.listar(), notas: this.notasServicio.listar() }).subscribe({
      next: (datos) => { this.cursos.set(datos.cursos); this.notas.set(datos.notas.length); },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
