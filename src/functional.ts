// src/functional.ts
import { Task } from "./models";

/**
 * Funciones puras para ordenar/filtrar/stats (Programación Funcional)
 */

/** sortBy: devuelve una función comparadora para Array.sort */
export const sortBy = (key: keyof Task) => (a: Task, b: Task) => {
  const va: any = (a as any)[key];
  const vb: any = (b as any)[key];
  if (va == null && vb == null) return 0;
  if (va == null) return -1;
  if (vb == null) return 1;
  if (va < vb) return -1;
  if (va > vb) return 1;
  return 0;
};

/** filtra tareas por prioridad mínima (pure) */
export const filterByMinPriority = (min: number) => (tasks: Task[]) =>
  tasks.filter(t => t.priority >= min && t.state !== 'deleted');

/** devuelve las tareas vencidas (pure) */
export const tasksDue = (nowISO: string) => (tasks: Task[]) =>
  tasks.filter(t => t.dueDate != null && t.dueDate < nowISO && t.state !== 'deleted');

/** stats: total, por estado, por dificultad (pure) */
export const stats = (tasks: Task[]) => {
  const total = tasks.length;
  const byState = tasks.reduce((acc: any, t) => {
    acc[t.state] = (acc[t.state] || 0) + 1;
    return acc;
  }, {});
  const byDifficulty = tasks.reduce((acc: any, t) => {
    acc[t.difficulty] = (acc[t.difficulty] || 0) + 1;
    return acc;
  }, {});
  return { total, byState, byDifficulty };
};
