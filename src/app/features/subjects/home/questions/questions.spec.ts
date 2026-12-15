import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Questions } from './questions';
import { SubjectService } from '../../subject-service';
import { Subject } from '../../subject';

describe('Questions', () => {
  let component: Questions;
  let fixture: ComponentFixture<Questions>;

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

    await TestBed.configureTestingModule({
      imports: [Questions],
      providers: [
        {
          provide: SubjectService,
          useValue: subjectService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Questions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('createAnswerForm', () => {
    it('should create an empty answer form', () => {
      const form = component.createAnswerForm();

      expect(form.controls.answer.value).toBe('');
      expect(form.valid).toBe(true);
    });
  });

  describe('answersFormArray', () => {
    it('should return the answers FormArray', () => {
      expect(component.answersFormArray).toBe(
        component.quizForm.get('answers')
      );
    });
  });
});
