# Relatório de Medição — Taxa de Conclusão de Histórias (TCH)

| | |
| :--- | :--- |
| **Projeto** | RotasDF (Turma T02 – Knuth, UnB/FCTE) |
| **Plano de referência** | [Plano de Métricas](../Plano_de_Metricas.md), seção 3 |
| **Linha de base** | Tabela 7 do Documento de Visão (versão 1.3.1) |
| **Fontes dos dados** | Histórico de merges da branch `developer` no GitHub e [`tch.csv`](tch.csv) |
| **Consolidação** | Gabriel Felix Mota Soares (Dono do Produto) |
| **Data do registro** | 29/11/2026 |

## 1. Resultado por Sprint

10 dos 24 requisitos planejados (41,7%) foram concluídos dentro da Sprint prevista. As Sprints 1 a 3 ficaram na faixa crítica; depois do replanejamento, as Sprints 4 e 5 passaram da meta de 80%.

| Sprint | Período | Planejados | Concluídos no prazo | TCH | Faixa | Variação |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| S1 *(reconstruída)* | 26/10 a 01/11 | 4 | 0 | 0% | Crítico | — |
| S2 *(reconstruída)* | 02/11 a 08/11 | 5 | 0 | 0% | Crítico | 0 p.p. |
| S3 | 09/11 a 15/11 | 4 | 0 | 0% | Crítico | 0 p.p. |
| S4 | 16/11 a 22/11 | 5 | 5 | 100% | Satisfatório | +100 p.p. |
| S5 | 23/11 a 29/11 | 6 | 5 | 83,3% | Satisfatório | −16,7 p.p. |

![TCH por Sprint](graficos/tch-por-sprint.svg)

## 2. Detalhamento por requisito

Cada requisito aparece na Sprint em que estava planejado. "Entrou na `developer`" é a data e a hora do merge do último Pull Request necessário (fuso de Brasília).

