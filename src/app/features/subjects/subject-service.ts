import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Essay, Question, Subject } from './subject';

@Service()
export class SubjectService {
  private readonly http = inject(HttpClient);

  getSubjects() {
    return this.http.get<Subject[]>('/api/subjects');
  }

  patchSubject(request: Partial<Subject>) {
    return this.http.patch<{message: string}>('/api/subjects', request);
  }

  getSubjectContent(name: string): Observable<string> {
    return this.http.get(
      `/api/subjects/${encodeURIComponent(name)}/content`,
      { responseType: 'text' }
    );
  }

  getAnnouncements(): Observable<string> {
    return this.http.get('/announcements.txt', { responseType: 'text' });
  }

  getQuestions(subjectName: string): Observable<Question[]> {
    return this.http.get<Question[]>(
      `/api/questions/${encodeURIComponent(subjectName)}`
    );
  }

  getEssay(folderName: string): Observable<Essay> {
    return this.http.get<Essay>(
      `/api/essays/${encodeURIComponent(folderName)}`
    );
  }

  evaluateEssay(folderName: string): Observable<Essay> {
    return this.http.post<Essay>(
      '/api/evaluate-essay', { folderName }
    );
  }
}
