
import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { SubjectService } from './subject-service';
import { Subject } from './subject';

describe('SubjectService', () => {
  let service: SubjectService;
  let httpMock: HttpTestingController;

  const mockSubjects: Subject[] = [
    {
      name: 'Angular',
      score: 80,
      contentFile: 'angular',
      questions: [
        {
          exam: 'Angular Exam',
          id: 1,
          contentFile: 'question-1',
          alternatives: ['Framework', 'Library', 'Language'],
          answer: 'Framework'
        }
      ],
      essays: []
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(SubjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getSubjects', () => {
    it('should retrieve subjects from the API', () => {
      service.getSubjects().subscribe(response => {
        expect(response).toEqual(mockSubjects);
      });

      const request = httpMock.expectOne('/api/subjects');

      expect(request.request.method).toBe('GET');

      request.flush(mockSubjects);
    });

    it('should handle HTTP errors when retrieving subjects', () => {
      service.getSubjects().subscribe({
        next: () => {
          throw new Error('Expected HTTP error');
        },
        error: error => {
          expect(error.status).toBe(500);
        }
      });

      const request = httpMock.expectOne('/api/subjects');

      request.flush('Server error', {
        status: 500,
        statusText: 'Internal Server Error'
      });
    });
  });

  describe('setSubject', () => {
    it('should update subject score through the API', () => {
      const requestBody: Partial<Subject> = {
        name: 'Angular',
        score: 100
      };

      const response = {
        message: 'Subject updated successfully'
      };

      service.patchSubject(requestBody).subscribe(result => {
        expect(result).toEqual(response);
      });

      const request = httpMock.expectOne('/api/subjects');

      expect(request.request.method).toBe('PATCH');
      expect(request.request.body).toEqual(requestBody);

      request.flush(response);
    });

    it('should handle HTTP errors when updating a subject', () => {
      service.patchSubject({
        name: 'Angular',
        score: 100
      }).subscribe({
        next: () => {
          throw new Error('Expected HTTP error');
        },
        error: error => {
          expect(error.status).toBe(500);
        }
      });

      const request = httpMock.expectOne('/api/subjects');

      request.flush('Server error', {
        status: 500,
        statusText: 'Internal Server Error'
      });
    });
  });
});
