import {
  Component,
  effect,
  input,
  output,
  inject,
  signal
} from '@angular/core';
import { AsyncPipe } from '@angular/common';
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
import { Subject } from '../../subject';

type AnswerForm = FormGroup<{
  answer: FormControl<string>;
}>;

@Component({
  imports: [
    AsyncPipe,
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
  firstActivation = signal<boolean>(true);
  quizEvaluated = output<void>();
  quizQuestions = signal<Subject['questions']>([]);
  questionsContent = new Map<string, Observable<string>>();
  showStatusAnswers = signal<boolean>(false);
  private initializedSubject: string | null = null;

  quizForm = new FormGroup({
    answers: new FormArray<AnswerForm>([])
  });

  constructor() {
    effect(() => {
      const selectedSubject = this.subject();

      if (selectedSubject &&
          selectedSubject.name !== this.initializedSubject) {

        this.initializeQuizForm(selectedSubject);
        this.initializedSubject = selectedSubject.name;
      }
    });

    effect(() => {
      if (this.active()) {
        if (this.firstActivation()) {
          this.firstActivation.set(false);
          return;
        }
        this.clearAnswers();
      }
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

  initializeQuizForm(subject: Subject): void {
    this.quizQuestions.set([...subject.questions]);

    this.quizForm.setControl(
      'answers',
      new FormArray<AnswerForm>(
        this.quizQuestions().map(() => this.createAnswerForm())
      )
    );

    this.quizForm.enable();
    this.showStatusAnswers.set(false);
  }

  loadQuestionContent(contentFile: string): Observable<string> {
    if (!this.questionsContent.has(contentFile)) {
      const content = this.subjectService.getContent(contentFile).pipe(
        map(response => response ?? ''),
        catchError(error => {
          console.error('Error fetching question content', error);
          return of('');
        })
      );

      this.questionsContent.set(contentFile, content);
    }

    return this.questionsContent.get(contentFile)!;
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

    this.subjectService.setSubject(dto).subscribe({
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
    const subject = this.subject();

    if (!subject) {
      return;
    }

    this.initializeQuizForm(subject);

    this.scrollToTop();
  }

  clearAnswers(): void {
    this.quizForm.reset();
    this.quizForm.enable();
    this.showStatusAnswers.set(false);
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
