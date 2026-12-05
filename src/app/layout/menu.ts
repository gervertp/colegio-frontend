import { Rol } from '../modules/auth/models/sesion.model';
import { RUTAS } from '../shared/routing/rutas';

export interface ItemMenu {
  texto: string;
  icono: string;
  ruta: string;
  exacta?: boolean;
}

export const MENUS: Record<Rol, ItemMenu[]> = {
  ADMIN: [
    { texto: 'Inicio', icono: 'bi-grid-1x2', ruta: RUTAS.admin.inicio, exacta: true },
    { texto: 'Usuarios', icono: 'bi-people', ruta: RUTAS.admin.usuarios },
    { texto: 'Alumnos', icono: 'bi-mortarboard', ruta: RUTAS.admin.alumnos },
    { texto: 'Docentes', icono: 'bi-person-badge', ruta: RUTAS.admin.docentes },
    { texto: 'Secciones', icono: 'bi-diagram-3', ruta: RUTAS.admin.secciones },
    { texto: 'Cursos', icono: 'bi-journal-bookmark', ruta: RUTAS.admin.cursos },
    { texto: 'Matrículas', icono: 'bi-card-checklist', ruta: RUTAS.admin.matriculas },
    { texto: 'Asignaciones', icono: 'bi-person-workspace', ruta: RUTAS.admin.asignaciones },
  ],
  DOCENTE: [
    { texto: 'Inicio', icono: 'bi-grid-1x2', ruta: RUTAS.docente.inicio, exacta: true },
    { texto: 'Cursos', icono: 'bi-journal-bookmark', ruta: RUTAS.docente.cursos },
    { texto: 'Calificaciones', icono: 'bi-clipboard-check', ruta: RUTAS.docente.calificaciones },
  ],
  ALUMNO: [
    { texto: 'Inicio', icono: 'bi-grid-1x2', ruta: RUTAS.alumno.inicio, exacta: true },
    { texto: 'Cursos', icono: 'bi-journal-bookmark', ruta: RUTAS.alumno.cursos },
    { texto: 'Notas', icono: 'bi-award', ruta: RUTAS.alumno.notas },
  ],
};
