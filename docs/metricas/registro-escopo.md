# Registro de Escopo e Rastreabilidade de Entregas — RotasDF

**Projeto:** RotasDF (Turma T02 - Knuth — UnB/FCTE)  
**Data de Atualização:** 30/11/2026 (fechamento da Sprint 5 e correção da linha de base, reparo do DEF-038)  
**Scrum Master:** Emanuele Victor Santos  
**Product Owner (PO):** Gabriel Felix Mota Soares  

---

## 1. Linha de Base por Sprint

A linha de base de cada Sprint é a distribuição definida na **Tabela 7 (Seção 4.4) do Documento de Visão** (`docs/Documento_de_Visao_do_Produto.md`, v1.3.1). A coluna *Sprint* dessa tabela não mudou desde a primeira versão do documento (28/10/2026). Como as Sprints 1, 2 e 3 não contaram com atas isoladas de *Sprint Planning*, a linha de base dessas Sprints foi reconstruída em **15/11/2026** e revisada em **29/11/2026**:

* **Sprint 1 (26/10/2026 a 01/11/2026):** 4 histórias planejadas (`RF07`, `RF08`, `RF10`, `RF20`).
* **Sprint 2 (02/11/2026 a 08/11/2026):** 5 histórias planejadas (`RF01`, `RF02`, `RF03`, `RF09`, `RF18`).
* **Sprint 3 (09/11/2026 a 15/11/2026):** 4 histórias planejadas (`RF13`, `RF21`, `RF22`, `RF23`).
* **Sprint 4 (16/11/2026 a 22/11/2026):** 5 histórias planejadas (`RF14`, `RF16`, `RF17`, `RF19`, `RF24`).
* **Sprint 5 (23/11/2026 a 29/11/2026):** 6 histórias planejadas (`RF04`, `RF05`, `RF06`, `RF11`, `RF12`, `RF15`).

---

## 2. Histórico Consolidado da Taxa de Conclusão de Histórias (TCH)

Conforme a *Definition of Done* (DoD) estabelecida na Seção 3 do Documento de Visão e detalhada na Seção 3.5 do Plano de Métricas, uma história só é contabilizada como concluída na Sprint após implementação completa dos critérios de aceitação (Visão, Tabela 8), testes unitários implementados, revisão por pares e integração (*merge*) via Pull Request na branch `developer` dentro da janela temporal da respectiva Sprint. O detalhamento por requisito, com datas e Pull Requests, está em [`tch.csv`](tch.csv) e no [Relatório da TCH](relatorio-tch.md).

| Sprint | Período | Planejadas | Concluídas na Janela | TCH (%) | Situação e Rastreabilidade de PRs |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **S1** *(reconstruída)* | 26/10 a 01/11 | 4 | 0 | **0%** | Atraso na configuração inicial do ambiente Docker/PostgreSQL e estruturação do banco. Nenhuma história foi mesclada até 01/11. A API do `RF08` e do `RF10` foi mesclada na **S2** pelo PR `#7` (05/11/2026); a busca do `RF07` e as telas dos três requisitos entraram na **S3** pelos PRs `#10` (10/11) e `#22` (11/11). `RF20` entrou na **S3** pelos PRs `#11`, `#14` (10/11) e `#23` (12/11). |
| **S2** *(reconstruída)* | 02/11 a 08/11 | 5 | 0 | **0%** | A absorção do passivo da S1 (PR `#7`, 05/11/2026) deslocou as entregas novas da S2. `RF01`, `RF02` e `RF03` foram mesclados na **S3** pelos PRs `#20` e `#21` (11/11). A API do `RF18` entrou na S3 (PR `#17`, 12/11) e a parte do aplicativo na **S4** (PRs `#59` e `#60`, 21/11). `RF09` não foi entregue. |
| **S3** | 09/11 a 15/11 | 4 | 0 | **0%** | A Sprint integrou o passivo de S1 e S2. `RF13` (PR `#30`) e `RF21` (PR `#31`) foram mesclados em 16/11, poucas horas após o fechamento da janela; houve ainda um merge direto de `RF13` na `developer` em 15/11, sem Pull Request, revertido 42 minutos depois. `RF22` (PR `#32`) entrou na S4 e `RF23` (PR `#69`) na S5. |
| **S4** | 16/11 a 22/11 | 5 | 5 | **100%** | `RF14` (PR `#47`), `RF16` (PRs `#24` e `#48`), `RF17` (PRs `#50` e `#57`), `RF19` (PRs `#49` e `#52`) e `RF24` (PR `#51`) mesclados entre 20/11 e 21/11. Passivo integrado na Sprint: `RF13`, `RF21`, `RF22` e `RF18`. |
| **S5** | 23/11 a 29/11 | 6 | 5 | **83,3%** | `RF04` (PR `#65`), `RF05` (PR `#66`), `RF06` (PR `#67`) e `RF11` (PR `#63`) mesclados em 25/11; `RF15` (PR `#70`) em 27/11. `RF12` não foi iniciado. Passivo integrado na Sprint: `RF23` (26/11). |

