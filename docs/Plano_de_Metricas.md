# Plano de Métricas — RotasDF

**Equipe Knuth (T02_KNUTH)** — Métodos de Desenvolvimento de Software, UnB/FCTE, 2026/2  
**Versão:** 1.3

## Integrantes do Grupo

| Matrícula | Nome | Função (responsabilidade) | Pontos de participação |
| :--- | :--- | :--- | :---: |
| 252014223 | Gabriel Sakai e Silva | Analista de qualidade / desenvolvedor | 16,67 |
| 242015601 | Emanuele Victor Santos | Scrum master / Líder do grupo / desenvolvedor | 16,67 |
| 232013990 | Gabriel Felix Mota Soares | Dono do produto / desenvolvedor | 16,67 |
| 190128160 | Guilherme Maciel de Meneses | Desenvolvedor | 16,67 |
| 222024819 | Gabriela Xavier Rodrigues | Desenvolvedor | 16,66 |
| 242015460 | Denilson Lima Santos | Desenvolvedor | 16,66 |
| | | **Total** | **100** |

## Histórico de Revisões

| Data | Versão | Descrição | Autor(es) |
| :--- | :---: | :--- | :--- |
| 15/11/2026 | 1.0 | Plano de Métricas (GQM) com uma métrica de negócio (TSTP) e uma métrica de projeto (TCH) | Emanuele Victor Santos |
| 15/11/2026 | 1.1 | Inclusão da tabela de integrantes do grupo | Emanuele Victor Santos |
| 22/11/2026 | 1.2 | Alinha DoD com a Visão (v1.3.1), detalha aplicação do DoD aos requisitos, preenche histórico de medições (S1–S3) e ajusta cronograma da TSTP (reparo dos DEF-018, DEF-034, DEF-035, DEF-036 e DEF-037) | Emanuele Victor Santos |
| 30/11/2026 | 1.3 | Substitui a TSTP pela Cobertura da Informação ao Passageiro (CIP) como métrica de negócio, com justificativa; corrige a linha de base da TCH segundo a Tabela 7 da Visão e as datas de merge do GitHub; registra as medições finais (TCH de S1 a S5 e CIP) com faixa, análise e decisão; publica dados e relatórios em `docs/metricas/` (reparo dos DEF-018, DEF-034, DEF-035, DEF-036, DEF-037, DEF-038 e, para este Plano, DEF-010) | Gabriel Felix Mota Soares |

---

## 1. Introdução

Este documento define as métricas do projeto **RotasDF**, seguindo a abordagem **GQM** (*Goal–Question–Metric*) (BASILI; CALDIERA; ROMBACH, 1994). As métricas acompanham a disponibilidade das informações de transporte de que o passageiro precisa para planejar viagens e a capacidade de entrega da equipe ao longo das Sprints. A **CIP** operacionaliza o objetivo do produto de facilitar o acesso às informações de linhas, horários e paradas (Visão, seções 1.3 e 4), enquanto a **TCH** operacionaliza o objetivo GQM de cumprimento do planejamento e aderência à Definição de Pronto (Visão, seções 3 e 5.1). Para as duas métricas, este Plano estabelece a meta operacional de **80%**.

Os dados coletados e os relatórios de medição ficam versionados em `docs/metricas/` e são publicados no site da documentação:

| Métrica | Dados | Relatórios |
| :--- | :--- | :--- |
| CIP (negócio) | [`cip.csv`](metricas/cip.csv) | [Relatório da CIP](metricas/relatorio-cip.md) |
| TCH (projeto) | [`tch.csv`](metricas/tch.csv) | [Relatório da TCH](metricas/relatorio-tch.md) e [Registro de escopo](metricas/registro-escopo.md) |

---

## 2. Métrica de negócio — Cobertura da Informação ao Passageiro (CIP)

### 2.1 Objetivo de medição (GQM)

| Elemento | Definição |
| :--- | :--- |
| **Objeto** | Informações de transporte (linhas, itinerários, quadros de horários e paradas) disponibilizadas pelo RotasDF ao passageiro. |
| **Finalidade** | Avaliar se o produto oferece as informações necessárias para o passageiro planejar suas viagens. |
| **Foco** | Cobertura das linhas com itinerário e quadro de horários vigente e das paradas ativas atendidas por pelo menos uma linha. |
| **Ponto de vista** | Passageiros e Dono do Produto. |
| **Contexto** | Base de dados do RotasDF carregada pelo importador (RF20) a partir dos arquivos oficiais de transporte do DF (`gtfs/data`) e corrigida pelo administrador (RF23), consumida pela API e pelo aplicativo. |

