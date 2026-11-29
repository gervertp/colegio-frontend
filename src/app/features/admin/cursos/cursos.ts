import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Curso, Seccion } from '../../../modelos/entidades';
import { CursoService } from '../../../servicios/curso.service';
import { SeccionService } from '../../../servicios/seccion.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/avisos';
import { mensajeError } from '../../../shared/mensaje-error';
import { Paginacion } from '../../../shared/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/paginar.pipe';
import { coincide, vacioANulo } from '../../../shared/texto';

@Component({
  selector: 'app-cursos',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, PaginarPipe, Paginacion],
  templateUrl: './cursos.html',
})
export class Cursos {
  private readonly servicio = inject(CursoService);
  private readonly seccionesServicio = inject(SeccionService);
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
  readonly porPagina = 8;
  readonly registros = signal<Curso[]>([]);
  readonly secciones = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly editando = signal<Curso | null>(null);
  readonly seccionId = signal<number | null>(null);
  readonly seccionesActivas = computed(() => this.secciones().filter((seccion) => seccion.estado));
  readonly seccionActual = computed(() => this.secciones().find((seccion) => seccion.idSeccion === this.seccionId()) ?? null);
  readonly grupos = computed(() => {
    const visibles = this.secciones().filter((seccion) => coincide([seccion.nombreSeccion, seccion.nivel, seccion.periodoAcademico], this.busqueda()));
    return (['PRIMARIA', 'SECUNDARIA'] as const)
      .map((nivel) => ({
        nivel,
        titulo: nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria',
        secciones: visibles
          .filter((seccion) => seccion.nivel === nivel)
          .sort((a, b) => a.nombreSeccion.localeCompare(b.nombreSeccion, 'es')),
      }))
      .filter((grupo) => grupo.secciones.length > 0);
  });
  readonly cursosSeccion = computed(() => {
    const id = this.seccionId();
    return this.registros()
      .filter((item) => item.idSeccion === id && coincide([item.nombre, item.descripcion], this.busqueda()))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  });
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.cursosSeccion().length / this.porPagina))));
  readonly form = new FormGroup({
    idSeccion: new FormControl<number | null>(null, Validators.required),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] }),
    descripcion: new FormControl('', { nonNullable: true }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  constructor() { this.cargar(); }
  buscar(evento: Event): void { this.busqueda.set((evento.target as HTMLInputElement).value); this.pagina.set(1); }
  cerrar(): void { this.dialogo()?.nativeElement.close(); }
  elegir(id: number): void { this.seccionId.set(id); this.busqueda.set(''); this.pagina.set(1); }
  volver(): void { this.seccionId.set(null); this.busqueda.set(''); this.pagina.set(1); }
  cantidad(id: number): number { return this.registros().filter((curso) => curso.idSeccion === id).length; }
  nivelTexto(nivel: string): string { return nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria'; }

  abrirNuevo(): void {
    this.editando.set(null); this.errorForm.set('');
    this.form.reset({ idSeccion: this.seccionId(), nombre: '', descripcion: '', estado: true });
    this.dialogo()?.nativeElement.showModal();
  }

  abrirEdicion(curso: Curso): void {
    this.editando.set(curso); this.errorForm.set('');
    this.form.reset({ idSeccion: curso.idSeccion, nombre: curso.nombre, descripcion: curso.descripcion ?? '', estado: curso.estado });
    this.dialogo()?.nativeElement.showModal();
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    const datos = { idSeccion: Number(valor.idSeccion), nombre: valor.nombre.trim(), descripcion: vacioANulo(valor.descripcion) };
    const actual = this.editando();
    this.guardando.set(true);
    const peticion = actual ? this.servicio.actualizar(actual.idCurso, { ...datos, estado: valor.estado }) : this.servicio.crear(datos);
    peticion.subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Curso actualizado' : 'Curso registrado'); this.cargar(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }

  async baja(curso: Curso): Promise<void> {
    const ok = await confirmar('Dar de baja', `El curso ${curso.nombre} quedará inactivo.`);
    if (!ok) return;
    this.servicio.eliminar(curso.idCurso).subscribe({
      next: () => { avisarOk('Curso dado de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({ cursos: this.servicio.listar(), secciones: this.seccionesServicio.listar() }).subscribe({
      next: ({ cursos, secciones }) => { this.registros.set(cursos); this.secciones.set(secciones); this.cargando.set(false); this.error.set(''); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
