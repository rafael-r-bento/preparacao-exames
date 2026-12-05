import { Component, inject, input, computed, signal, effect } from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { SubjectService } from '../../subject-service';
import { Essay } from '../../subject';

@Component({
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
  ],
  selector: 'app-essays-list',
  styleUrl: './essays-list.css',
  templateUrl: './essays-list.html',
})
export class EssaysList {
  private readonly subjectService = inject(SubjectService);
  essays = input<Essay[]>([]);
  private essaysState = signal<Essay[]>([]);
  displayedColumns: string[] = ['title', 'date', 'score', 'run'];
  dataSourceTable = computed<Essay[]>(() => this.essaysState());
  loading = signal<string | null>(null);

  constructor() {
    effect(() => {
      this.essaysState.set(this.essays());
    });
  }

  evaluateEssay(essay: Essay): void {
    this.loading.set(essay.folderName);

    this.subjectService.evaluateEssay(essay.folderName).subscribe({
      next: (response) => {
        this.essaysState.update(essays =>
          essays.map(item =>
            item.folderName === response.folderName
              ? {
                  ...item,
                  score: response.score,
                  date: response.date,
                }
              : item
          )
        );

        this.loading.set(null);
      },
      error: (error) => {
        console.error('Ollama error:', error);
        this.loading.set(null);
      }
    });
  }
}
