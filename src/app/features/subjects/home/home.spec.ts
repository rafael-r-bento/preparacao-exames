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
    getContent: ReturnType<typeof vi.fn>;
    setSubject: ReturnType<typeof vi.fn>;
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
      getContent: vi.fn().mockReturnValue(of('Test content')),
      setSubject: vi.fn().mockReturnValue(of({}))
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

  describe('Component initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load subjects and announcements on initialization', () => {
      component.ngOnInit();

      expect(subjectService.getSubjects).toHaveBeenCalled();
      expect(subjectService.getContent).toHaveBeenCalledWith('announcements');
      expect(component.subjects()).toEqual(mockSubjects);
      expect(component.announcements()).toBe('Test content');
    });
  });

  describe('loadSubjects', () => {
    it('should load subjects successfully', () => {
      component.loadSubjects();

      expect(component.subjects()).toEqual(mockSubjects);
    });

    it('should handle errors when loading subjects', () => {
      const error = new Error('Failed to load subjects');

      const consoleSpy = vi.spyOn(console, 'error')
        .mockImplementation(() => {});

      subjectService.getSubjects.mockReturnValue(
        throwError(() => error)
      );

      component.loadSubjects();

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error fetching subjects:',
        error
      );
    });
  });

  describe('loadSubjectContent', () => {
    it('should load the selected subject content', () => {
      component.subjectSelected.set(mockSubjects[0]);

      component.loadSubjectContent();

      expect(subjectService.getContent).toHaveBeenCalledWith('angular');
      expect(component.subjectSelectedContent()).toBe('Test content');
    });

    it('should use an empty string when no subject is selected', () => {
      component.loadSubjectContent();

      expect(subjectService.getContent).toHaveBeenCalledWith('');
    });

    it('should handle errors when loading subject content', () => {
      const error = new Error('Failed to load subject content');

      const consoleSpy = vi.spyOn(console, 'error')
        .mockImplementation(() => {});

      subjectService.getContent.mockReturnValue(
        throwError(() => error)
      );

      component.subjectSelected.set(mockSubjects[0]);

      component.loadSubjectContent();

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error fetching subject content',
        error
      );
    });
  });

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

  describe('loadAnnouncements', () => {
    it('should load announcements successfully', () => {
      component.loadAnnouncements();

      expect(subjectService.getContent).toHaveBeenCalledWith('announcements');
      expect(component.announcements()).toBe('Test content');
    });

    it('should handle errors when loading announcements', () => {
      const error = new Error('Failed to load announcements');

      const consoleSpy = vi.spyOn(console, 'error')
        .mockImplementation(() => {});

      subjectService.getContent.mockReturnValue(
        throwError(() => error)
      );

      component.loadAnnouncements();

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error fetching subject content',
        error
      );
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
    it('should display announcements when no subject is selected', () => {
      fixture.detectChanges();

      const pre = fixture.nativeElement.querySelector(
        'mat-sidenav-content pre'
      );

      expect(pre.textContent).toContain('Test content');
    });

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

    it('should display selected subject content', () => {
      vi.spyOn(component, 'scrollToTop');

      component.setSubjectSelected(mockSubjects[0]);

      fixture.detectChanges();

      const pre = fixture.nativeElement.querySelector(
        'mat-sidenav-content pre'
      );

      expect(pre.textContent).toContain('Test content');
    });

    it('should display questions when a subject with questions is selected', async () => {
      vi.spyOn(component, 'scrollToTop');

      component.setSubjectSelected(mockSubjects[0]);

      component.selectedIndexTab.set(1);

      fixture.detectChanges();

      await fixture.whenStable();

      await new Promise(resolve => setTimeout(resolve, 600));

      fixture.detectChanges();
      await fixture.whenStable();

      const questions = fixture.nativeElement.querySelectorAll(
        'mat-tab-body:nth-of-type(2) p'
      );

      expect(questions.length).toBe(2);
      expect(questions[0].textContent).toContain('Questão: 1');
    });

    it('should display question alternatives', async () => {
      vi.spyOn(component, 'scrollToTop');

      await selectQuestionsTab();

      const alternatives = fixture.nativeElement.querySelectorAll(
        'mat-radio-button'
      );

      expect(alternatives.length).toBe(6);
    });

    it('should display the finish button before submitting the quiz', async () => {
      vi.spyOn(component, 'scrollToTop');

      await selectQuestionsTab();

      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        '.btn-compute-score'
      );

      expect(button).not.toBeNull();
      expect(button.textContent).toContain('Finalizar');
    });

    it('should not display the question form when the subject has no questions', () => {
      vi.spyOn(component, 'scrollToTop');

      const emptySubject: Subject = {
        name: 'Mathematics',
        score: 0,
        contentFile: 'math',
        questions: [],
        essays: []
      };

      component.setSubjectSelected(emptySubject);
      component.selectedIndexTab.set(1);

      fixture.detectChanges();

      const form = fixture.nativeElement.querySelector('form');

      expect(form).toBeNull();
    });
  });
});
