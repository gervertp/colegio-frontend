import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Seccion } from '../models/seccion.model';
import { SeccionService } from '../services/seccion.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/ui/avisos';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { agruparPorNivelYGrado } from '../utils/agrupar-secciones';
import { coincide } from '../../../shared/utils/texto';
import { Buscador } from '../../../shared/ui/buscador';
import { ModalRegistro } from '../../../shared/ui/modal-registro';

@Component({
  selector: 'app-secciones',
  imports: [ModalRegistro, Buscador, ReactiveFormsModule],
  templateUrl: './secciones.html',
})
export class Secciones {
  private readonly servicio = inject(SeccionService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly porPagina = 8;
  readonly registros = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly editando = signal<Seccion | null>(null);
  readonly grupos = computed(() =>
    agruparPorNivelYGrado(this.registros().filter((item) => coincide([item.nombreSeccion, item.nivel, item.periodoAcademico], this.busqueda()))),
  );
  readonly gradoElegido = signal<{ nivel: 'PRIMARIA' | 'SECUNDARIA'; titulo: string } | null>(null);
  readonly gradoActual = computed(() => {
    const elegido = this.gradoElegido();
    if (!elegido) return null;
    const grado = agruparPorNivelYGrado(this.registros()).find((n) => n.nivel === elegido.nivel)?.grados.find((g) => g.titulo === elegido.titulo);
    return grado ? { ...elegido, secciones: grado.secciones } : null;
  });
  readonly seccionesDelGrado = computed(() =>
    (this.gradoActual()?.secciones ?? []).filter((item) => coincide([item.nombreSeccion, item.periodoAcademico], this.busqueda())),
  );
  readonly form = new FormGroup({
    nombreSeccion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    nivel: new FormControl<'PRIMARIA' | 'SECUNDARIA'>('SECUNDARIA', { nonNullable: true, validators: [Validators.required] }),
    periodoAcademico: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{4}$/)] }),
    capacidadMaxima: new FormControl(30, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  constructor() { this.cargar(); }
  buscar(texto: string): void { this.busqueda.set(texto); this.pagina.set(1); }
  cerrar(): void { this.dialogo()?.cerrar(); }

  verGrado(nivel: 'PRIMARIA' | 'SECUNDARIA', titulo: string): void { this.gradoElegido.set({ nivel, titulo }); this.busqueda.set(''); }
  volver(): void { this.gradoElegido.set(null); this.busqueda.set(''); }
  nivelTexto(nivel: string): string { return nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria'; }

  abrirNuevo(): void {
    this.editando.set(null); this.errorForm.set('');
    const grado = this.gradoActual();
    const numero = grado ? /^\d+/.exec(grado.titulo)?.[0] : null;
    this.form.reset({ nombreSeccion: numero ? `${numero}.° ` : '', nivel: grado?.nivel ?? 'SECUNDARIA', periodoAcademico: grado?.secciones[0]?.periodoAcademico ?? String(new Date().getFullYear()), capacidadMaxima: 30, estado: true });
    this.dialogo()?.abrir();
  }

  abrirEdicion(seccion: Seccion): void {
    this.editando.set(seccion); this.errorForm.set('');
    this.form.reset(seccion);
    this.dialogo()?.abrir();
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
