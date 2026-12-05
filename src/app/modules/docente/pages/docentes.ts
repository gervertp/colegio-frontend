import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ComboBuscable, OpcionCombo } from '../../../shared/ui/combo-buscable';
import { CuentaForm, controlesCuenta } from '../../usuario/components/cuenta-form';
import { Pasos } from '../../../shared/ui/pasos';
import { Docente } from '../models/docente.model';
import { Usuario } from '../../usuario/models/usuario.model';
import { DocenteService } from '../services/docente.service';
import { UsuarioService } from '../../usuario/services/usuario.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/ui/avisos';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { Paginacion } from '../../../shared/ui/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/pipes/paginar.pipe';
import { coincide, vacioANulo } from '../../../shared/utils/texto';
import { Buscador } from '../../../shared/ui/buscador';
import { RUTAS } from '../../../shared/routing/rutas';
import { ModalRegistro } from '../../../shared/ui/modal-registro';

@Component({
  selector: 'app-docentes',
  imports: [ModalRegistro, Buscador, ComboBuscable, RouterLink, CuentaForm, Pasos, FormsModule, ReactiveFormsModule, PaginarPipe, Paginacion],
  templateUrl: './docentes.html',
})
export class Docentes {
  readonly rutas = RUTAS;
  private readonly servicio = inject(DocenteService);
  private readonly usuariosServicio = inject(UsuarioService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly porPagina = 8;
  readonly vincular = signal(false);
  readonly paso = signal(1);
  readonly titulos = ['Datos personales', 'Cuenta de usuario'];
  readonly unPaso = computed(() => this.vincular() && !this.editando());
  readonly registros = signal<Docente[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly editando = signal<Docente | null>(null);
  readonly disponibles = computed(() => {
    const usados = new Set(this.registros().map((item) => item.idUsuario));
    return this.usuarios().filter((usuario) => usuario.nombreRol === 'DOCENTE' && usuario.estado && !usados.has(usuario.idUsuario));
  });
  readonly filtrados = computed(() =>
    this.registros()
      .filter((item) => coincide([item.codigo, item.dni, item.nombre, item.apellido, item.email, item.especialidad], this.busqueda()))
      .sort((a, b) => b.idDocente - a.idDocente),
  );
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.filtrados().length / this.porPagina))));
  readonly opcionesCuentas = computed<OpcionCombo[]>(() =>
    this.disponibles().map((u) => ({ valor: u.idUsuario, etiqueta: `${u.apellido}, ${u.nombre} · ${u.dni} · ${u.email}` })));
  readonly form = new FormGroup({
    usuario: new FormGroup(controlesCuenta()),
    idUsuario: new FormControl<number | null>(null, Validators.required),
    especialidad: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)] }),
    gradoAcademico: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(100)] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20), Validators.pattern(/^[0-9+() -]*$/)] }),
  });

  constructor() { this.cargar(); }

  buscar(texto: string): void { this.busqueda.set(texto); this.pagina.set(1); }
  cerrar(): void { if (!this.guardando()) this.dialogo()?.cerrar(); }

  abrirNuevo(): void {
    this.editando.set(null);
    this.errorForm.set('');
    this.form.reset({ idUsuario: null, especialidad: '', gradoAcademico: '', telefono: '' });
    this.vincular.set(false);
    this.paso.set(1);
    this.configurarCuenta();
    this.dialogo()?.abrir();
  }

  abrirEdicion(docente: Docente): void {
    this.editando.set(docente);
    this.errorForm.set('');
    this.form.reset({
      usuario: { dni: docente.dni, nombre: docente.nombre, apellido: docente.apellido, email: docente.email, password: '' },
      idUsuario: docente.idUsuario,
      especialidad: docente.especialidad ?? '',
      gradoAcademico: docente.gradoAcademico ?? '',
      telefono: docente.telefono ?? '',
    });
    this.vincular.set(false);
    this.paso.set(1);
    this.configurarCuenta();
    this.dialogo()?.abrir();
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
    const controles = [cuenta.dni, cuenta.nombre, cuenta.apellido, ...['especialidad','gradoAcademico','telefono'].map((k) => (this.form.controls as Record<string, AbstractControl>)[k])];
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
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    const perfil = {
      especialidad: vacioANulo(valor.especialidad),
      gradoAcademico: vacioANulo(valor.gradoAcademico),
      telefono: vacioANulo(valor.telefono),
    };
    const actual = this.editando();
    this.guardando.set(true);
    this.errorForm.set('');
    const usuario = { ...valor.usuario, dni: valor.usuario.dni.trim(), nombre: valor.usuario.nombre.trim(),
      apellido: valor.usuario.apellido.trim(), email: valor.usuario.email.trim().toLowerCase(),
      password: valor.usuario.password || null };
    const peticion = actual
      ? this.servicio.editarCompleto(actual.idDocente, { usuario, ficha: perfil })
      : this.vincular()
        ? this.servicio.crear({ idUsuario: Number(valor.idUsuario), ...perfil })
        : this.servicio.registrar({ usuario, ficha: perfil });
    peticion.subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Docente actualizado' : 'Docente registrado'); this.cargar(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }

  async baja(docente: Docente): Promise<void> {
    const ok = await confirmar('Dar de baja', `Se desactivará el usuario de ${docente.nombre} ${docente.apellido}.`);
    if (!ok) return;
    this.servicio.eliminar(docente.idDocente).subscribe({
      next: () => { avisarOk('Docente dado de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({ docentes: this.servicio.listar(), usuarios: this.usuariosServicio.listar() }).subscribe({
      next: ({ docentes, usuarios }) => { this.registros.set(docentes); this.usuarios.set(usuarios); this.cargando.set(false); this.error.set(''); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
