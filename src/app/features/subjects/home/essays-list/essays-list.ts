import { Component, inject, input, output, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {MatIconModule} from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { SubjectService } from '../../subject-service';
import { Essay } from '../../subject';
import { EssayDialog } from '../essay-dialog/essay-dialog';

@Component({
  imports: [
    DecimalPipe,
    MatButtonModule,
    MatDialogModule,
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
  essayEvaluated = output<void>();
  displayedColumns: string[] = ['title', 'date', 'score', 'view', 'run'];
  loading = signal<string | null>(null);
  readonly dialog = inject(MatDialog);

  viewEssay(essay: Essay): void {
    this.subjectService.viewEssay(essay.folderName).subscribe({
      next: (result) => {
        this.openEssayDialog(result);
      },
      error: (error) => {
        console.error('Erro ao carregar discursiva:', error);
      }
    });
  }

  openEssayDialog(essay: Essay): void {
    this.dialog.open(EssayDialog, {
      data: essay,
      width: '720px',
      maxWidth: '95vw'
    });
  }

  evaluateEssay(essay: Essay): void {
    this.loading.set(essay.folderName);

    this.subjectService.evaluateEssay(essay.folderName).subscribe({
      next: (response) => {
        this.essayEvaluated.emit();
        this.loading.set(null);
      },
      error: (error) => {
        console.error('Ollama error:', error);
        this.loading.set(null);
      }
    });
  }
}
