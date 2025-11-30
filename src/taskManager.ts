// src/taskManager.ts
import fs from "fs";
import path from "path";
import { Task } from "./models";
import * as Func from "./functional";

const DATA_PATH = path.join(process.cwd(), "data", "tareas.json");

/** helpers de persistencia (estructurado) */
function ensureDataPath() {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, "[]", "utf-8");
}

function readAllRaw(): any[] {
  ensureDataPath();
  const content = fs.readFileSync(DATA_PATH, "utf-8");
  try {
    return JSON.parse(content);
  } catch {
    return [];
  }
}

function writeAllRaw(items: any[]) {
  ensureDataPath();
  fs.writeFileSync(DATA_PATH, JSON.stringify(items, null, 2), "utf-8");
}

/**
 * TaskManager: clase con responsabilidad única (OOP)
 * Métodos: create, all, findById, update, softDelete, hardDelete, sortBy, stats, queries
 */
export class TaskManager {
  constructor() {}

  all(): Task[] {
    const raw = readAllRaw();
    return raw.map((r: any) => new Task({
      id: r.id,
      title: r.title,
      description: r.description,
      dueDate: r.dueDate,
      difficulty: r.difficulty,
      priority: r.priority,
      relatedTo: r.relatedTo,
      state: r.state,
      createdAt: r.createdAt
    }));
  }

  saveAll(tasks: Task[]) {
    const plain = tasks.map(t => t.toJSON());
    writeAllRaw(plain);
  }

  create(params: { title: string; description?: string; dueDate?: string | null; difficulty?: any; priority?: number; relatedTo?: string[] }) {
    const t = new Task({
      title: params.title,
      description: params.description,
      dueDate: params.dueDate ?? null,
      difficulty: params.difficulty ?? 'medium',
      priority: params.priority ?? 3,
      relatedTo: params.relatedTo ?? []
    });
    const all = this.all();
    all.push(t);
    this.saveAll(all);
    return t;
  }

  findById(id: string): Task | null {
    return this.all().find(t => t.id === id) ?? null;
  }

  update(id: string, patch: Partial<Omit<Task, "id" | "createdAt">>) {
    const all = this.all();
    const found = all.find(t => t.id === id);
    if (!found) return null;
    // aplicar cambios simples
    Object.assign(found, patch);
    this.saveAll(all);
    return found;
  }

  /** soft delete: marca como deleted */
  softDelete(id: string) {
    const all = this.all();
    const found = all.find(t => t.id === id);
    if (!found) return null;
    found.markDeleted();
    this.saveAll(all);
    return found;
  }

  /** hard delete: elimina del array */
  hardDelete(id: string) {
    const all = this.all();
    const filtered = all.filter(t => t.id !== id);
    this.saveAll(filtered);
    return filtered;
  }

  /** marcar completada */
  markDone(id: string) {
    const all = this.all();
    const found = all.find(t => t.id === id);
    if (!found) return null;
    found.state = 'done';
    this.saveAll(all);
    return found;
  }

  /** ordenar por atributo (título, dueDate, createdAt, difficulty) */
  sortBy(key: keyof Task) {
    const all = this.all();
    return [...all].sort(Func.sortBy(key));
  }

  /** estadísticas: delega a util funcional */
  stats() {
    const all = this.all();
    return Func.stats(all);
  }

  /** consultas lógicas: prioridad alta, relacionadas, vencidas */
  highPriorityList() {
    const all = this.all();
    return Func.filterByMinPriority(4)(all);
  }

  relatedTo(taskId: string) {
    const all = this.all();
    return all.filter(t => (t.relatedTo || []).includes(taskId) && t.state !== 'deleted');
  }

  overdueList() {
    const all = this.all();
    return Func.tasksDue(new Date().toISOString())(all);
  }
}
