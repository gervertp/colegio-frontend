import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';
import { SeccionesSelector } from '../../../seccion/components/secciones-selector/secciones-selector';
import { Seccion } from '../../../seccion/models/seccion.model';
import { SeccionService } from '../../../seccion/services/seccion.service';
import { agruparPorNivelYGrado } from '../../../seccion/utils/agrupar-secciones';
import { nivelTexto } from '../../../seccion/utils/nivel-texto';
import { CursoForm } from '../../components/curso-form/curso-form';
import { CursoTabla } from '../../components/curso-tabla/curso-tabla';
import { Curso } from '../../models/curso.model';
import { CursoService } from '../../services/curso.service';

@Component({
  selector: 'app-cursos',
  imports: [Encabezado, Alerta, Boton, Buscador, SeccionesSelector, CursoTabla, CursoForm],
  templateUrl: './cursos-admin.html',
})
export class Cursos {
  private readonly servicio = inject(CursoService);
  private readonly seccionesServicio = inject(SeccionService);
  readonly nivelTexto = nivelTexto;
  readonly registros = signal<Curso[]>([]);
  readonly secciones = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly seccionId = signal<number | null>(null);
  readonly seccionActual = computed(() => this.secciones().find((seccion) => seccion.idSeccion === this.seccionId()) ?? null);
  readonly grupos = computed(() =>
    agruparPorNivelYGrado(this.secciones().filter((seccion) => coincide([seccion.nombreSeccion, seccion.nivel, seccion.periodoAcademico], this.busqueda()))),
  );
  readonly cursosSeccion = computed(() => {
    const id = this.seccionId();
    return this.registros()
      .filter((item) => item.idSeccion === id && coincide([item.nombre, item.descripcion], this.busqueda()))
      .sort((a, b) => b.idCurso - a.idCurso);
  });
  readonly detalle = (seccion: Seccion) => `${this.cantidad(seccion.idSeccion)} cursos · cupo ${seccion.capacidadMaxima}`;

  constructor() { this.cargar(); }
  buscar(texto: string): void { this.busqueda.set(texto); }
  elegir(id: number): void { this.seccionId.set(id); this.busqueda.set(''); }
  volver(): void { this.seccionId.set(null); this.busqueda.set(''); }
  cantidad(id: number): number { return this.registros().filter((curso) => curso.idSeccion === id).length; }

  async baja(curso: Curso): Promise<void> {
    const ok = await confirmar('Dar de baja', `El curso ${curso.nombre} quedará inactivo.`);
    if (!ok) return;
    this.servicio.eliminar(curso.idCurso).subscribe({
      next: () => { avisarOk('Curso dado de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({ cursos: this.servicio.listar(), secciones: this.seccionesServicio.listar() }).subscribe({
      next: ({ cursos, secciones }) => { this.registros.set(cursos); this.secciones.set(secciones); this.cargando.set(false); this.error.set(''); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