### 2.2 Esquema GQM: objetivo, questões e métricas

**Objetivo (Goal):** avaliar se o RotasDF disponibiliza ao passageiro as informações de transporte necessárias ao planejamento de suas viagens.

| Questão | Métrica |
| :--- | :--- |
| **Q1.** Qual proporção das linhas cadastradas tem itinerário e quadro de horários consultáveis? | CIP de linhas (%). |
| **Q2.** Qual proporção das paradas ativas é atendida por pelo menos uma linha? | CIP de paradas (%). |
| **Q3.** Em quais tipos de dia o passageiro encontra horários? | Proporção de linhas com horário em dia útil, sábado e domingo/feriado (%), de caráter informativo. |

### 2.3 Modelo de coleta — ficha de definição

| Campo | Definição operacional |
| :--- | :--- |
| **Nome** | Cobertura da Informação ao Passageiro (CIP). |
| **Processo de medição** | Após cada execução do importador (RF20) ou lote de correções manuais (RF23), contar no banco do ambiente as linhas com itinerário e horários e as paradas atendidas, conforme as fórmulas desta ficha, e registrar a linha correspondente em `docs/metricas/cip.csv`, com a data e a origem dos dados. Registrar também as linhas sem horário e a quantidade de paradas sem linha, que orientam as correções. |
| **Fórmulas** | CIP de linhas = (linhas com ao menos uma viagem com horários ÷ linhas cadastradas) × 100. CIP de paradas = (paradas presentes em ao menos um itinerário ÷ paradas ativas) × 100. Cobertura por tipo de dia = (linhas com ao menos uma viagem no calendário do tipo ÷ linhas cadastradas) × 100. |
| **Responsável** | Gabriel Felix Mota Soares (Dono do Produto), com apoio de Gabriel Sakai e Silva (Analista de Qualidade). |
| **Periodicidade** | A cada importação de dados e no fechamento de cada Sprint, a partir da S5. |
| **Armazenamento no Git** | `docs/metricas/cip.csv` e `docs/metricas/relatorio-cip.md`. |
| **Unidade / escala** | Percentual de 0% a 100%. |
| **Agregações** | CIP de linhas, CIP de paradas e cobertura por tipo de dia; tabela e gráfico de barras. |

### 2.4 Modelo de análise e tomada de decisão

| Item | Critério e encaminhamento |
| :--- | :--- |
| **Faixa esperada** | 80% a 100% para a CIP de linhas e a CIP de paradas. A Q3 é informativa e não tem faixa, porque nem toda linha opera aos sábados, domingos e feriados. |
| **Valores limite** | Satisfatório: a partir de 80%. Atenção: 60% a 79,99%. Crítico: abaixo de 60%. |
| **Decisão ao atingir o limite** | A partir de 80%: manter, corrigir os casos pontuais pelo RF23 e reportar divergências à fonte oficial. Entre 60% e 79,99%: revisar o importador (cruzamento das paradas com os traçados e filtro de vigência) antes da próxima entrega. Abaixo de 60%: tratar como defeito crítico do RF20 e priorizar a correção na Sprint seguinte. |
| **Ações sugeridas** | Conferir na fonte oficial as linhas sem horário, cadastrar horários pelo RF23 quando a linha estiver em operação, revisar a tolerância do cruzamento entre paradas e traçados e repetir a medição após cada correção. |

### 2.5 Substituição da TSTP

A versão 1.2 deste Plano definia como métrica de negócio a Taxa de Sucesso de Tarefas de Planejamento (TSTP), medida em duas rodadas de testes de usabilidade com no mínimo cinco participantes cada, previstas para 25/11 e 29/11/2026. As rodadas dependiam da integração completa dos fluxos de trajeto, linhas e alertas no aplicativo e não foram realizadas até o encerramento da Sprint 5, o que mantinha aberto o DEF-035 da inspeção. Para não publicar valores sem coleta, a métrica de negócio passou a ser a CIP, que acompanha o mesmo objetivo do produto (acesso às informações para planejar viagens) com dados objetivos, verificáveis e reproduzíveis a cada importação. A definição da TSTP e o seu roteiro de tarefas permanecem no histórico do repositório (versão 1.2) como recomendação para a evolução do produto.

---

## 3. Métrica de projeto — Taxa de Conclusão de Histórias por Sprint (TCH)

### 3.1 Objetivo de medição (GQM)

