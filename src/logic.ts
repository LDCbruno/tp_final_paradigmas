// src/logic.ts
import { Task } from "./models";

/**
 * Predicados e inferencias simples (Programación Lógica)
 */
export type Predicate = (t: Task) => boolean;

export const isHighPriority: Predicate = (t) => t.priority >= 4 && t.state !== 'deleted';
export const isOverdue: Predicate = (t) => !!t.dueDate && new Date(t.dueDate) < new Date() && t.state !== 'deleted';
export const relatedToTask = (id: string): Predicate => (t) => (t.relatedTo || []).includes(id) && t.state !== 'deleted';

export const query = (tasks: Task[], pred: Predicate) => tasks.filter(pred);
