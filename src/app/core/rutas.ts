/** Todas las direcciones de la aplicación en un solo lugar. */
export const RUTAS = {
  login: '/login',
  accesoDenegado: '/acceso-denegado',
  noEncontrado: '/no-encontrado',
  admin: {
    inicio: '/admin/inicio',
    usuarios: '/admin/usuarios',
    alumnos: '/admin/alumnos',
    docentes: '/admin/docentes',
    secciones: '/admin/secciones',
    cursos: '/admin/cursos',
    matriculas: '/admin/matriculas',
    asignaciones: '/admin/asignaciones',
  },
  docente: {
    inicio: '/docente/inicio',
    cursos: '/docente/cursos',
    calificaciones: '/docente/calificaciones',
  },
  alumno: {
    inicio: '/alumno/inicio',
    cursos: '/alumno/cursos',
    notas: '/alumno/notas',
  },
} as const;
