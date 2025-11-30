// src/index.ts
const inquirer = require("inquirer");
import { TaskManager } from "./taskManager";
import chalk from "chalk";

const manager = new TaskManager();

async function crearTareaInteractiva() {
  const respuestas = await inquirer.prompt([
    {
      name: "title",
      message: "Título:",
      type: "input",
      validate: (v: string) => v.trim() !== ""
    },
    {
      name: "description",
      message: "Descripción (opcional):",
      type: "input"
    },
    {
      name: "dueDate",
      message: "Fecha de vencimiento (YYYY-MM-DD) (enter = none):",
      type: "input",
      validate: (v: string) =>
        v.trim() === "" || /^\d{4}-\d{2}-\d{2}$/.test(v) || "Formato inválido"
    },
    {
      name: "difficulty",
      message: "Dificultad:",
      type: "list",
      choices: ["low", "medium", "high"],
      default: "medium"
    },
    {
      name: "priority",
      message: "Prioridad (1 a 5):",
      type: "number",
      default: 3,
      validate: (v: number) => (v >= 1 && v <= 5) || "Debe ser entre 1 y 5"
    }
  ]);

  const creada = manager.create({
    title: respuestas.title,
    description: respuestas.description,
    dueDate: respuestas.dueDate || null,
    difficulty: respuestas.difficulty,
    priority: respuestas.priority
  });

  console.log(chalk.green("\n✔ Tarea creada correctamente:\n"));
  console.log(creada);
}

async function listarTareas() {
  const tareas = manager.all();
  console.log(chalk.cyan("\n--- LISTA DE TAREAS ---\n"));
  console.log(tareas);
}

async function eliminarTarea() {
  const tareas = manager.all();

  if (tareas.length === 0) {
    console.log(chalk.red("\nNo hay tareas para eliminar.\n"));
    return;
  }

  const { id } = await inquirer.prompt([
    {
      name: "id",
      message: "Elegí la tarea a eliminar:",
      type: "list",
      choices: tareas.map(t => ({ name: t.title, value: t.id }))
    }
  ]);

  manager.softDelete(id);

  console.log(chalk.yellow("\n✔ Tarea marcada como eliminada (soft delete)\n"));
}

async function marcarComoHecha() {
  const tareas = manager.all().filter(t => t.state !== "done");

  if (tareas.length === 0) {
    console.log(chalk.green("\nNo hay tareas pendientes.\n"));
    return;
  }

  const { id } = await inquirer.prompt([
    {
      name: "id",
      message: "Elegí la tarea a marcar como hecha:",
      type: "list",
      choices: tareas.map(t => ({ name: t.title, value: t.id }))
    }
  ]);

  manager.markDone(id);

  console.log(chalk.green("\n✔ Tarea marcada como completada\n"));
}

async function mostrarStats() {
  const stats = manager.stats();
  console.log(chalk.magenta("\n--- ESTADÍSTICAS ---\n"));
  console.log(stats);
}

async function menu() {
  console.log(chalk.blue("\n--- MENÚ PRINCIPAL ---\n"));

  const { opcion } = await inquirer.prompt([
    {
      name: "opcion",
      message: "Elegí una opción:",
      type: "list",
      choices: [
        { name: "Crear tarea", value: "crear" },
        { name: "Listar tareas", value: "listar" },
        { name: "Eliminar tarea (soft delete)", value: "eliminar" },
        { name: "Marcar como hecha", value: "done" },
        { name: "Ver estadísticas", value: "stats" },
        { name: "Salir", value: "salir" }
      ]
    }
  ]);

  switch (opcion) {
    case "crear":
      await crearTareaInteractiva();
      break;

    case "listar":
      await listarTareas();
      break;

    case "eliminar":
      await eliminarTarea();
      break;

    case "done":
      await marcarComoHecha();
      break;

    case "stats":
      await mostrarStats();
      break;

    case "salir":
      console.log(chalk.gray("\nSaliendo...\n"));
      process.exit(0);
  }

  await menu(); // vuelve al menú
}

console.log(chalk.bold("\n--- SISTEMA DE TAREAS (TP FINAL) ---\n"));
menu();
