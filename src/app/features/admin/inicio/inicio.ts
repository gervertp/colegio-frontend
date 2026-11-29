import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AlumnoService } from '../../../servicios/alumno.service';
import { AsignacionService } from '../../../servicios/asignacion.service';
import { CursoService } from '../../../servicios/curso.service';
import { DocenteService } from '../../../servicios/docente.service';
import { MatriculaService } from '../../../servicios/matricula.service';
import { SeccionService } from '../../../servicios/seccion.service';
import { UsuarioService } from '../../../servicios/usuario.service';
import { mensajeError } from '../../../shared/mensaje-error';

interface Tarjeta { titulo: string; total: number; ruta: string; icono: string; }

@Component({
  selector: 'app-inicio-admin',
  imports: [RouterLink],
  templateUrl: './inicio.html',
})
export class InicioAdmin {
  private readonly usuarios = inject(UsuarioService);
  private readonly alumnos = inject(AlumnoService);
  private readonly docentes = inject(DocenteService);
  private readonly secciones = inject(SeccionService);
  private readonly cursos = inject(CursoService);
  private readonly matriculas = inject(MatriculaService);
  private readonly asignaciones = inject(AsignacionService);
  readonly tarjetas = signal<Tarjeta[]>([]);
  readonly error = signal('');

  constructor() {
    forkJoin({
      usuarios: this.usuarios.listar(),
      alumnos: this.alumnos.listar(),
      docentes: this.docentes.listar(),
      secciones: this.secciones.listar(),
      cursos: this.cursos.listar(),
      matriculas: this.matriculas.listar(),
      asignaciones: this.asignaciones.listar(),
    }).subscribe({
      next: (datos) => {
        this.tarjetas.set([
          { titulo: 'Usuarios', total: datos.usuarios.length, ruta: '/admin/usuarios', icono: 'bi-people' },
          { titulo: 'Alumnos', total: datos.alumnos.length, ruta: '/admin/alumnos', icono: 'bi-mortarboard' },
          { titulo: 'Docentes', total: datos.docentes.length, ruta: '/admin/docentes', icono: 'bi-person-badge' },
          { titulo: 'Secciones', total: datos.secciones.length, ruta: '/admin/secciones', icono: 'bi-diagram-3' },
          { titulo: 'Cursos', total: datos.cursos.length, ruta: '/admin/cursos', icono: 'bi-journal-bookmark' },
          { titulo: 'Matrículas', total: datos.matriculas.length, ruta: '/admin/matriculas', icono: 'bi-card-checklist' },
          { titulo: 'Asignaciones', total: datos.asignaciones.length, ruta: '/admin/asignaciones', icono: 'bi-person-workspace' },
        ]);
      },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
