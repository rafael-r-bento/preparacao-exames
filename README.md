# preparacao-exames

Aplicação para administrar seus estudos de forma simples, combinando conteúdo e questões,
com **score** indicando grau de assimilação de assunto.

![](./images/conteudo.webp)

![](./images/questoes.webp)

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

