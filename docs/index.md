# RotasDF

**Universidade de Brasília (FCTE) – Métodos de Desenvolvimento de Software – 2026/2 – Turma 02 – Equipe Knuth**

O RotasDF é um aplicativo mobile que reúne as informações do transporte público do Distrito Federal. O passageiro consulta as linhas da região, com itinerários, horários e paradas, busca trajetos entre uma origem e um destino e acompanha os alertas de alteração nos serviços. Os dados de linhas, paradas e horários vêm dos arquivos oficiais do transporte público no formato GTFS.

O objetivo do produto é reduzir a dificuldade de obter e entender as informações necessárias para planejar deslocamentos no transporte público, com uma interface acessível para pessoas com diferentes níveis de familiaridade com tecnologia.

Esta documentação reúne a visão do produto e do projeto, a arquitetura, o guia de execução, os testes, as métricas e as atas de reunião.

## Documentos

| Documento | Conteúdo |
| :--- | :--- |
| [Visão do Produto e do Projeto](Documento_de_Visao_do_Produto.md) | Problema, proposta do produto, organização da equipe, processo de desenvolvimento, backlog com critérios de aceitação, métricas e estratégia de testes |
| [Documento de Arquitetura](Documento_de_Arquitetura.md) | Representação arquitetural, visões do sistema e tecnologias |
| [Guia de execução](Guia_de_Execucao_RotasDF.md) | Como configurar o banco, importar os dados de transporte, executar o backend e abrir o aplicativo pelo Expo Go |
| [Política de commits](Política_de_Commits.md) | Padrão de mensagens de commit, fluxo de branches e Pull Requests e padrões de código |
| [Plano de Testes](plano_de_testes_RotasDF.md) | Testes de unidade, integração e sistema, com a cobertura medida |
| [Defeitos da inspeção](Defeitos_KNUTH.md) | Defeitos apontados na inspeção do grupo Hopper e as evidências de correção |
| [Plano de Métricas](Plano_de_Metricas.md) | Métricas de negócio (CIP) e de projeto (TCH), medições e decisões |
| [Atas de reunião](atas-reuniao/ata-reuniao.md) | Registro das reuniões da equipe |

## Equipe

| Integrante | Função |
| :--- | :--- |
| Denilson Lima Santos | Desenvolvedor |
| Emanuele Victor Santos | Scrum Master, líder do grupo e desenvolvedora |
| Gabriel Felix Mota Soares | Dono do produto |
| Gabriel Sakai e Silva | Analista de qualidade e desenvolvedor |
| Gabriela Xavier Rodrigues | Desenvolvedora |
| Guilherme Maciel de Meneses | Desenvolvedor |

## Cronograma

| Sprint | Entrega | Início | Fim |
| :---: | :--- | :---: | :---: |
| S1 | Módulo base | 26/10/2026 | 01/11/2026 |
| S2 | Núcleo de trajetos | 02/11/2026 | 08/11/2026 |
| S3 | Alertas e gestão administrativa | 09/11/2026 | 15/11/2026 |
| S4 | Inspeção de software, qualidade e personalização | 16/11/2026 | 22/11/2026 |
| S5 | Recursos avançados, refinamento e entrega final | 23/11/2026 | 29/11/2026 |

Os entregáveis de cada Sprint estão na [Tabela 3 da Visão](Documento_de_Visao_do_Produto.md#23-planejamento-das-fases-eou-iterações-do-projeto). O que foi planejado e entregue em cada Sprint, com os Pull Requests, está no [Registro de escopo](metricas/registro-escopo.md) e no [Relatório da TCH](metricas/relatorio-tch.md).

## Repositório

O código e a documentação estão no repositório [FGA0138-MDS-Ajax/2026.2-T02-Knuth](https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth). A branch `main` guarda a versão de produção, a `developer` integra o desenvolvimento e a `docs` guarda esta documentação.
