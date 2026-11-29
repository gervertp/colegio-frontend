import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CuentaForm, controlesCuenta } from '../../../shared/cuenta-form';
import { forkJoin } from 'rxjs';
import { Docente, Usuario } from '../../../modelos/entidades';
import { DocenteService } from '../../../servicios/docente.service';
import { UsuarioService } from '../../../servicios/usuario.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/avisos';
import { mensajeError } from '../../../shared/mensaje-error';
import { Paginacion } from '../../../shared/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/paginar.pipe';
import { coincide, vacioANulo } from '../../../shared/texto';

@Component({
  selector: 'app-docentes',
  imports: [CuentaForm, FormsModule, ReactiveFormsModule, PaginarPipe, Paginacion],
  templateUrl: './docentes.html',
})
export class Docentes {
  private readonly servicio = inject(DocenteService);
  private readonly usuariosServicio = inject(UsuarioService);
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
  readonly porPagina = 8;
  readonly vincular = signal(false);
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
      .sort((a, b) => `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`, 'es')),
  );
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.filtrados().length / this.porPagina))));
  readonly form = new FormGroup({
    usuario: new FormGroup(controlesCuenta()),
    idUsuario: new FormControl<number | null>(null, Validators.required),
    especialidad: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(150)] }),
    gradoAcademico: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(100)] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
  });

  constructor() { this.cargar(); }

  buscar(evento: Event): void { this.busqueda.set((evento.target as HTMLInputElement).value); this.pagina.set(1); }
  cerrar(): void { if (!this.guardando()) this.dialogo()?.nativeElement.close(); }

  abrirNuevo(): void {
    this.editando.set(null);
    this.errorForm.set('');
    this.form.reset({ idUsuario: null, especialidad: '', gradoAcademico: '', telefono: '' });
    this.vincular.set(false);
    this.configurarCuenta();
    this.dialogo()?.nativeElement.showModal();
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
    this.configurarCuenta();
    this.dialogo()?.nativeElement.showModal();
  }

  cambiarVinculo(evento: Event): void {
    this.vincular.set((evento.target as HTMLInputElement).checked);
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

  guardar(): void {
    if (this.guardando()) return;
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
