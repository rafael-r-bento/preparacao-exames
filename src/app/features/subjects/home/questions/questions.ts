import {
  Component,
  effect,
  input,
  output,
  inject,
  signal
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SubjectService } from '../../subject-service';
import { Question, Subject } from '../../subject';

type AnswerForm = FormGroup<{
  answer: FormControl<string>;
}>;

@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatRadioModule
  ],
  selector: 'app-questions',
  styleUrl: './questions.css',
  templateUrl: './questions.html',
})
export class Questions {
  private readonly subjectService = inject(SubjectService);
  subject = input<Subject | null>(null);
  active = input<boolean>(false);
  quizEvaluated = output<void>();
  quizQuestions = signal<Question[]>([]);
  showStatusAnswers = signal<boolean>(false);
  private previousSubject: string | null = null;
  private wasActive = false;

  quizForm = new FormGroup({
    answers: new FormArray<AnswerForm>([])
  });

  constructor() {
    effect(() => {
      const subject = this.subject();
      const active = this.active();

      if (!active || !subject) {
        this.wasActive = active;
        return;
      }

      if (!this.wasActive || subject.name !== this.previousSubject) {
        this.previousSubject = subject.name;
        this.loadQuestions(subject);
      }

      this.wasActive = active;
    });
  }

  get answersFormArray(): FormArray<AnswerForm> {
    return this.quizForm.get('answers') as FormArray<AnswerForm>;
  }

  createAnswerForm(): AnswerForm {
    return new FormGroup({
      answer: new FormControl('', { nonNullable: true })
    });
  }

  initializeQuizForm(questions: Question[]): void {
    this.quizQuestions.set(questions);

    this.quizForm.setControl(
      'answers',
      new FormArray<AnswerForm>(
        questions.map(() => this.createAnswerForm())
      )
    );

    this.quizForm.enable();
    this.showStatusAnswers.set(false);
  }

  loadQuestions(subject: Subject): void {
    this.subjectService.getQuestions(subject.name).subscribe({
      next: questions => {
        this.initializeQuizForm(questions);
      },
      error: error => {
        console.error('Error loading questions', error);
      }
    });
  }

  computeScore(): void {
    const subject = this.subject();
    const questions = this.quizQuestions();

    if (!subject || questions.length === 0) {
      return;
    }

    if (this.quizForm.invalid) {
      this.quizForm.markAllAsTouched();
      return;
    }

    const answers = this.quizForm.getRawValue().answers;

    const correctAnswers = answers.filter(
      (item, index) => item.answer === questions[index].answer
    ).length;

    const score = correctAnswers / questions.length * 100;

    this.quizForm.disable();
    this.showStatusAnswers.set(true);

    this.saveScore(subject.name, score);
  }

  private saveScore(name: string, score: number): void {
    const dto = { name, score };

    this.subjectService.patchSubject(dto).subscribe({
      next: () => {
        alert('Pontuação: ' + dto.score);
        this.quizEvaluated.emit();
      },
      error: error => {
        console.error('Error saving subject score', error);
      }
    });
  }

  resetQuiz(): void {
    this.initializeQuizForm(this.quizQuestions());
    this.scrollToTop();
  }

  isAnswerCorrect(index: number, correctAnswer: string): boolean {
    return this.answersFormArray.at(index).controls.answer.value
      === correctAnswer;
  }

  scrollToTop(): void {
    document.getElementById('sidenav-content')?.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}
