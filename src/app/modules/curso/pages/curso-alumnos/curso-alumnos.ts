import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { CursoAlumnosTabla } from '../../components/curso-alumnos-tabla/curso-alumnos-tabla';
import { Alumno } from '../../../alumno/models/alumno.model';
import { Curso } from '../../models/curso.model';
import { AlumnoService } from '../../../alumno/services/alumno.service';
import { CursoService } from '../../services/curso.service';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { coincide } from '../../../../shared/utils/texto';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { RUTAS } from '../../../../shared/routing/rutas';

@Component({
  selector: 'app-curso-alumnos-docente',
  imports: [Encabezado, Alerta, Boton, Buscador, RouterLink, CursoAlumnosTabla],
  templateUrl: './curso-alumnos.html',
})
export class CursoAlumnosDocente {
  readonly rutas = RUTAS;
  private readonly cursosServicio = inject(CursoService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly route = inject(ActivatedRoute);
  readonly curso = signal<Curso | null>(null);
  readonly alumnos = signal<Alumno[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly filtrados = computed(() =>
    this.alumnos()
      .filter((a) => coincide([a.codigo, a.dni, a.nombre, a.apellido], this.busqueda()))
      .sort((a, b) => b.idAlumno - a.idAlumno),
  );

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({ curso: this.cursosServicio.obtener(id), alumnos: this.alumnosServicio.listar(id) }).subscribe({
      next: ({ curso, alumnos }) => { this.curso.set(curso); this.alumnos.set(alumnos); this.cargando.set(false); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }

  buscar(texto: string): void { this.busqueda.set(texto); }
}
