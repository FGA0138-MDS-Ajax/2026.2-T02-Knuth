# Relatório de Medição — Cobertura da Informação ao Passageiro (CIP)

| | |
| :--- | :--- |
| **Projeto** | RotasDF (Turma T02 – Knuth, UnB/FCTE) |
| **Plano de referência** | [Plano de Métricas](../Plano_de_Metricas.md), seção 2 |
| **Fontes dos dados** | Arquivos oficiais em `gtfs/data` e importador `gtfs/importador.py` da branch `developer` (commit `ecd4a700`) |
| **Dados brutos** | [`cip.csv`](cip.csv) |
| **Responsável** | Gabriel Felix Mota Soares (Dono do Produto) |
| **Data da medição** | 29/11/2026 |

## 1. Resultado

98,7% das linhas cadastradas têm itinerário e quadro de horários no aplicativo, e 94,9% das paradas ativas aparecem em pelo menos uma linha. As duas medidas estão na faixa satisfatória (a partir de 80%).

| Questão | Medida | Resultado | Faixa |
| :--- | :--- | :--- | :--- |
| Q1 | Linhas com itinerário e horários | 915 de 927 (98,7%) | Satisfatório |
| Q2 | Paradas ativas atendidas por alguma linha | 5.104 de 5.376 (94,9%) | Satisfatório |
| Q3 | Linhas com horário em dia útil | 892 de 927 (96,2%) | Informativa |
| Q3 | Linhas com horário no sábado | 533 de 927 (57,5%) | Informativa |
| Q3 | Linhas com horário no domingo e feriado | 394 de 927 (42,5%) | Informativa |

![CIP em 29/11/2026](graficos/cip.svg)

A Q3 não tem faixa: a queda no sábado e no domingo acompanha a operação reduzida de muitas linhas nesses dias e não indica, por si só, falta de dados.

## 2. Linhas sem horário (Q1)

As 12 linhas sem horário têm duas causas diferentes, que levam a ações diferentes.

**Horários vencidos no arquivo oficial (7 linhas).** O arquivo `horarios.csv` traz horários para estas linhas, mas todos com vigência encerrada em 02/11/2026, e o importador descarta horários vencidos.

| Linha | Itinerário |
| :--- | :--- |
| 115.2 | Rodoviária do Plano Piloto (Esplanada) / L2 – W3 Norte |
| 116.4 | Rodoviária do Plano Piloto / Eixo Monumental / Setor Noroeste |
| 140.1 | Rod. Plano Piloto / Vila Planalto / St. Embaixadas / L2 – W3 Norte |
| 143.2 | Circular – Rodoviária Plano Piloto / Hospital da Criança / Setor Militar Urbano |
| 392.2 | Samambaia Norte (2ª Avenida) / EPNB / L2 Sul – Norte / Esplanada / UnB / Terminal Asa Norte |
| 501.4 | Sobradinho I e II (Setor Oeste) / Eixo N-S / Term. Asa Sul |
| 601.1 | Term. Planaltina / Buritis II – III – IV / Jardim Roriz |

**Horários só no arquivo de viagens (5 linhas).** Estas linhas não aparecem no `horarios.csv`, mas têm viagens com horário no `viagens.csv`. O importador monta as viagens apenas a partir do `horarios.csv`.

| Linha | Itinerário | Viagens no `viagens.csv` |
| :--- | :--- | :---: |
| 0.802 | Terminal do Recanto das Emas / Av. Vargem da Benção | 4 |
| 0.841 | Samambaia Sul (1ª Avenida) / SIA / Cruzeiro / SAAN (EPTG) | 10 |
| 183.1 | Terminal de São Sebastião / Residencial do Bosque | 300 |
| 250.3 | Santa Maria (QD 100/200) / Rod. Plano Piloto (Corujão) | 3 |
| 764.2 | Itapoã / Paranoá / Rodoviária do Plano Piloto (via Ponte JK) | 199 |

## 3. Paradas sem linha (Q2)

272 das 5.376 paradas ativas não aparecem em nenhum itinerário. Quem procura uma dessas paradas não encontra nenhuma linha. O importador associa as paradas às linhas pelo cruzamento da localização da parada com o traçado de cada linha; paradas a mais de 50 metros do traçado ficam sem linha.

## 4. Decisão

As duas medidas estão na faixa satisfatória. **Decisão: manter**, com três ações para a próxima versão:

1. **Linhas com horário vencido:** conferir na fonte oficial se a programação foi atualizada e, se a linha ainda opera, cadastrar os horários pelo `RF23` até a próxima importação.
2. **Linhas com horário só no `viagens.csv`:** ajustar o importador (`RF20`) para usar esse arquivo quando a linha não tiver horários no `horarios.csv`.
3. **Paradas sem linha:** revisar a distância de 50 metros usada no cruzamento entre paradas e traçados e medir de novo.

## 5. Como os dados foram coletados

A medição de 29/11/2026 executou o importador da `developer` sobre os arquivos de `gtfs/data`, com a vigência dos horários avaliada em 29/11/2026, e contou os registros que ele grava nas tabelas `linhas`, `paradas`, `viagens` e `horarios_paradas`, os mesmos que a API consulta. O resultado está registrado em [`cip.csv`](cip.csv).