| Elemento | Definição |
| :--- | :--- |
| **Objeto** | Histórias de usuário assumidas no Sprint Backlog. |
| **Finalidade** | Avaliar o cumprimento do planejamento e a capacidade de entrega da equipe. |
| **Foco** | Percentual de histórias concluídas conforme a Definição de Pronto (DoD). |
| **Ponto de vista** | Equipe de desenvolvimento, Scrum Master e Dono do Produto. |
| **Contexto** | Cinco Sprints semanais do RotasDF, de 26/10/2026 a 29/11/2026, com Scrum e XP. |

### 3.2 Esquema GQM: objetivo, questões e métricas

**Objetivo (Goal):** avaliar o cumprimento do planejamento e a capacidade de entrega da equipe do RotasDF em cada Sprint.

| Questão | Métrica |
| :--- | :--- |
| **Q1.** Qual percentual das histórias planejadas é concluído em cada Sprint? | Taxa de conclusão de histórias (%). |
| **Q2.** Como varia o cumprimento do planejamento entre as Sprints? | Taxa por Sprint e evolução em pontos percentuais. |
| **Q3.** O desempenho difere entre histórias *Must*, *Should* e *Could*? | Taxa de conclusão por prioridade do backlog (%). |

### 3.3 Modelo de coleta — ficha de definição

| Campo | Definição operacional |
| :--- | :--- |
| **Nome** | Taxa de Conclusão de Histórias por Sprint (TCH). |
| **Processo de medição** | No *Sprint Planning*, congelar uma lista-base das histórias planejadas no início da Sprint, com ID e prioridade (conforme Tabela 7 do Documento de Visão). Ao final de cada Sprint, verificar cumulativamente a **Definição de Pronto (DoD)** definida na Seção 3 do Documento de Visão: **(a)** testes unitários implementados; **(b)** código implementado atendendo aos critérios de aceitação verificáveis da história (Visão, Tabela 8); e **(c)** revisão e *merge* via Pull Request na branch `developer` dentro do prazo da Sprint. História parcialmente implementada ou mergeada fora da janela temporal da Sprint conta como não concluída (`0`) naquela Sprint. História incluída no meio da Sprint é registrada separadamente como mudança de escopo e não altera o denominador da linha de base. |
| **Fórmula** | TCH = (histórias planejadas no início da Sprint e concluídas integralmente conforme a DoD dentro da janela da Sprint ÷ histórias planejadas no início da Sprint) × 100. Sem histórias planejadas, registrar "não aplicável", sem dividir por zero. |
| **Responsável** | Emanuele Victor Santos (Scrum Master), com validação de Gabriel Felix Mota Soares (Dono do Produto). |
| **Periodicidade** | Ao final de cada Sprint, antes da *Sprint Review*. *(Nota de rastreabilidade: as medições das Sprints S1 e S2 foram reconstruídas retroativamente em 15/11/2026 com base no cronograma do Documento de Visão e no histórico de merges do GitHub; a S3 foi medida em 15/11/2026 e revisada em 29/11/2026 para corrigir a linha de base; a S4 foi registrada em 21/11/2026 e conferida em 29/11/2026; a S5 foi medida no encerramento, em 29/11/2026.)* |
| **Armazenamento no Git** | `docs/metricas/tch.csv` (um requisito por linha), `docs/metricas/relatorio-tch.md` e `docs/metricas/registro-escopo.md`, versionados no repositório GitHub da equipe e publicados no site. O GitHub Projects serve como fonte de acompanhamento, não como substituto do arquivo no Git. |
| **Unidade / escala** | Percentual de 0% a 100%. |
| **Agregações** | Por Sprint e prioridade *Must*/*Should*/*Could*; tabela, gráfico de barras e evolução temporal. |

### 3.4 Modelo de análise e tomada de decisão

| Item | Critério e encaminhamento |
| :--- | :--- |
| **Faixa esperada** | 80% a 100% das histórias planejadas concluídas (meta operacional definida neste Plano para atendimento ao objetivo GQM da seção 5.1 do Documento de Visão). |
| **Valores limite** | Satisfatório: a partir de 80%. Atenção: 60% a 79,99%. Crítico: abaixo de 60%. |
| **Decisão ao atingir o limite** | A partir de 80%: manter e monitorar. Entre 60% e 79,99%: analisar causas e ajustar a capacidade da Sprint seguinte. Abaixo de 60%: realizar replanejamento formal com o Dono do Produto, priorizando itens *Must* (critérios de replanejamento da Visão, seção 2.5). |
| **Ações sugeridas** | Identificar impedimentos, reduzir trabalho em andamento, redistribuir tarefas, adotar programação em pares, renegociar escopo e registrar histórias pendentes no backlog. |

### 3.5 Aplicação da Definição de Pronto (DoD) aos Requisitos do Backlog

