import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { controlesCuenta } from '../../../usuario/forms/controles-cuenta';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ComboBuscable, OpcionCombo } from '../../../../shared/ui/combo-buscable/combo-buscable';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { Pasos } from '../../../../shared/ui/pasos/pasos';
import { vacioANulo } from '../../../../shared/utils/texto';
import { CuentaForm } from '../../../usuario/components/cuenta-form/cuenta-form';
import { Usuario } from '../../../usuario/models/usuario.model';
import { Alumno } from '../../models/alumno.model';
import { AlumnoService } from '../../services/alumno.service';

/** Ventana de registro y edición de un alumno, en dos pasos: datos y cuenta. */
@Component({
  selector: 'app-alumno-form',
  imports: [Alerta, Campo, Boton, ModalRegistro, ComboBuscable, CuentaForm, Pasos, ReactiveFormsModule],
  templateUrl: './alumno-form.html',
})
export class AlumnoForm {
  private readonly servicio = inject(AlumnoService);
  private readonly dialogo = viewChild(ModalRegistro);

  /** Cuentas con rol ALUMNO que todavía no tienen ficha. */
  readonly disponibles = input<Usuario[]>([]);
  /** Se emite cuando se guardó con éxito, para que la página recargue la lista. */
  readonly guardado = output<void>();

  readonly vincular = signal(false);
  readonly paso = signal(1);
  readonly titulos = ['Datos personales', 'Cuenta de usuario'];
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly editando = signal<Alumno | null>(null);
  readonly unPaso = computed(() => this.vincular() && !this.editando());
  readonly opcionesCuentas = computed<OpcionCombo[]>(() =>
    this.disponibles().map((u) => ({ valor: u.idUsuario, etiqueta: `${u.apellido}, ${u.nombre} · ${u.dni} · ${u.email}` })));
  readonly form = new FormGroup({
    usuario: new FormGroup(controlesCuenta()),
    idUsuario: new FormControl<number | null>(null, Validators.required),
    dniApoderado: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(20), Validators.pattern(/^[0-9+() -]*$/)] }),
    fechaNacimiento: new FormControl('', { nonNullable: true, validators: [(c) => (c.value && c.value > new Date().toLocaleDateString('en-CA') ? { futura: true } : null)] }),
  });

  abrirNuevo(): void {
    this.editando.set(null);
    this.errorForm.set('');
    this.form.reset({ idUsuario: null, dniApoderado: '', telefono: '', fechaNacimiento: '' });
    this.vincular.set(false);
    this.paso.set(1);
    this.configurarCuenta();
    this.dialogo()?.abrir();
  }

  abrirEdicion(alumno: Alumno): void {
    this.editando.set(alumno);
    this.errorForm.set('');
    this.form.reset({
      usuario: { dni: alumno.dni, nombre: alumno.nombre, apellido: alumno.apellido, email: alumno.email, password: '' },
      idUsuario: alumno.idUsuario,
      dniApoderado: alumno.dniApoderado ?? '',
      telefono: alumno.telefono ?? '',
      fechaNacimiento: alumno.fechaNacimiento ?? '',
    });
    this.vincular.set(false);
    this.paso.set(1);
    this.configurarCuenta();
    this.dialogo()?.abrir();
  }

  cerrar(): void {
    if (this.guardando()) return;
    this.dialogo()?.cerrar();
  }

  cambiarVinculo(evento: Event): void {
    this.vincular.set((evento.target as HTMLInputElement).checked);
    this.paso.set(1);
    this.errorForm.set('');
    this.configurarCuenta();
  }

  private configurarCuenta(): void {
    const existente = this.vincular() && !this.editando();
    const cuenta = this.form.controls.usuario;
    if (existente) {
      cuenta.disable();
      this.form.controls.idUsuario.enable();
    } else {
      cuenta.enable();
      this.form.controls.idUsuario.disable();
    }
    const password = cuenta.controls.password;
    if (this.editando() || existente) password.removeValidators(Validators.required);
    else password.addValidators(Validators.required);
    password.updateValueAndValidity();
  }

  siguiente(): void {
    const cuenta = this.form.controls.usuario.controls;
    const controles = [cuenta.dni, cuenta.nombre, cuenta.apellido, ...['dniApoderado','telefono','fechaNacimiento'].map((k) => (this.form.controls as Record<string, AbstractControl>)[k])];
    if (controles.some((c) => c.invalid)) {
      controles.forEach((c) => c.markAsTouched());
      return;
    }
    this.errorForm.set('');
    this.paso.set(2);
  }

  guardar(): void {
    if (this.guardando()) return;
    if (!this.unPaso() && this.paso() === 1) {
      this.siguiente();
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const perfil = {
      dniApoderado: vacioANulo(valor.dniApoderado),
      telefono: vacioANulo(valor.telefono),
      fechaNacimiento: vacioANulo(valor.fechaNacimiento),
    };
    const actual = this.editando();
    this.guardando.set(true);
    this.errorForm.set('');
    const usuario = { ...valor.usuario, dni: valor.usuario.dni.trim(), nombre: valor.usuario.nombre.trim(),
      apellido: valor.usuario.apellido.trim(), email: valor.usuario.email.trim().toLowerCase(),
      password: valor.usuario.password || null };
    const peticion = actual
      ? this.servicio.editarCompleto(actual.idAlumno, { usuario, ficha: perfil })
      : this.vincular()
        ? this.servicio.crear({ idUsuario: Number(valor.idUsuario), ...perfil })
        : this.servicio.registrar({ usuario, ficha: perfil });
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        avisarOk(actual ? 'Alumno actualizado' : 'Alumno registrado');
        this.guardado.emit();
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.errorForm.set(mensajeError(err));
      },
    });
  }
}
