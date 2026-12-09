import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import {MatDividerModule} from '@angular/material/divider';
import { Essay } from '../../subject';

@Component({
  selector: 'app-essay-dialog',
  standalone: true,
  imports: [
    DecimalPipe,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
  ],
  templateUrl: './essay-dialog.html',
  styleUrl: './essay-dialog.css',
})
export class EssayDialog {

  readonly essay = inject<Essay>(MAT_DIALOG_DATA);

  readonly dialogRef = inject(
    MatDialogRef<EssayDialog>
  );

  get answerLines(): number {
    const answer = this.essay.answer ?? '';

    if (!answer.trim()) return 0;

    return answer
      .split(/\r?\n\s*\r?\n/)
      .reduce((total, paragraph) => {
        const text = paragraph.replace(/\r?\n/g, '').trim();

        if (!text) return total;

        return total + Math.ceil(text.length / 65);
      }, 0);
  }

  close(): void {
    this.dialogRef.close();
  }
}
