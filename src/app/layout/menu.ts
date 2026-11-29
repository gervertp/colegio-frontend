import { Rol } from '../core/modelos';

export interface ItemMenu {
  texto: string;
  icono: string;
  ruta: string;
  exacta?: boolean;
}

export const MENUS: Record<Rol, ItemMenu[]> = {
  ADMIN: [
    { texto: 'Inicio', icono: 'bi-grid-1x2', ruta: '/admin/inicio', exacta: true },
    { texto: 'Usuarios', icono: 'bi-people', ruta: '/admin/usuarios' },
    { texto: 'Alumnos', icono: 'bi-mortarboard', ruta: '/admin/alumnos' },
    { texto: 'Docentes', icono: 'bi-person-badge', ruta: '/admin/docentes' },
    { texto: 'Secciones', icono: 'bi-diagram-3', ruta: '/admin/secciones' },
    { texto: 'Cursos', icono: 'bi-journal-bookmark', ruta: '/admin/cursos' },
    { texto: 'Matrículas', icono: 'bi-card-checklist', ruta: '/admin/matriculas' },
    { texto: 'Asignaciones', icono: 'bi-person-workspace', ruta: '/admin/asignaciones' },
  ],
  DOCENTE: [
    { texto: 'Inicio', icono: 'bi-grid-1x2', ruta: '/docente/inicio', exacta: true },
    { texto: 'Cursos', icono: 'bi-journal-bookmark', ruta: '/docente/cursos' },
    { texto: 'Calificaciones', icono: 'bi-clipboard-check', ruta: '/docente/calificaciones' },
  ],
  ALUMNO: [
    { texto: 'Inicio', icono: 'bi-grid-1x2', ruta: '/alumno/inicio', exacta: true },
    { texto: 'Cursos', icono: 'bi-journal-bookmark', ruta: '/alumno/cursos' },
    { texto: 'Notas', icono: 'bi-award', ruta: '/alumno/notas' },
  ],
};