Para eliminar subjetividade na apuração da **TCH** e garantir rastreabilidade direta entre o código entregue e o backlog (Visão, Seções 3 e 4.4), cada requisito funcional (`RF01` a `RF24` / `US01` a `US24`) é submetido a um protocolo objetivo de verificação em quatro etapas antes de ser contabilizado como concluído (`no_prazo = 1`) no arquivo `docs/metricas/tch.csv`:

| Critério da DoD (Visão, Seção 3) | Como é aplicado aos requisitos (`RF01`–`RF24`) | Evidência auditável exigida no repositório |
| :--- | :--- | :--- |
| **(b) Código implementado e aderente aos critérios de aceitação** | Todos os fluxos principais, validações de entrada e mensagens de erro/estado vazio especificados para o requisito na **Tabela 8 da Visão (Seção 4.4.1)** devem estar funcionalmente implementados nas camadas aplicáveis (API REST em `api/src/` e/ou interface mobile em `mobile/src/`). | Arquivos de rotas, controladores, serviços e telas correspondentes ao RF integrados na branch `developer`. |
| **(a) Testes unitários implementados** | Cada requisito funcional deve possuir suíte de testes unitários automatizados cobrindo suas regras de negócio e condições de borda descritas nos critérios de aceitação (ex.: validações de parâmetros, filtros, permissões por perfil JWT e tratamento de ausência de dados). | Arquivos `*.test.js` (Jest) ou `test_*.py` (Pytest) do módulo do requisito, incluídos no Pull Request. |
| **(c) Revisão por pares (*Code Review*)** | O Pull Request contendo a implementação e os testes do requisito deve ser revisado por outro integrante da equipe (preferencialmente o Analista de Qualidade), verificando aderência aos critérios de aceitação da Tabela 8 e padrões de código. | Registro de revisão/aprovação formal no Pull Request antes do fechamento. |
| **(c) Integração (*merge*) na `developer` dentro do prazo da Sprint** | O Pull Request aprovado deve ser mesclado na branch `developer` até as 23h59 do domingo de encerramento da respectiva Sprint. Entregas mescladas após o fechamento da janela são contabilizadas como passivo entregue na Sprint em que o merge efetivamente ocorreu. | Data e hora do *merge* do PR na branch `developer`, registradas no histórico do GitHub e em `docs/metricas/tch.csv`. |

#### Regra de contabilização por tipo de requisito:
* **Requisitos de Back-end + Front-end (ex.: `RF01`, `RF07`, `RF10`, `RF13`, `RF14`, `RF16`, `RF17`, `RF22`):** só atingem a DoD completa quando tanto os endpoints da API quanto a integração na interface mobile (ou painel administrativo) estão mesclados e testados. Enquanto apenas uma camada estiver integrada, o requisito permanece com status `parcial (0)` na TCH.
* **Requisitos exclusivamente de Back-end/Infraestrutura (ex.: `RF20` – Importação GTFS; `RF21` – Autenticação Admin via middleware/API):** atingem a DoD quando o serviço/endpoint, as validações de integridade/segurança e os respectivos testes automatizados estão mesclados na `developer`.

---

## 4. Registro das medições

Cada linha registra o valor medido, a faixa e a análise com a decisão tomada. As medições das Sprints S1 e S2 foram reconstruídas em 15/11/2026, como indicado na seção 3.3. O detalhamento por requisito, com os Pull Requests e as datas de merge, está no [Relatório da TCH](metricas/relatorio-tch.md); o detalhamento da CIP, no [Relatório da CIP](metricas/relatorio-cip.md).

