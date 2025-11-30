// src/models.ts
import { v4 as uuidv4 } from "uuid";

/**
 * Tipos y clase Task (Programación Orientada a Objetos)
 * - id: UUID
 * - priority: 1..5 (numérico)
 * - difficulty: 'low'|'medium'|'high'
 * - state: 'todo'|'inprogress'|'done'|'deleted'
 */
export type Difficulty = 'low' | 'medium' | 'high';
export type State = 'todo' | 'inprogress' | 'done' | 'deleted';

export class Task {
  public readonly id: string;
  public title: string;
  public description?: string;
  public createdAt: string;
  public dueDate?: string | null;
  public difficulty: Difficulty;
  public priority: number; // 1..5
  private _state: State;
  public relatedTo: string[]; // ids

  constructor(params: {
    id?: string;
    title: string;
    description?: string;
    dueDate?: string | null;
    difficulty?: Difficulty;
    priority?: number;
    relatedTo?: string[];
    state?: State;
    createdAt?: string;
  }) {
    this.id = params.id ?? uuidv4();
    this.title = params.title;
    this.description = params.description;
    this.createdAt = params.createdAt ?? new Date().toISOString();
    this.dueDate = params.dueDate ?? null;
    this.difficulty = params.difficulty ?? 'medium';
    this.priority = params.priority ?? 3;
    this.relatedTo = params.relatedTo ?? [];
    this._state = params.state ?? 'todo';
  }

  get state(): State {
    return this._state;
  }

  set state(s: State) {
    const allowed: State[] = ['todo', 'inprogress', 'done', 'deleted'];
    if (!allowed.includes(s)) throw new Error('Estado inválido');
    this._state = s;
  }

  markDeleted() {
    this._state = 'deleted';
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      createdAt: this.createdAt,
      dueDate: this.dueDate,
      difficulty: this.difficulty,
      priority: this.priority,
      relatedTo: this.relatedTo,
      state: this._state
    };
  }
}
