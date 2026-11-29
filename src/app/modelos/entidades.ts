export interface Usuario {
  idUsuario: number;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  fechaCreacion: string;
  nombreRol: string;
}

export interface Alumno {
  idAlumno: number;
  idUsuario: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  dniApoderado: string | null;
  telefono: string | null;
  fechaNacimiento: string | null;
}

export interface Docente {
  idDocente: number;
  idUsuario: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  estado: boolean;
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

export interface Seccion {
  idSeccion: number;
  nombreSeccion: string;
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  periodoAcademico: string;
  capacidadMaxima: number;
  estado: boolean;
}

export interface Curso {
  idCurso: number;
  idSeccion: number;
  nombreSeccion: string;
  periodoAcademico: string;
  nombre: string;
  descripcion: string | null;
  nombresDocentes: string;
  estado: boolean;
  fechaCreacion: string;
}

export interface Matricula {
  idMatricula: number;
  idAlumno: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  idSeccion: number;
  nombreSeccion: string;
  periodoAcademico: string;
  fechaMatricula: string;
  estado: boolean;
}

export interface Asignacion {
  idAsignacion: number;
  idDocente: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  idCurso: number;
  nombreCurso: string;
  idSeccion: number;
  nombreSeccion: string;
  estado: boolean;
  fechaAsignacion: string;
}

export interface Nota {
  idNota: number;
  idCurso: number;
  nombreCurso: string;
  idAlumno: number;
  codigo: string;
  dni: string;
  nombre: string;
  apellido: string;
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
  fechaRegistro: string;
}

export interface Promedio {
  idAlumno: number;
  idCurso: number;
  cantidad: number;
  promedio: number | null;
}
