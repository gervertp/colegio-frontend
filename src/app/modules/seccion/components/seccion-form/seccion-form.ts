import { Component, inject, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { PieModal } from '../../../../shared/ui/pie-modal/pie-modal';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { Seccion } from '../../models/seccion.model';
import { SeccionService } from '../../services/seccion.service';

interface GradoElegido {
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  titulo: string;
  secciones: Seccion[];
}

/** Ventana de registro y edición de una sección. */
@Component({
  selector: 'app-seccion-form',
  imports: [Alerta, Campo, PieModal, ModalRegistro, ReactiveFormsModule],
  templateUrl: './seccion-form.html',
})
export class SeccionForm {
  private readonly servicio = inject(SeccionService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly guardado = output<void>();
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly editando = signal<Seccion | null>(null);
  readonly form = new FormGroup({
    nombreSeccion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    nivel: new FormControl<'PRIMARIA' | 'SECUNDARIA'>('SECUNDARIA', { nonNullable: true, validators: [Validators.required] }),
    periodoAcademico: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{4}$/)] }),
    capacidadMaxima: new FormControl(30, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  cerrar(): void { this.dialogo()?.cerrar(); }

  abrirNuevo(grado: GradoElegido | null = null): void {
    this.editando.set(null); this.errorForm.set('');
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
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Sección actualizada' : 'Sección registrada'); this.guardado.emit(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }
}
