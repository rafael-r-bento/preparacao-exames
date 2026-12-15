import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { Ollama } from 'ollama'
import { Agent } from 'undici';
import { Essay, Question, Subject } from './app/features/subjects/subject';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json());

import * as fs from 'node:fs';
import * as path from 'node:path';

const subjectsFileName = "subjects.json";

const dispatcher = new Agent({
  headersTimeout: 900000,
  bodyTimeout: 900000,
});

const ollama = new Ollama({
  host: 'http://127.0.0.1:11434',
  fetch: (input, init) => fetch(input, {
    ...init,
    dispatcher,
    signal: AbortSignal.timeout(900000),
  } as RequestInit & { dispatcher: Agent }),
});

const PORT = 3000;
const MODEL = 'qwen3.5:9b';

const SUBJECTS_PATH = path.resolve('data/subjects');
const QUESTIONS_PATH = path.resolve('data/questions');
const ESSAYS_PATH = path.resolve('data/essays');
const RESULTS_PATH = path.resolve('data/essays');

app.get('/api/subjects', (req, res) => {
  try {
    const subjects: Subject[] = JSON.parse(
      fs.readFileSync(subjectsFileName, "utf-8")
    );

    return res.send(subjects);
  } catch (error: unknown) {
    if (error instanceof Error) {
      return res.status(500).send({ message: error.message });
    }

    return res.status(500).send({ message: "Internal server error" });
  }
});

app.get('/api/subjects/:name/content', async (req, res) => {
  try {
    const { name } = req.params;

    const subjects: Subject[] = JSON.parse(
      await fs.promises.readFile(subjectsFileName, 'utf-8')
    );

    const subject = subjects.find(
      subject => subject.name === name
    );

    if (!subject) {
      res.status(404).json({
        error: 'Subject not found',
      });
      return;
    }

    const basePath = path.resolve(SUBJECTS_PATH);

    const contentPath = path.resolve(
      basePath,
      `${subject.contentFile}.txt`
    );

    if (!contentPath.startsWith(basePath + path.sep)) {
      res.status(400).json({
        error: 'Invalid content path',
      });
      return;
    }

    const content = await fs.promises.readFile(
      contentPath,
      'utf-8'
    );

    res.type('text/plain').send(content);

  } catch (error) {
    console.error('Subject content error:', error);

    const code = (error as NodeJS.ErrnoException).code;

    res.status(code === 'ENOENT' ? 404 : 500).json({
      error: code === 'ENOENT'
        ? 'Subject content file not found'
        : 'Failed to load subject content',
    });
  }
});

app.get('/api/questions/:subjectName', async (req, res) => {
  try {
    const { subjectName } = req.params;

    const subjects: Subject[] = JSON.parse(
      fs.readFileSync(subjectsFileName, "utf-8")
    );

    const subject = subjects.find(
      (subject) => subject.name === subjectName
    );

    if (!subject) {
      return res.status(404).send({
        message: "Subject not found"
      });
    }

    const questions = [...subject.questions];

    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    const selectedQuestions = questions.slice(0, 100);

    const result: Question[] = await Promise.all(
      selectedQuestions.map(async (question) => {
        const contentPath = path.join(
          QUESTIONS_PATH,
          `${question.contentFile}.txt`
        );

        const content = await fs.promises.readFile(
          contentPath,
          "utf-8"
        );

        return {
          ...question,
          content
        };
      })
    );

    return res.send(result);

  } catch (error: unknown) {
    if (error instanceof Error) {
      return res.status(500).send({
        message: error.message
      });
    }

    return res.status(500).send({
      message: "Internal server error"
    });
  }
});

app.patch('/api/subjects', (req, res) => {
  try {
    const name = req.body.name;
    if (name) {
      const modifications = req.body;
      if (modifications.questions) {
        modifications.questions = modifications.questions.map(
          (question: Question) => {
            const { content, ...questionWithoutContent } = question;
            return questionWithoutContent;
          }
        );
      }
      const currentSubjects = JSON.parse(fs.readFileSync(subjectsFileName, "utf-8"));
      const modifiedIndex = currentSubjects.findIndex((subject: Subject) => subject.name === name);
      const changedSubject = { ...currentSubjects[modifiedIndex], ...modifications};
      currentSubjects[modifiedIndex] = changedSubject;
      fs.writeFileSync(subjectsFileName, JSON.stringify(currentSubjects, null, 2));
      res.send({ message: 'Assunto modificado com sucesso' });
    } else {
      res.status(422);
      res.send({ message: 'Nome inválido' });
    }
  } catch(error: unknown) {
    if (error instanceof Error) {
      res.status(500);
      res.send({ message: error.message});
    }
  }
});

