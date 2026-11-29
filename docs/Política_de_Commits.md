## Política de Commits, Versionamento e Coding Standards

Para garantir a rastreabilidade, a organização e a qualidade do histórico do repositório, o projeto RotasDF adota uma política de *commits*, versionamento e padronização de código. Esta política está alinhada às práticas do Extreme Programming (XP), especialmente à integração contínua e à padronização de código, sendo fundamental para os processos de inspeção, manutenção e auditoria do software.

### 1. Padrão de Mensagens de Commit

Todas as mensagens de *commit* devem ser claras, objetivas e descrever a finalidade da alteração realizada.

A equipe adota o padrão **Conventional Commits**, utilizando a seguinte estrutura:

`tipo(escopo): descrição da alteração`

O escopo é opcional e identifica o módulo ou componente afetado pela alteração.

| Tipo | Finalidade |
|---|---|
| `feat` | Adição de uma funcionalidade. |
| `fix` | Correção de um defeito. |
| `docs` | Alteração na documentação. |
| `style` | Alterações de formatação que não afetam o comportamento do código. |
| `refactor` | Reestruturação do código sem alteração de comportamento. |
| `test` | Adição, correção ou aprimoramento de testes. |
| `perf` | Melhorias de desempenho. |
| `build` | Alterações no processo de compilação ou nas dependências. |
| `ci` | Alterações nos processos de integração e entrega contínua. |
| `chore` | Tarefas de manutenção e configuração do projeto. |
| `revert` | Reversão de alterações anteriores. |

**Exemplos:**

- `feat(trajetos): adiciona filtro por horário de partida`
- `fix(api): corrige conexão com PostgreSQL`
- `test(integracao): amplia os testes do módulo de linhas`
- `docs(testes): atualiza o plano de testes`
- `ci(github-actions): corrige execução dos testes de integração`
- `refactor(mobile): reorganiza componentes de navegação`

### 2. Commits Atômicos e Granulares

A equipe adota a prática de *commits* atômicos. Cada *commit* deve representar uma única alteração lógica e completa.

É expressamente proibida a realização de *commits* genéricos que misturem funcionalidades ou modificações não relacionadas em uma única alteração.

A granularidade dos *commits* facilita a revisão de código, a identificação de defeitos, a rastreabilidade dos requisitos e a reversão de alterações.

### 3. Fluxo de Branches e Pull Requests

Os *commits* que adicionam funcionalidades não devem ser enviados diretamente para as branches principais (`developer`).

São consideradas exceções as alterações temporárias destinadas a testes, posteriormente removidas, e as correções de natureza organizacional, como estrutura de pastas, indentação e formatação.

Quando as alterações não se enquadrarem nessas exceções, o fluxo obrigatório será:

- Todo trabalho deve ser realizado em branches isoladas (`feature/nome-da-tarefa`).
- Os *commits* devem ser enviados via `push` para a respectiva branch remota.
- A integração com a branch `developer` deve ocorrer exclusivamente por meio de um **Pull Request (PR)**, submetido à revisão de código do Analista de Qualidade.
- Os *commits* enviados à branch `docs` não necessitam de revisão pelo Analista de Qualidade.

### 4. Segurança e Higiene do Repositório

É terminantemente proibido o envio de credenciais, senhas, chaves de API, chaves privadas ou arquivos de ambiente contendo informações sensíveis em qualquer *commit*.

O arquivo `.gitignore` deve ser rigorosamente mantido para evitar o versionamento de dependências, arquivos temporários, pastas desnecessárias, artefatos de compilação e arquivos locais de configuração.

Arquivos de exemplo, como `.env.example`, podem ser versionados, desde que não contenham credenciais reais.

### 5. Coding Standards — Padrões de Código

Em conformidade com a prática de *Coding Standards* do Extreme Programming (XP), todos os integrantes da equipe devem seguir convenções de desenvolvimento comuns, garantindo a legibilidade, a consistência, a manutenibilidade e a qualidade do código-fonte.

#### 5.1. Convenções de Nomenclatura

| Elemento | Padrão | Exemplo |
|---|---|---|
| Variáveis JavaScript | `camelCase` | `linhaSelecionada` |
| Funções JavaScript | `camelCase` | `buscarParadas` |
| Classes e componentes React | `PascalCase` | `LinhasScreen` |
| Constantes globais | `UPPER_SNAKE_CASE` | `API_URL` |
| Variáveis e funções Python | `snake_case` | `importar_dados` |
| Tabelas e colunas SQL | `snake_case` | `horarios_paradas` |
| Arquivos de testes | Sufixo `.test.js` | `linhasService.test.js` |

Os nomes devem representar claramente a responsabilidade do elemento, evitando abreviações desnecessárias e nomenclaturas genéricas.

#### 5.2. Formatação e Legibilidade

- Utilizar indentação consistente de dois espaços em JavaScript e quatro espaços em Python.
- Manter a organização e a formatação do código de acordo com a linguagem utilizada.
- Remover imports, variáveis e funções não utilizados.
- Evitar duplicação desnecessária de código.
- Utilizar comentários para explicar decisões técnicas e comportamentos não evidentes.
- Evitar comentários redundantes e trechos de código obsoletos.

#### 5.3. Organização Arquitetural

O código deve respeitar a arquitetura estabelecida no Documento de Arquitetura do RotasDF, mantendo a separação de responsabilidades entre os componentes.

| Camada | Responsabilidade |
|---|---|
| Routes | Definição das rotas da API. |
| Controllers | Tratamento das requisições e respostas HTTP. |
| Services | Implementação das regras de negócio. |
| Repositories | Acesso e persistência de dados. |
| Middlewares | Autenticação, autorização e processamento intermediário. |
| Screens | Implementação das telas do aplicativo. |
| Components | Componentes reutilizáveis da interface. |
| Utils | Funções auxiliares e utilitários. |

A implementação de funcionalidades deve preservar a modularidade, o baixo acoplamento e a alta coesão entre os componentes.

#### 5.4. Tratamento de Erros e Segurança

- Tratar adequadamente exceções e falhas de comunicação.
- Validar os dados recebidos pela aplicação.
- Utilizar consultas SQL parametrizadas para prevenir SQL Injection.
- Evitar a exposição de informações sensíveis em mensagens de erro e logs.
- Utilizar variáveis de ambiente para configurações específicas de cada ambiente.
- Respeitar os mecanismos de autenticação e autorização do sistema.

#### 5.5. Padronização de Testes

Os testes automatizados devem seguir as convenções de organização e nomenclatura estabelecidas no Plano de Testes do RotasDF.

Sempre que aplicável, os testes devem:

- Possuir descrições claras sobre os comportamentos verificados.
- Contemplar cenários positivos e negativos.
- Utilizar mocks nos testes unitários para isolar dependências.
- Utilizar dependências reais nos testes de integração quando necessárias ao objetivo do cenário.
- Ser independentes e reproduzíveis.
- Evitar dependência do banco de dados de produção.
- Ser executados antes da integração de novas funcionalidades à branch `developer`.

#### 5.6. Inspeção e Conformidade

A conformidade com os Coding Standards deve ser observada durante a implementação e a revisão dos Pull Requests.

O Analista de Qualidade deve verificar a aderência às convenções estabelecidas, a organização arquitetural, a legibilidade, a segurança e a presença dos testes aplicáveis.