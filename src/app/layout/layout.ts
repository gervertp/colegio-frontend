import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Boton } from '../shared/ui/boton/boton';
import { etiquetaRol } from '../modules/auth/models/sesion.model';
import { RUTAS } from '../shared/routing/rutas';
import { SesionService } from '../shared/security/sesion.service';
import { MENUS } from './menu';

@Component({
  selector: 'app-layout',
  imports: [Boton, RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './layout.css',
  templateUrl: './layout.html',
})
export class Layout implements OnInit {
  private readonly router = inject(Router);
  private readonly sesionService = inject(SesionService);

  readonly menuCompacto = signal(false);
  readonly titulo = signal('Inicio');
  readonly sesion = this.sesionService.sesion;
  readonly menu = computed(() => {
    const rol = this.sesion()?.rol;
    return rol ? MENUS[rol] : [];
  });
  readonly rolTexto = computed(() => {
    const rol = this.sesion()?.rol;
    return rol ? etiquetaRol(rol) : '';
  });

  ngOnInit(): void {
    this.leerTitulo();
    this.router.events.pipe(filter((evento) => evento instanceof NavigationEnd)).subscribe(() => this.leerTitulo());
  }

  alternarMenu(): void {
    this.menuCompacto.update((valor) => !valor);
  }

  cerrarSesion(): void {
    this.sesionService.cerrar();
    void this.router.navigate([RUTAS.login]);
  }

  private leerTitulo(): void {
    let ruta = this.router.routerState.root;
    let titulo = 'Inicio';
    while (ruta.firstChild) {
      ruta = ruta.firstChild;
      const valor = ruta.snapshot.title;
      if (typeof valor === 'string') titulo = valor;
    }
    this.titulo.set(titulo);
  }
}
