import { Component, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import {
  FormArray,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatRadioModule } from '@angular/material/radio';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTabsModule, MatTabChangeEvent } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SubjectService } from '../subject-service';
import { Subject } from '../subject';
import { Content } from './content/content';
import { Questions } from './questions/questions';
import { EssaysList } from './essays-list/essays-list';

type AnswerForm = FormGroup<{
  answer: FormControl<string>;
}>;

@Component({
  imports: [
    Content,
    DecimalPipe,
    EssaysList,
    FormsModule,
    MatButtonModule,
    MatChipsModule,
    MatListModule,
    MatRadioModule,
    MatSidenavModule,
    MatTabsModule,
    MatToolbarModule,
    Questions,
    ReactiveFormsModule
  ],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly subjectService = inject(SubjectService);
  subjects = signal<Subject[]>([]);
  subjectSelected = signal<Subject | null>(null);
  subjectSelectedContent = signal<string | null>(null);
  announcements = signal<string | null>(null);
  selectedIndexTab = signal(0);

  ngOnInit() {
    this.loadSubjects();
  }

  loadSubjects() {
    this.subjectService.getSubjects().subscribe({
      next: (response) => {
        this.subjects.set(response);

        const selected = this.subjectSelected();

        if (selected) {
          const updatedSubject = response.find(
            subject => subject.name === selected.name
          );

          if (updatedSubject) {
            this.subjectSelected.set(updatedSubject);
          }
        } else {
          this.loadAnnouncements();
        }
      },
      error: (error) => {
        console.error('Error fetching subjects:', error);
      }
    });
  }

  loadSubjectContent(): void {
    this.subjectService.getContent(this.subjectSelected()?.contentFile ?? "").subscribe({
      next: (response) => {
        this.subjectSelectedContent.set(response);
      },
      error: (error) => { console.error('Error fetching subject content', error); }
    });
  }

  setSubjectSelected(subject: Subject) {
    this.subjectSelected.set(subject);
    this.loadSubjectContent();
    this.selectedIndexTab.set(0);
    this.scrollToTop();
  }

  getScoreClass(score: number): string {
    if (score >= 90) {
      return 'score-good';
    }

    if (score >= 70) {
      return 'score-medium';
    }

    return 'score-bad';
  }

  scrollToTop(): void {
    document.getElementById('sidenav-content')?.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  loadAnnouncements(): void {
    const contentFile = "announcements";
    const content = this.subjectService.getContent(contentFile ?? "").subscribe({
      next: (response) => {
        this.announcements.set(response);
      },
      error: (error) => { console.error('Error fetching subject content', error); }
    });
  }
}
