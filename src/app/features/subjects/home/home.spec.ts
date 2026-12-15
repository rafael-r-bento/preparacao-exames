import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatTabGroup } from '@angular/material/tabs';
import { of, throwError } from 'rxjs';

import { Home } from './home';
import { SubjectService } from '../subject-service';
import { Subject } from '../subject';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  let subjectService: {
    getSubjects: ReturnType<typeof vi.fn>;
    getSubjectContent: ReturnType<typeof vi.fn>;
    patchSubject: ReturnType<typeof vi.fn>;
    getAnnouncements: ReturnType<typeof vi.fn>;
  };

  let mockSubjects: Subject[];

  function createMockSubjects(): Subject[] {
    return [
      {
        name: 'Angular',
        contentFile: 'angular',
        score: 0,
        questions: [
          {
            exam: 'Angular Exam',
            id: 1,
            contentFile: 'question-1',
            alternatives: ['Framework', 'Library', 'Language'],
            answer: 'Framework'
          },
          {
            exam: 'Angular Exam',
            id: 2,
            contentFile: 'question-2',
            alternatives: ['Reactivity', 'Component', 'Module'],
            answer: 'Reactivity'
          }
        ],
        essays: []
      }
    ];
  }

  beforeEach(async () => {
    mockSubjects = createMockSubjects();

    subjectService = {
      getSubjects: vi.fn().mockReturnValue(of(mockSubjects)),
      getSubjectContent: vi.fn().mockReturnValue(of('Test content')),
      patchSubject: vi.fn().mockReturnValue(of({})),
      getAnnouncements: vi.fn().mockReturnValue(of('Test announcements')),
    };

    vi.spyOn(window, 'alert').mockImplementation(() => {});

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        {
          provide: SubjectService,
          useValue: subjectService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;

    const element = document.createElement('div');
    element.id = 'sidenav-content';
    element.scrollTo = vi.fn();

    document.body.appendChild(element);

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    document.getElementById('sidenav-content')?.remove();
    vi.restoreAllMocks();
  });

  async function selectQuestionsTab(): Promise<void> {
    component.subjects.set(mockSubjects);

    component.setSubjectSelected(mockSubjects[0]);

    fixture.detectChanges();
    await fixture.whenStable();

    const tabs = fixture.nativeElement.querySelectorAll(
      '.mat-mdc-tab'
    );

    expect(tabs.length).toBe(3);

    tabs[1].click();

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    await new Promise(resolve => setTimeout(resolve, 250));

    fixture.detectChanges();
  }

  describe('getScoreClass', () => {
    it('should return score-good for scores greater than or equal to 90', () => {
      expect(component.getScoreClass(90)).toBe('score-good');
      expect(component.getScoreClass(100)).toBe('score-good');
    });

    it('should return score-medium for scores between 70 and 89', () => {
      expect(component.getScoreClass(70)).toBe('score-medium');
      expect(component.getScoreClass(89)).toBe('score-medium');
    });

    it('should return score-bad for scores below 70', () => {
      expect(component.getScoreClass(69)).toBe('score-bad');
      expect(component.getScoreClass(0)).toBe('score-bad');
    });
  });

  describe('scrollToTop', () => {
    it('should scroll the sidenav content to the top', () => {
      const element = document.getElementById('sidenav-content')!;
      const scrollSpy = vi.fn();

      element.scrollTo = scrollSpy;

      component.scrollToTop();

      expect(scrollSpy).toHaveBeenCalledWith({
        top: 0,
        behavior: 'smooth'
      });
    });

    it('should not throw an error when the sidenav element does not exist', () => {
      vi.spyOn(document, 'getElementById').mockReturnValue(null);

      expect(() => component.scrollToTop()).not.toThrow();
    });
  });

  describe('Template rendering', () => {
    it('should display subjects in the sidenav', () => {
      component.subjects.set(mockSubjects);

      fixture.detectChanges();

      const subjects = fixture.nativeElement.querySelectorAll(
        'mat-nav-list a'
      );

      expect(subjects.length).toBe(1);
      expect(subjects[0].textContent).toContain('Angular');
    });

    it('should display the subject score', () => {
      const subjectWithScore: Subject = {
        ...mockSubjects[0],
        score: 80
      };

      component.subjects.set([subjectWithScore]);

      fixture.detectChanges();

      const chip = fixture.nativeElement.querySelector('mat-chip');

      expect(chip).not.toBeNull();
      expect(chip.textContent).toContain('80%');
      expect(chip.classList.contains('score-medium')).toBe(true);
    });

    it('should mark the selected subject as active', () => {
      component.subjects.set(mockSubjects);
      component.subjectSelected.set(mockSubjects[0]);

      fixture.detectChanges();

      const subject = fixture.nativeElement.querySelector(
        'mat-nav-list a'
      );

      expect(subject.classList.contains('active')).toBe(true);
    });

    it('should select a subject when clicking its item', () => {
      const selectSpy = vi.spyOn(component, 'setSubjectSelected');
      vi.spyOn(component, 'scrollToTop');

      component.subjects.set(mockSubjects);

      fixture.detectChanges();

      const subject = fixture.nativeElement.querySelector(
        'mat-nav-list a'
      );

      subject.click();

      expect(selectSpy).toHaveBeenCalledWith(mockSubjects[0]);
    });
  });
});
