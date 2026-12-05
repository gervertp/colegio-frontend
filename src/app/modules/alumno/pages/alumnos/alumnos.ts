import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';
import { Usuario } from '../../../usuario/models/usuario.model';
import { UsuarioService } from '../../../usuario/services/usuario.service';
import { AlumnoForm } from '../../components/alumno-form/alumno-form';
import { AlumnoTabla } from '../../components/alumno-tabla/alumno-tabla';
import { Alumno } from '../../models/alumno.model';
import { AlumnoService } from '../../services/alumno.service';

@Component({
  selector: 'app-alumnos',
  imports: [Encabezado, Alerta, Boton, Buscador, AlumnoTabla, AlumnoForm],
  templateUrl: './alumnos.html',
})
export class Alumnos {
  private readonly servicio = inject(AlumnoService);
  private readonly usuariosServicio = inject(UsuarioService);
  readonly registros = signal<Alumno[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly disponibles = computed(() => {
    const usados = new Set(this.registros().map((item) => item.idUsuario));
    return this.usuarios().filter((usuario) => usuario.nombreRol === 'ALUMNO' && usuario.estado && !usados.has(usuario.idUsuario));
  });
  readonly filtrados = computed(() =>
    this.registros()
      .filter((item) => coincide([item.codigo, item.dni, item.nombre, item.apellido, item.email, item.telefono], this.busqueda()))
      .sort((a, b) => b.idAlumno - a.idAlumno),
  );

  constructor() {
    this.cargar();
  }

  buscar(texto: string): void {
    this.busqueda.set(texto);
  }

  async baja(alumno: Alumno): Promise<void> {
    const ok = await confirmar('Dar de baja', `Se desactivará el usuario de ${alumno.nombre} ${alumno.apellido}.`);
    if (!ok) return;
    this.servicio.eliminar(alumno.idAlumno).subscribe({
      next: () => {
        avisarOk('Alumno dado de baja');
        this.cargar();
      },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({ alumnos: this.servicio.listar(), usuarios: this.usuariosServicio.listar() }).subscribe({
      next: ({ alumnos, usuarios }) => {
        this.registros.set(alumnos);
        this.usuarios.set(usuarios);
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
