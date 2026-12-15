export interface Subject {
  name: string;
  score: number;
  contentFile: string;
  questions: Question[];
  essays: Essay[];
}

export interface Question {
  exam: string;
  id: number;
  contentFile: string;
  alternatives: string[];
  answer: string;
  content?: string;
}

export interface Essay {
  title: string;
  folderName: string;
  date: string;
  score: number | null;
  statement?: string;
  answer?: string;
  correction?: string | null;
}