| Medição | Data da coleta | Valor medido | Faixa | Análise e decisão |
| :--- | :--- | :--- | :--- | :--- |
| **TCH — S1** *(reconstruída)* | 15/11/2026 | **0%** (0/4) | Crítico (< 60%) | Atraso inicial na configuração do ambiente Docker/PostgreSQL e na estruturação da base de dados impediu entregas dentro da janela (26/10 a 01/11). A API do `RF08` e do `RF10` entrou na S2 (PR `#7`, 05/11); a busca do `RF07` e as telas entraram na S3 (PRs `#10` e `#22`, 10 e 11/11). **Decisão:** priorizar a conclusão da base de consulta de linhas e isolar o risco do importador `RF20`. |
| **TCH — S2** *(reconstruída)* | 15/11/2026 | **0%** (0/5) | Crítico (< 60%) | O passivo da S1 ocupou a S2 (02/11 a 08/11). Nenhuma história planejada para a S2 (`RF01`, `RF02`, `RF03`, `RF09`, `RF18`) foi integrada dentro da janela; o desenvolvimento de `RF01`, `RF02`, `RF03` e `RF18` começou em 10/11, já na S3. **Decisão:** concentrar a integração via Pull Requests na S3 para absorver o passivo acumulado. |
| **TCH — S3** | 15/11/2026, revisada em 29/11/2026 | **0%** (0/4) | Crítico (< 60%) | Linha de base corrigida para os quatro requisitos da Tabela 7 (`RF13`, `RF21`, `RF22`, `RF23`). A S3 integrou o passivo de S1 e S2 (`RF07` e `RF08` em 10/11; `RF10`, `RF01`, `RF02` e `RF03` em 11/11; `RF20` em 12/11); a API do `RF18` entrou em 12/11, e a parte do aplicativo, na S4. Das histórias da S3, o `RF21` teve o último commit no domingo, às 18h07, e o `RF13` recebeu commits até 2h38 de 16/11; os dois foram mesclados em 16/11, por volta de 2h30 (PRs `#30` e `#31`). `RF22` e `RF23` ficaram para as Sprints seguintes. **Decisão:** replanejamento formal com o Dono do Produto ([registro de escopo](metricas/registro-escopo.md), seção 3), priorizando os requisitos *Must* na S4. |
| **TCH — S4** | 21/11/2026, conferida em 29/11/2026 | **100%** (5/5) | Satisfatório (≥ 80%) | `RF14`, `RF16`, `RF17`, `RF19` e `RF24` integrados entre 20/11 e 21/11. O passivo `RF13` e `RF21` (16/11), `RF22` e `RF18` (21/11) também entrou na S4. **Decisão:** manter o ritmo e a integração por Pull Request; levar à S5 o passivo `RF23` e a pendência `RF09`. |
| **TCH — S5** | 29/11/2026 | **83,3%** (5/6) | Satisfatório (≥ 80%) | `RF04`, `RF05`, `RF06` e `RF11` integrados em 25/11 e `RF15` em 27/11; `RF12` (*Could*) não foi iniciado. O passivo `RF23` entrou em 26/11 (PR `#69`). **Decisão:** encerrar o projeto com `RF09` e `RF12` registrados como pendências do backlog. |
| **CIP — linhas** | 29/11/2026 | **98,7%** (915/927) | Satisfatório (≥ 80%) | 12 linhas cadastradas não têm horário vigente (lista no relatório). **Decisão:** manter; conferir essas linhas na fonte oficial e cadastrar os horários pelo `RF23` quando estiverem em operação. |
| **CIP — paradas** | 29/11/2026 | **94,9%** (5.104/5.376) | Satisfatório (≥ 80%) | 272 paradas ativas não aparecem em nenhum itinerário. **Decisão:** manter; revisar no importador o cruzamento das paradas com os traçados das linhas. |
| **CIP — por tipo de dia** | 29/11/2026 | Dia útil 96,2%; sábado 57,5%; domingo e feriado 42,5% | Informativa | Coerente com a redução da operação nos fins de semana. Sem decisão associada. |

### 4.1 Síntese

**TCH (Q1 e Q2).** 10 dos 24 requisitos planejados (41,7%) foram concluídos dentro da Sprint prevista. As três primeiras Sprints ficaram em 0%; após o replanejamento, a TCH subiu 100 pontos percentuais na S4 e recuou 16,7 pontos na S5, mantendo-se acima da meta.

![TCH por Sprint](metricas/graficos/tch-por-sprint.svg)

**TCH (Q3).** Os requisitos *Must* concentravam-se nas três primeiras Sprints e foram os mais atrasados:

| Prioridade | Planejados | No prazo | TCH |
| :--- | :---: | :---: | :---: |
| *Must* | 10 | 1 | 10,0% |
| *Should* | 8 | 5 | 62,5% |
| *Could* | 6 | 4 | 66,7% |

**CIP (Q1 a Q3).** As duas medidas principais estão na faixa satisfatória, e a cobertura por tipo de dia acompanha a operação reduzida nos fins de semana.

![CIP em 29/11/2026](metricas/graficos/cip.svg)

---

## 5. Referências bibliográficas

BASILI, Victor R.; CALDIERA, Gianluigi; ROMBACH, H. Dieter. The Goal Question Metric Approach. In: MARCINIAK, John J. (ed.). **Encyclopedia of Software Engineering**. New York: Wiley, 1994.

EQUIPE KNUTH (T02_KNUTH). **RotasDF: Visão do Produto e do Projeto**. Versão 1.3.1. Brasília, 21 nov. 2026. Seções 1, 2, 3, 4, 5 e 6.
