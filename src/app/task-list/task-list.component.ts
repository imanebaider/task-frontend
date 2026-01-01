import { Component, OnInit } from '@angular/core';
import { Task, TaskService } from '../services/task';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  newTask: Task = { title: '', description: '', completed: false };
  filter: 'all' | 'completed' | 'pending' = 'all';
  draggedTask: Task | null = null;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => (this.tasks = tasks),
      error: (err) => console.error('Erreur chargement:', err),
    });
  }

  get filteredTasks(): Task[] {
    switch (this.filter) {
      case 'completed':
        return this.tasks.filter(t => t.completed);
      case 'pending':
        return this.tasks.filter(t => !t.completed);
      default:
        return this.tasks;
    }
  }

  addTask(): void {
    if (!this.newTask.title.trim()) return;

    this.taskService.createTask(this.newTask).subscribe({
      next: () => {
        this.loadTasks();
        this.resetNewTask();
      },
      error: (err) => console.error('Erreur ajout:', err),
    });
  }

  toggleTask(task: Task): void {
    task.completed = !task.completed;
    this.taskService.updateTask(task.id!, task).subscribe({
      next: () => this.loadTasks(),
      error: (err) => console.error('Erreur mise à jour:', err),
    });
  }

  deleteTask(id?: number): void {
    if (!id) return;
    if (confirm('Supprimer cette tâche?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => this.loadTasks(),
        error: (err) => console.error('Erreur suppression:', err),
      });
    }
  }

  // Drag & Drop
  onDragStart(task: Task): void {
    this.draggedTask = task;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(event: DragEvent, status: 'pending' | 'completed'): void {
    event.preventDefault();
    if (!this.draggedTask) return;

    this.draggedTask.completed = status === 'completed';
    this.taskService.updateTask(this.draggedTask.id!, this.draggedTask).subscribe(() => {
      this.loadTasks();
      this.draggedTask = null;
    });
  }

  // Statistiques
  get taskCounts() {
    return {
      total: this.tasks.length,
      completed: this.tasks.filter(t => t.completed).length,
      pending: this.tasks.filter(t => !t.completed).length,
    };
  }

  resetNewTask() {
    this.newTask = { title: '', description: '', completed: false };
  }
}
