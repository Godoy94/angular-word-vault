# Vocabulário EN (`angular-word-vault`)

Dicionário de inglês e treinador interativo de vocabulário em **Angular 22**, consumindo a **Free Dictionary API** em tempo real — com transcrição fonética, reprodutor de pronúncia em áudio, significados agrupados por classe gramatical, sinônimos e antônimos clicáveis, caderno de palavras salvo no navegador e modo de revisão por flashcards.

![Captura de tela do Vocabulário EN](docs/screenshot.png)

## Funcionalidades

- **Busca instantânea de palavras em inglês**: consulta direta na Free Dictionary API, com chips de sugestões iniciais (`resilience`, `serendipity`, `architecture`, `async`, `ubiquitous`, `pragmatic`) e histórico de buscas recentes.
- **Fonética e pronúncia em áudio**: exibe a transcrição fonética e reproduz o áudio real da pronúncia quando fornecido pela API.
- **Significados por classe gramatical**: agrupa definições com rótulos em português (*Substantivo*, *Verbo*, *Adjetivo*, *Advérbio*, etc.), exemplos de uso e **sinônimos/antônimos clicáveis** para navegar entre palavras relacionadas.
- **Caderno de palavras (`localStorage`)**: salve palavras, filtre por status (*Todas*, *Revisar*, *Dominadas*) ou texto, reabra qualquer termo ou remova individualmente.
- **Revisão em Flashcards**: modo de treino ativo com barra de progresso, virada de carta para revelar definição e exemplo, áudio na carta, filtro *Só revisar* e marcação persistida de *Dominada* ou *Precisa revisar*.
- **Estados completos de interface**: carregamento (skeleton), estado dedicado para **404 palavra não encontrada**, tratamento de erro de rede com *Tentar novamente* e estados vazios claros.

## API pública consumida (sem chave de API)

Este projeto consome a **Free Dictionary API**, 100% pública e sem necessidade de chave ou credenciais:

- `GET https://api.dictionaryapi.dev/api/v2/entries/en/{word}`

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, novo fluxo de controle `@if`/`@for`, `inject()`, rotas com lazy loading)
- **TypeScript** (modo estrito) e **SCSS**
- **HttpClient** (`provideHttpClient()`) e **Reactive Forms**
- **Vitest + jsdom** (`@angular/build:unit-test`) com mocks HTTP via `provideHttpClientTesting()`
- **angular-eslint** (ESLint v10)
- **GitHub Actions** (CI em Node 22 executando lint, testes e build)

## Estrutura de pastas

```text
src/app/
├── components/
│   ├── flashcard-review/  # Modo de revisão interativa por flashcards
│   ├── notebook-panel/    # Caderno salvo com filtros por domínio e busca
│   ├── word-entry/        # Cartão de definição, fonética, áudio e sinônimos
│   └── word-search/       # Campo de busca, sugestões rápidas e recentes
├── models/                # Interfaces TypeScript e mapa de classes gramaticais
├── pages/
│   └── vault-page/        # Página principal carregada por rota lazy
└── services/
    ├── dictionary.service.ts        # Cliente HTTP e normalizador da Free Dictionary API
    └── notebook-storage.service.ts  # Persistência reativa do caderno em localStorage
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm start

# Executar verificação de lint
npm run lint

# Executar testes unitários e de componentes
npm test

# Gerar build de produção
npm run build
```