app.post('/api/evaluate-essay', async (req, res) => {
  try {
    const { folderName } = req.body;

    if (
      typeof folderName !== 'string' ||
      !/^[\p{L}\p{N}_-]+$/u.test(folderName)
    ) {
      res.status(400).json({
        error: 'Invalid folder name',
      });
      return;
    }

    const essayPath = path.resolve(ESSAYS_PATH, folderName);

    const [statement, answer] = await Promise.all([
      fs.promises.readFile(
        path.join(essayPath, 'entrada.txt'),
        'utf-8'
      ),
      fs.promises.readFile(
        path.join(essayPath, 'resposta.txt'),
        'utf-8'
      ),
    ]);

    if (!statement.trim() || !answer.trim()) {
      res.status(400).json({
        error: 'Statement or answer file is empty',
      });
      return;
    }

    const prompt = createPrompt(
      folderName,
      statement,
      answer
    );

    const response = await ollama.chat({
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      think: false,
      options: {
        temperature: 0,
        num_predict: 2048,
      },
    });

    const correction = response.message.content;

    const score = extractScore(correction);
    const date = new Date().toLocaleString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const resultPath = path.join(
      RESULTS_PATH,
      folderName
    );

    await fs.promises.mkdir(resultPath, {
      recursive: true,
    });

    await fs.promises.writeFile(
      path.join(resultPath, 'correcao.txt'),
      correction,
      'utf-8'
    );

    const updatedCount = updateEssay(
      folderName,
      score,
      date
    );

    res.json({
      folderName,
      score,
      date,
    });

  } catch (error) {
    console.error('Evaluation error:', error);

    const code = (error as NodeJS.ErrnoException).code;

    if (code === 'ENOENT') {
      res.status(404).json({
        error: 'Essay folder or required files not found',
      });
      return;
    }

    res.status(500).json({
      error: error instanceof Error
        ? error.message
        : 'Failed to evaluate essay',
    });
  }
});

app.get('/api/essays/:folderName', async (req, res) => {
  try {
    const { folderName } = req.params;

    if (!/^[\p{L}\p{N}_-]+$/u.test(folderName)) {
      res.status(400).json({
        error: 'Invalid folder name',
      });
      return;
    }

    const subjects: Subject[] = JSON.parse(
      await fs.promises.readFile(subjectsFileName, 'utf-8')
    );

    const essay = subjects
      .flatMap(subject => subject.essays ?? [])
      .find(essay => essay.folderName === folderName);

    if (!essay) {
      res.status(404).json({
        error: 'Essay not found',
      });
      return;
    }

    const essayPath = path.join(ESSAYS_PATH, folderName);

    const [statement, answer] = await Promise.all([
      fs.promises.readFile(
        path.join(essayPath, 'entrada.txt'),
        'utf-8'
      ),
      fs.promises.readFile(
        path.join(essayPath, 'resposta.txt'),
        'utf-8'
      ),
    ]);

    const correctionPath = path.join(
      RESULTS_PATH,
      folderName,
      'correcao.txt'
    );

    let correction: string | null = null;

    try {
      correction = await fs.promises.readFile(
        correctionPath,
        'utf-8'
      );
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }

    res.json({
      ...essay,
      statement,
      answer,
      correction,
    });

  } catch (error) {
    console.error('Essay visualization error:', error);

    const code = (error as NodeJS.ErrnoException).code;

    res.status(code === 'ENOENT' ? 404 : 500).json({
      error: code === 'ENOENT'
        ? 'Essay files not found'
        : 'Failed to load essay',
    });
  }
});

function extractScore(content: string): number | null {
  const match = content.match(
    /NOTA\s*:\s*(10(?:[,.]0+)?|[0-9](?:[,.][0-9]+)?)/i
  );

  if (!match) return null;

  const score = Number(match[1].replace(',', '.'));

  return score >= 0 && score <= 10 ? score : null;
}


function createPrompt(
  title: string,
  statement: string,
  answer: string
): string {
  return `
Você é um avaliador especializado em provas discursivas.

Sua tarefa é corrigir a resposta do candidato considerando
o enunciado e os critérios técnicos exigidos.

TÍTULO DA DISCURSIVA:
${title}

ENUNCIADO:
${statement}

RESPOSTA DO CANDIDATO:
${answer}

CRITÉRIOS DE AVALIAÇÃO:

1. Atendimento ao comando da questão.
2. Domínio do conteúdo técnico.
3. Precisão conceitual.
4. Capacidade de argumentação.
5. Clareza, coesão e coerência textual.

INSTRUÇÕES:

- Atribua uma nota de 0 a 10.
- Identifique os aspectos corretamente abordados.
- Identifique erros conceituais.
- Aponte aspectos importantes que foram omitidos.
- Explique onde o candidato pode melhorar.
- Considere exclusivamente o conteúdo solicitado no enunciado.
- Não atribua pontos por informações irrelevantes.
- Seja rigoroso, como um examinador do CEBRASPE.

FORMATO OBRIGATÓRIO DA RESPOSTA:

NOTA: X.X/10

PONTOS POSITIVOS:
[Descrição]

PONTOS NEGATIVOS:
[Descrição]

ANÁLISE DOS CRITÉRIOS:
[Análise detalhada]

SUGESTÕES DE MELHORIA:
[Descrição]

AVALIAÇÃO FINAL:
[Conclusão sobre o desempenho do candidato]
`;
}

function updateEssay(
  folderName: string,
  score: number | null,
  date: string
): number {
  const subjects: Subject[] = JSON.parse(
    fs.readFileSync(subjectsFileName, 'utf-8')
  );

  let updatedCount = 0;

  for (const subject of subjects) {
    for (const essay of subject.essays ?? []) {
      if (essay.folderName === folderName) {
        essay.score = score;
        essay.date = date;
        updatedCount++;
      }
    }
  }

  if (updatedCount === 0) {
    throw new Error(`Essay not found: ${folderName}`);
  }

  fs.writeFileSync(
    subjectsFileName,
    JSON.stringify(subjects, null, 2),
    'utf-8'
  );

  return updatedCount;
}

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
