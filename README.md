# preparacao-exames

Aplicação para administrar seus estudos de forma simples, combinando conteúdo, questões
objetivas e discursivas.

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
permitindo especificar os assuntos e suas respectivas questões objetivas e discursivas, no
formato:

```json
[
  {
    "name": "Nome do Assunto",
    "score": 0,
    "contentFile": "NOME_ASSUNTO",
    "questions": [
      {
        "exam": "ABC 2000",
        "id": "1",
        "contentFile": "ABC_2000/001",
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

Os arquivos de texto referentes aos conteúdos dos assuntos ficam localizados na pasta
`data/subjects/`. Por exemplo, de acordo com a configuração apresentada, o arquivo `NOME_ASSUNTO.txt`
deverá estar presente no caminho `data/subjects/`, correspondendo ao valor definido em
`contentFile` para o respectivo assunto.

Os arquivos de texto referentes às questões ficam localizados na pasta `data/questions/`. Por
exemplo, de acordo com a configuração apresentada, o arquivo `001.txt` deverá estar presente no
caminho `data/questions/ABC_2000/`, correspondendo ao valor definido em `contentFile` para a
respectiva questão.

Ao finalizar a resolução de questões na aba de questões, a nota obtida será atualizada no *chip*
do assunto correspondente.

A nota será representada por um esquema de cores:
- Vermelho: notas inferiores a 70%.
- Amarelo: notas iguais ou superiores a 70% e inferiores a 90%.
- Verde: notas iguais ou superiores a 90%.

Observação: são selecionadas aleatoriamente até 100 questões por assunto para compor o conjunto de
questões exibido na aba de questões.

Os arquivos de texto referentes às questões discursivas ficam armazenados em pastas específicas
dentro de `data/essays/`. Por exemplo, de acordo com a configuração apresentada, deverá existir
a pasta `data/essays/simulado_abc_001/` contendo os arquivos:
- `entrada.txt`: enunciado da questão discursiva.
- `resposta.txt`: resposta elaborada pelo candidato.

Ao acionar a avaliação de uma questão discursiva, o Ollama será utilizado para realizar a correção
automatizada. Ao finalizar o processamento, a nota e a data da avaliação serão atualizadas na
aplicação.

A nota será representada por um esquema de cores:
- Vermelho: notas inferiores a 7.
- Amarelo: notas iguais ou superiores a 7 e inferiores a 9.
- Verde: notas iguais ou superiores a 9.

Observação: os arquivos de correção (`correcao.txt`) serão gerados em suas respectivas pastas
dentro de `data/essays/`. Por exemplo, ao finalizar a avaliação da questão discursiva
`simulado_abc_001`, o arquivo contendo o *feedback* gerado pelo modelo estará disponível em
`data/essays/simulado_abc_001/correcao.txt`.

O botão de visualizar, disponível em cada linha de questão discursiva, abre um modal com o
enunciado, a resposta do candidato e a correção gerada pelo modelo.

## Scripts de apoio

- `scripts/create-question-files.sh`: recebe uma quantidade numérica como argumento e cria essa
  quantidade de arquivos .txt no diretório atual, nomeando-os sequencialmente com três dígitos
  (ex.: `001.txt`, `002.txt`, `003.txt`).
- `scripts/generate-question-entries.sh`: recebe o nome de uma prova e a quantidade de questões
  como argumentos. Em seguida, gera um arquivo .txt contendo um registro JSON para cada questão,
  com o nome da prova, o ID sequencial, o caminho do arquivo de conteúdo, as alternativas
  ("C" e "E") e o campo de resposta vazio.
- `scripts/split-question-files.sh`: lê o arquivo `questions.txt` e separa questões identificadas
  por números isolados, salvando cada uma em um arquivo .txt individual, nomeado sequencialmente
  com três dígitos (ex.: `001.txt`, `002.txt`, `003.txt`).
