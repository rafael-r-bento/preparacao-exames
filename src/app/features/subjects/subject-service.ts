import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Essay, Subject } from './subject';

@Service()
export class SubjectService {
  private readonly http = inject(HttpClient);

  getSubjects() {
    return this.http.get<Subject[]>('/api/subjects');
  }

  setSubject(request: Partial<Subject>) {
    return this.http.patch<{message: string}>('/api/subjects', request);
  }

  getContent(contentFile: string): Observable<string | null> {
    return this.http.get(`/${contentFile}.txt`, { responseType: 'text' });
  }

  viewEssay(folderName: string): Observable<Essay> {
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