| Sprint | Requisito | Prioridade | Entrou na `developer` | Pull Requests | Mesclado por | No prazo | Observação |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| S1 | `RF07` Buscar linha por número ou nome | Must | 10/11/2026 01:37 (S3) | [#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10) | Gabriel Sakai e Silva (também autor) | Não | busca e tela de linhas no PR [#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10) |
| S1 | `RF08` Consultar itinerário da linha | Must | 10/11/2026 01:37 (S3) | [#7](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/7), [#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10) | Emanuele Victor Santos (também autor); Gabriel Sakai e Silva (também autor) | Não | API em 05/11 ([#7](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/7)); tela do itinerário em 10/11 ([#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10)) |
| S1 | `RF10` Consultar quadro de horários da linha | Must | 11/11/2026 05:21 (S3) | [#7](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/7), [#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10), [#15](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/15), [#22](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/22) | Emanuele Victor Santos (também autor); Gabriel Sakai e Silva (também autor) | Não | API em 05/11 ([#7](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/7)); tela em 10/11 ([#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10) e [#15](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/15)); separação por sentido em 11/11 ([#22](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/22)) |
| S1 | `RF20` Importar dados de transporte | Must | 12/11/2026 10:32 (S3) | [#11](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/11), [#14](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/14), [#23](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/23) | Gabriel Sakai e Silva (também autor); Emanuele Victor Santos (também autor) | Não | complementado pelos PRs [#53](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/53) (21/11) e [#64](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/64) (25/11) |
| S2 | `RF01` Buscar trajeto entre origem e destino | Must | 11/11/2026 05:15 (S3) | [#20](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/20), [#21](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/21) | Gabriel Sakai e Silva (também autor) | Não |  |
| S2 | `RF02` Exibir trajeto detalhado em etapas | Must | 11/11/2026 05:15 (S3) | [#20](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/20), [#21](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/21) | Gabriel Sakai e Silva (também autor) | Não |  |
| S2 | `RF03` Usar localização atual como origem | Should | 11/11/2026 05:15 (S3) | [#20](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/20), [#21](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/21) | Gabriel Sakai e Silva (também autor) | Não |  |
| S2 | `RF09` Consultar linhas que atendem uma parada | Should | não entregue | — | — | Não | branch feature/rf09-linhas-parada sem merge |
| S2 | `RF18` Consultar buscas recentes | Could | 21/11/2026 17:39 (S4) | [#17](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/17), [#59](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/59), [#60](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/60) | Emanuele Victor Santos (também autor); Gabriel Sakai e Silva | Não | API em 12/11 ([#17](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/17)); parte do aplicativo em 21/11 ([#59](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/59) e [#60](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/60)) |
| S3 | `RF13` Consultar alertas de alteração vigentes | Must | 16/11/2026 02:38 (S4) | [#30](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/30) | Gabriel Sakai e Silva (também autor) | Não | merge direto sem PR em 15/11 16:01, revertido às 16:43 |
| S3 | `RF21` Autenticar administrador | Must | 16/11/2026 02:34 (S4) | [#31](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/31) | Gabriel Sakai e Silva | Não |  |
| S3 | `RF22` Cadastrar e gerenciar alertas | Must | 21/11/2026 11:33 (S4) | [#32](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/32) | Gabriel Sakai e Silva (também autor) | Não |  |
| S3 | `RF23` Manter linhas, paradas e horários | Should | 26/11/2026 19:24 (S5) | [#69](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/69) | Gabriel Sakai e Silva | Não |  |
| S4 | `RF14` Sinalizar alterações nos itens afetados | Must | 21/11/2026 11:57 (S4) | [#47](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/47) | Gabriel Sakai e Silva (também autor) | Sim |  |
| S4 | `RF16` Cadastrar e autenticar passageiro | Should | 20/11/2026 21:58 (S4) | [#24](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/24), [#48](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/48) | Gabriel Sakai e Silva (também autor) | Sim | cadastro em 15/11 ([#24](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/24)); recuperação e exclusão de conta em 20/11 ([#48](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/48)) |
| S4 | `RF17` Salvar linhas, paradas e trajetos favoritos | Should | 21/11/2026 15:22 (S4) | [#50](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/50), [#57](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/57) | Gabriel Sakai e Silva (também autor) | Sim |  |
| S4 | `RF19` Reportar divergência na informação | Could | 21/11/2026 12:34 (S4) | [#49](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/49), [#52](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/52) | Gabriel Sakai e Silva (também autor) | Sim |  |
| S4 | `RF24` Analisar reportes de usuários | Could | 21/11/2026 11:17 (S4) | [#51](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/51) | Gabriel Sakai e Silva | Sim |  |
| S5 | `RF04` Visualizar trajeto no mapa | Should | 25/11/2026 18:16 (S5) | [#65](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/65) | Gabriel Sakai e Silva | Sim |  |
| S5 | `RF05` Comparar e ordenar opções de trajeto | Should | 25/11/2026 20:59 (S5) | [#66](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/66) | Gabriel Sakai e Silva (também autor) | Sim |  |
| S5 | `RF06` Planejar viagem por horário de partida ou chegada | Could | 25/11/2026 22:32 (S5) | [#67](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/67) | Gabriel Sakai e Silva (também autor) | Sim |  |
| S5 | `RF11` Consultar próximas partidas em uma parada | Should | 25/11/2026 19:01 (S5) | [#63](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/63) | Gabriel Sakai e Silva (também autor) | Sim |  |
| S5 | `RF12` Exibir previsão de chegada em tempo real | Could | não entregue | — | — | Não | não iniciado |
| S5 | `RF15` Notificar alterações em itens favoritos | Could | 27/11/2026 17:05 (S5) | [#70](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/70) | Gabriel Sakai e Silva | Sim |  |

## 3. TCH por prioridade

| Prioridade | Planejados | No prazo | TCH |
| :--- | :---: | :---: | :---: |
| *Must* | 10 | 1 | 10,0% |
| *Should* | 8 | 5 | 62,5% |
| *Could* | 6 | 4 | 66,7% |

Os requisitos *Must* estavam concentrados nas Sprints 1 a 3, que atrasaram com a montagem do ambiente e da importação dos dados. Por isso, a prioridade mais alta teve a menor taxa no prazo, embora todos os requisitos *Must* tenham sido integrados até a S4.

## 4. Análise e decisões por Sprint

- **S1 (0%, crítico):** a configuração do ambiente e da base de dados ocupou a janela. A API do `RF08` e do `RF10` entrou na S2 (PR [#7](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/7), 05/11); a busca do `RF07` e as telas dos três requisitos entraram no início da S3 (PRs [#10](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/10) e [#22](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth/pull/22), 10 e 11/11). **Decisão:** priorizar a base de consulta de linhas e isolar o risco do importador (`RF20`).
- **S2 (0%, crítico):** o passivo da S1 ocupou a Sprint, e nenhuma história da S2 foi integrada até 08/11. O desenvolvimento de `RF01`, `RF02`, `RF03` e `RF18` começou em 10/11, já na S3. **Decisão:** concentrar a integração na S3.
- **S3 (0%, crítico):** a S3 integrou o passivo de S1 e S2 (`RF07`, `RF08`, `RF10`, `RF20`, `RF01`, `RF02` e `RF03`); a API do `RF18` entrou em 12/11, e a parte do aplicativo, na S4. Das histórias da própria S3, o `RF21` teve o último commit no domingo, às 18h07, e o `RF13` recebeu commits até 2h38 de 16/11; os dois foram mesclados em 16/11, por volta de 2h30. `RF22` e `RF23` ficaram para depois. **Decisão:** replanejamento formal com o Dono do Produto, priorizando os *Must* na S4 ([registro de escopo](registro-escopo.md), seção 3).
- **S4 (100%, satisfatório):** as cinco histórias planejadas entraram entre 20/11 e 21/11, junto com o passivo `RF13`, `RF21`, `RF22` e `RF18`. **Decisão:** manter o ritmo e a integração por Pull Request.
- **S5 (83,3%, satisfatório):** `RF04`, `RF05`, `RF06`, `RF11` e `RF15` entraram entre 25/11 e 27/11; `RF12` (*Could*) não foi iniciado. O passivo `RF23` entrou em 26/11. **Decisão:** encerrar o projeto com `RF09` e `RF12` registrados como pendências do backlog.

## 5. Como os dados foram coletados

1. A lista-base de cada Sprint é a coluna *Sprint* da Tabela 7 do Documento de Visão, que não mudou desde 28/10/2026.
2. A data de entrega é a do merge do Pull Request na `developer`, conforme o histórico de merges do repositório no GitHub.
3. Um requisito conta como concluído na Sprint quando o último Pull Request necessário foi mesclado até 23h59 do domingo de fechamento. Para requisitos com API e aplicativo, vale o último PR das duas partes (Plano de Métricas, seção 3.5). Merge direto na `developer`, sem Pull Request, não atende ao critério de revisão da DoD.
