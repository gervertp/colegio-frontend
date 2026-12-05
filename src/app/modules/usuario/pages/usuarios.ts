import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Usuario } from '../models/usuario.model';
import { UsuarioService } from '../services/usuario.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/ui/avisos';
import { fechaCorta } from '../../../shared/utils/fecha';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { Paginacion } from '../../../shared/ui/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/pipes/paginar.pipe';
import { coincide } from '../../../shared/utils/texto';
import { Buscador } from '../../../shared/ui/buscador';
import { RUTAS } from '../../../shared/routing/rutas';
import { ModalRegistro } from '../../../shared/ui/modal-registro';

@Component({
  selector: 'app-usuarios',
  imports: [ModalRegistro, Buscador, ReactiveFormsModule, RouterLink, PaginarPipe, Paginacion],
  templateUrl: './usuarios.html',
})
export class Usuarios {
  readonly rutas = RUTAS;
  private readonly servicio = inject(UsuarioService);
  private readonly dialogo = viewChild(ModalRegistro);

  readonly porPagina = 8;
  readonly fecha = fechaCorta;
  readonly registros = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly editando = signal<Usuario | null>(null);
  readonly filtrados = computed(() =>
    this.registros()
      .filter((item) => coincide([item.dni, item.nombre, item.apellido, item.email, item.nombreRol], this.busqueda()))
      .sort((a, b) => b.idUsuario - a.idUsuario),
  );
  readonly paginaVisible = computed(() => {
    const max = Math.max(1, Math.ceil(this.filtrados().length / this.porPagina));
    return Math.min(this.pagina(), max);
  });
  readonly form = new FormGroup({
    dni: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)] }),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(150)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.minLength(8), Validators.maxLength(72)] }),
    nombreRol: new FormControl('ADMIN', { nonNullable: true, validators: [Validators.required] }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  constructor() {
    this.cargar();
  }

  buscar(texto: string): void {
    this.busqueda.set(texto);
    this.pagina.set(1);
  }

  abrirNuevo(): void {
    this.editando.set(null);
    this.errorForm.set('');
    this.form.reset({ dni: '', nombre: '', apellido: '', email: '', password: '', nombreRol: 'ADMIN', estado: true });
    this.form.controls.password.addValidators(Validators.required);
    this.form.controls.password.updateValueAndValidity();
    this.dialogo()?.abrir();
  }

  abrirEdicion(usuario: Usuario): void {
    this.editando.set(usuario);
    this.errorForm.set('');
    this.form.reset({
      dni: usuario.dni,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      password: '',
      nombreRol: usuario.nombreRol,
      estado: usuario.estado,
    });
    this.form.controls.password.removeValidators(Validators.required);
    this.form.controls.password.updateValueAndValidity();
    this.dialogo()?.abrir();
  }

  cerrar(): void {
    this.dialogo()?.cerrar();
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const actual = this.editando();
    this.guardando.set(true);
    this.errorForm.set('');
    const comun = {
      dni: valor.dni.trim(),
      nombre: valor.nombre.trim(),
      apellido: valor.apellido.trim(),
      email: valor.email.trim().toLowerCase(),
      nombreRol: valor.nombreRol,
    };
    const peticion = actual
      ? this.servicio.actualizar(actual.idUsuario, { ...comun, password: valor.password ? valor.password : null, estado: valor.estado })
      : this.servicio.crear({ ...comun, password: valor.password });
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        avisarOk(actual ? 'Usuario actualizado' : 'Usuario registrado');
        this.cargar();
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.errorForm.set(mensajeError(err));
      },
    });
  }

  async baja(usuario: Usuario): Promise<void> {
    const ok = await confirmar('Dar de baja', `El usuario ${usuario.nombre} ${usuario.apellido} quedará inactivo.`);
    if (!ok) return;
    this.servicio.eliminar(usuario.idUsuario).subscribe({
      next: () => {
        avisarOk('Usuario dado de baja');
        this.cargar();
      },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  reactivar(usuario: Usuario): void {
    this.servicio
      .actualizar(usuario.idUsuario, {
        dni: usuario.dni,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        password: null,
        nombreRol: usuario.nombreRol,
        estado: true,
      })
      .subscribe({
        next: () => {
          avisarOk('Usuario reactivado');
          this.cargar();
        },
        error: (err: unknown) => avisarError(mensajeError(err)),
      });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: (lista) => {
        this.registros.set(lista);
        this.cargando.set(false);
        this.error.set('');
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeError(err));
      },
    });
  }
}
