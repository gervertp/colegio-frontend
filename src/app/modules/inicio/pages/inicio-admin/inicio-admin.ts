import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { AlumnoService } from '../../../alumno/services/alumno.service';
import { AsignacionService } from '../../../asignacion/services/asignacion.service';
import { CursoService } from '../../../curso/services/curso.service';
import { DocenteService } from '../../../docente/services/docente.service';
import { MatriculaService } from '../../../matricula/services/matricula.service';
import { SeccionService } from '../../../seccion/services/seccion.service';
import { UsuarioService } from '../../../usuario/services/usuario.service';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';
import { TarjetaResumen } from '../../../../shared/ui/tarjeta-resumen/tarjeta-resumen';

interface Tarjeta { titulo: string; total: number; ruta: string; icono: string; }

@Component({
  selector: 'app-inicio-admin',
  imports: [Encabezado, Alerta, TarjetaResumen],
  templateUrl: './inicio-admin.html',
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
          { titulo: 'Usuarios', total: datos.usuarios.length, ruta: RUTAS.admin.usuarios, icono: 'bi-people' },
          { titulo: 'Alumnos', total: datos.alumnos.length, ruta: RUTAS.admin.alumnos, icono: 'bi-mortarboard' },
          { titulo: 'Docentes', total: datos.docentes.length, ruta: RUTAS.admin.docentes, icono: 'bi-person-badge' },
          { titulo: 'Secciones', total: datos.secciones.length, ruta: RUTAS.admin.secciones, icono: 'bi-diagram-3' },
          { titulo: 'Cursos', total: datos.cursos.length, ruta: RUTAS.admin.cursos, icono: 'bi-journal-bookmark' },
          { titulo: 'Matrículas', total: datos.matriculas.length, ruta: RUTAS.admin.matriculas, icono: 'bi-card-checklist' },
          { titulo: 'Asignaciones', total: datos.asignaciones.length, ruta: RUTAS.admin.asignaciones, icono: 'bi-person-workspace' },
        ]);
      },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
