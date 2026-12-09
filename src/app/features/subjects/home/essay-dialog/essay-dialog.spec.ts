import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { EssayDialog } from './essay-dialog';

describe('EssayDialog', () => {
  let component: EssayDialog;
  let fixture: ComponentFixture<EssayDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EssayDialog],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            title: 'Segurança e governança',
            folderName: 'seguranca-governanca',
            date: '09/12/2026',
            score: 8.5,
            statement: 'Enunciado de teste',
            answer: 'Resposta de teste',
            correction: 'Correção de teste',
          },
        },
        {
          provide: MatDialogRef,
          useValue: {
            close: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EssayDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
