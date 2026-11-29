import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Seccion } from '../../../modelos/entidades';
import { SeccionService } from '../../../servicios/seccion.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/avisos';
import { mensajeError } from '../../../shared/mensaje-error';
import { coincide } from '../../../shared/texto';

@Component({
  selector: 'app-secciones',
  imports: [ReactiveFormsModule],
  templateUrl: './secciones.html',
})
export class Secciones {
  private readonly servicio = inject(SeccionService);
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
  readonly porPagina = 8;
  readonly registros = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly editando = signal<Seccion | null>(null);
  readonly grupos = computed(() => {
    const visibles = this.registros().filter((item) => coincide([item.nombreSeccion, item.nivel, item.periodoAcademico], this.busqueda()));
    return (['PRIMARIA', 'SECUNDARIA'] as const)
      .map((nivel) => ({
        nivel,
        titulo: nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria',
        secciones: visibles.filter((item) => item.nivel === nivel).sort((a, b) => a.nombreSeccion.localeCompare(b.nombreSeccion, 'es')),
      }))
      .filter((grupo) => grupo.secciones.length > 0);
  });
  readonly form = new FormGroup({
    nombreSeccion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    nivel: new FormControl<'PRIMARIA' | 'SECUNDARIA'>('SECUNDARIA', { nonNullable: true, validators: [Validators.required] }),
    periodoAcademico: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(20)] }),
    capacidadMaxima: new FormControl(30, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  constructor() { this.cargar(); }
  buscar(evento: Event): void { this.busqueda.set((evento.target as HTMLInputElement).value); this.pagina.set(1); }
  cerrar(): void { this.dialogo()?.nativeElement.close(); }

  abrirNuevo(): void {
    this.editando.set(null); this.errorForm.set('');
    this.form.reset({ nombreSeccion: '', nivel: 'SECUNDARIA', periodoAcademico: '', capacidadMaxima: 30, estado: true });
    this.dialogo()?.nativeElement.showModal();
  }

  abrirEdicion(seccion: Seccion): void {
    this.editando.set(seccion); this.errorForm.set('');
    this.form.reset(seccion);
    this.dialogo()?.nativeElement.showModal();
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    const actual = this.editando();
    const datos = { nombreSeccion: valor.nombreSeccion.trim(), nivel: valor.nivel, periodoAcademico: valor.periodoAcademico.trim(), capacidadMaxima: Number(valor.capacidadMaxima) };
    this.guardando.set(true);
    const peticion = actual ? this.servicio.actualizar(actual.idSeccion, { ...datos, estado: valor.estado }) : this.servicio.crear(datos);
    peticion.subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Sección actualizada' : 'Sección registrada'); this.cargar(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }

  async baja(seccion: Seccion): Promise<void> {
    const ok = await confirmar('Dar de baja', `La sección ${seccion.nombreSeccion} quedará inactiva.`);
    if (!ok) return;
    this.servicio.eliminar(seccion.idSeccion).subscribe({
      next: () => { avisarOk('Sección dada de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: (lista) => { this.registros.set(lista); this.cargando.set(false); this.error.set(''); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