### Nota Técnica de Rastreabilidade — RF20 (Importador GTFS)
O script de ingestão GTFS (`gtfs/importador.py`, `RF20`) foi criado em 09/11 na branch `feature/modelo-banco` e entrou na `developer` pelo PR **`#11`** (10/11), com ajustes nos PRs **`#14`** e **`#23`**, todos mesclados na **Sprint 3**. O importador foi complementado pelos PRs **`#53`** (21/11, correção de importação) e **`#64`** (25/11, enriquecimento dos dados). A cobertura dos dados que o importador entrega ao passageiro passou a ser acompanhada pela métrica de negócio CIP (Plano de Métricas, seção 2).

---

## 3. Decisões de Replanejamento de Escopo (Sprint 3 → Sprints 4 e 5)

Em alinhamento entre a **Scrum Master** (Emanuele Victor Santos) e o **Product Owner** (Gabriel Felix Mota Soares), diante do passivo acumulado nas Sprints 1 e 2 e da priorização da estabilidade da arquitetura (API + Mobile + Banco GTFS):

1. **Absorção do Passivo na Sprint 3:** A equipe priorizou o fechamento da base funcional planejada para S1 e S2, integrando na `developer`, dentro da janela de 09/11 a 15/11, os requisitos `RF07`, `RF08`, `RF10` e `RF20` (S1) e `RF01`, `RF02` e `RF03` (S2), além da API do `RF18`.
2. **Proteção do Escopo Crítico (*Must Have*):** Histórias classificadas como *Should Have* e *Could Have* previstas para o encerramento do projeto permanecem alocadas na **Sprint 5** (conforme Tabela 7 da Visão: `RF04`, `RF05`, `RF06`, `RF11`, `RF12`, `RF15`), garantindo capacidade da equipe na **Sprint 4** para consolidar os requisitos essenciais (*Must Have*) e sanar os defeitos apontados na inspeção de 16/11/2026.
3. **Alocação de Entregas da Sprint 4 (16/11/2026 a 22/11/2026):**
   * **Passivo da S3 integrado na S4:** `RF13` (PR `#30`), `RF21` (PR `#31`) e `RF22` (PR `#32`).
   * **Passivo da S2 integrado na S4:** `RF18` (parte do aplicativo, PRs `#59` e `#60`).
   * **Passivo da S2 ainda pendente:** `RF09`.
   * **Histórias planejadas para a S4 (Tabela 7 da Visão):** `RF14` (sinalização de alertas), `RF16` (cadastro/autenticação de passageiro), `RF17` (favoritos), `RF19` (reporte de divergências) e `RF24` (análise de reportes).
   * **Em acompanhamento de risco:** `RF20` (Importador GTFS).
4. **Alocação de Entregas da Sprint 5 (23/11/2026 a 29/11/2026):**
   * **Histórias planejadas para a S5 (Tabela 7 da Visão):** `RF04`, `RF05`, `RF06`, `RF11`, `RF12` e `RF15`.
   * **Passivo da S3 integrado na S5:** `RF23` (PR `#69`).
5. **Encerramento do projeto (29/11/2026):** `RF09` (*Should*) e `RF12` (*Could*) não foram entregues e permanecem no backlog do produto como pendências.
