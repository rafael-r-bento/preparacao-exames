# preparacao-exames

Aplicação para administrar seus estudos de forma simples, combinando conteúdo, questões
e discursivas.

![](./images/conteudo.webp)

![](./images/questoes.webp)

![](./images/discursivas.webp)

Execute a aplicação:

```bash
$ npm install
$ ng serve
```

Para utilizar a funcionalidade de correção automatizada de questões discursivas,
é necessário instalar o Ollama e garantir que o modelo `qwen3.5:9b` esteja instalado
e disponível localmente.

Para instalar o modelo, execute:

```bash
ollama pull qwen3.5:9b
```

Certifique-se de que o serviço Ollama esteja em execução antes de utilizar a funcionalidade.

## Como funciona

O arquivo `subjects.json`, localizado na raiz do projeto, funciona como configuração principal,
permitindo especificar os assuntos e suas respectivas questões e discursivas, no formato:

```json
[
  {
    "name": "Nome do Assunto",
    "score": 0,
    "contentFile": "subjects/NOME_ASSUNTO",
    "questions": [
      {
        "exam": "ABC 2000",
        "id": "1",
        "contentFile": "questions/ABC_2000/001",
        "alternatives": [
          "C",
          "E"
        ],
        "answer": "C"
      },
      ...
    ],
    "essays": [
      {
        "title": "Questão Discursiva 1",
        "folderName": "simulado_abc_001",
        "date": "",
        "score": 0
      },
      ...
    ]
  },
  ...
]
```

Os arquivos em texto referentes aos conteúdos dos assuntos ficam localizados na pasta
`public/`. Por exemplo, de acordo com a configuração de exemplo acima, ao clicar na aba
de conteúdo, para ser exibido o conteúdo referente ao arquivo indicado em `contentFile` do
assunto, arquivo `NOME_ASSUNTO.txt` deve estar presente no caminho `public/subjects`.

Os arquivos em texto referentes às questões ficam localizados na pasta `public/`. Por exemplo, de
acordo com a configuração de exemplo acima, ao clicar na aba de questões, para ser exibido o
conteúdo referente ao arquivo indicado em `contentFile` da questão, arquivo `001.txt` deve estar
presente no caminho `public/questions/ABC_2000`.

Ao finalizar a resolução de questões, a nota será atualizada no *chip* do assunto correspondente,
podendo conter uma de três cores, de acordo com a nota recebida: vermelho para notas inferiores à
70%, amarelo para notas entre 70% à 90% (não incluso), e verde para notas de 90% para cima.

Os arquivos em texto referentes às discursivas ficam localizados em pasta dedicada dentro de
`public/essays/`. Por exemplo, de acordo com a configuração de exemplo acima, deve existir a
pasta em `public/essays/simulado_abc_001` contendo os arquivos `entrada.txt` e `resposta.txt`,
referentes ao enunciado e resposta do candidato, respectivamente.

Ao clicar em avaliar uma discursiva, o Ollama será acionado e, ao finalizar, serão exibidos
a nota e data da avaliação atualizados. A nota é exibida em um esquema de cores no qual: vermelho
para notas inferiores à 7, amarelo para notas entre 7 à 9 (não incluso), e verde para notas de 9
para cima.

Observação: os arquivos de correções (`correcao.txt`) serão gerados nas suas respectivas pastas
dedicadas em `data/resultado/`. Por exemplo, de acordo com a configuração de exemplo acima, ao
finalizar a avaliação pela IA, o arquivo `correcao.txt`, referente ao *feedback* do modelo,
estará presente no caminho `data/resultado/simulado_abc_001/`.

O botão de visualizar em cada linha de discursiva mostra em um modal o enunciado, resposta do
candidato, e correção gerada pelo modelo.

## Scripts de apoio

- `scripts/create-question-files.sh`: recebe uma quantidade numérica como argumento e cria essa
  quantidade de arquivos .txt no diretório atual, nomeando-os sequencialmente com três dígitos
  (ex.: 001.txt, 002.txt, 003.txt).
- `scripts/generate-question-entries.sh`: recebe o nome de uma prova e a quantidade de questões
  como argumentos. Em seguida, gera um arquivo .txt com um registro JSON para cada questão,
  contendo o nome da prova, o ID sequencial, o caminho do arquivo de conteúdo, as alternativas
  ("C" e "E") e o campo de resposta vazio.
