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

  close(): void {
    this.dialogRef.close();
  }
}
