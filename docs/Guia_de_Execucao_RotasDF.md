# Guia de execução do RotasDF — Expo Go

## 1. Objetivo

Este documento apresenta as instruções para instalar, configurar e executar o RotasDF em um dispositivo móvel Android ou iOS por meio do Expo Go, utilizando a API e o banco de dados localmente.

A execução não exige a geração de um APK, a publicação em uma loja de aplicativos ou a contratação de um serviço de hospedagem. O computador responsável pelo ambiente local deve permanecer ligado durante a utilização do aplicativo.

## 2. Pré-requisitos

| Ferramenta | Finalidade | Instalação |
| --- | --- | --- |
| Git | Clonar e atualizar o repositório | [git-scm.com](https://git-scm.com/downloads) |
| Node.js e npm | Executar a API e o frontend | [nodejs.org](https://nodejs.org/) |
| Docker Desktop (com Docker Compose) | Executar o PostgreSQL localmente | [docker.com](https://www.docker.com/products/docker-desktop/) |
| Python e pip | Importar os dados de transporte público, quando necessário | [python.org](https://www.python.org/downloads/) |
| Expo Go | Executar o aplicativo no celular | [expo.dev/go](https://expo.dev/go) |

Recomenda-se utilizar a versão do Node.js definida pelo projeto ou pelo pipeline de CI. Caso não exista uma versão definida, utilize uma versão LTS compatível com as dependências do Expo (por exemplo, Node.js 22, em versão atualizada). Utilize também uma versão estável do Python compatível com as dependências do importador.

Os comandos deste guia foram escritos para o PowerShell do Windows. Em Linux ou macOS, utilize `npm` e `npx` no lugar de `npm.cmd` e `npx.cmd`.

## 3. Clonagem do repositório

Abra um terminal e execute:

```powershell
git clone https://github.com/FGA0138-MDS-Ajax/2026.2-T02-Knuth.git
cd 2026.2-T02-Knuth
```

Utilize a branch main para executar a versão final:

```powershell
git switch developer
git pull origin developer
```

Caso o repositório já esteja clonado, não é necessário cloná-lo novamente. Verifique as alterações locais com `git status` antes de atualizar a branch.

Estrutura de referência:

```text
2026.2-T02-Knuth/
├── api/                 # Backend Node.js / Express
├── mobile/              # Frontend React Native / Expo
├── infrastructure/      # Docker Compose e init.sql
├── gtfs/                # Importador Python e arquivos de dados
│   ├── importador.py
│   └── data/
└── .env                 # Configuração local, não versionada
```

## 4. Configuração do banco de dados

### 4.1. Variáveis de ambiente

Na raiz do repositório, crie um arquivo `.env`:

```ini
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=adminpassword
DB_NAME=rotasdf
JWT_SECRET=
RECUPERACAO_SENHA_EXPOR_CODIGO=false
```

Os valores `admin` e `adminpassword` correspondem à configuração de desenvolvimento do Docker Compose apresentada para o projeto. Não devem ser reutilizados em produção.

Para gerar uma chave JWT local, execute:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Substitua o valor de `JWT_SECRET` pelo resultado. O backend e o importador também podem ler o arquivo `api/.env`; evite configurações conflitantes entre os dois arquivos. Para utilizar o PostgreSQL local, remova ou comente eventuais variáveis `DATABASE_URL` de bancos remotos nos arquivos de ambiente e verifique se não estão definidas no terminal.

> **Segurança:** mantenha o `.env` no `.gitignore`. Não compartilhe senhas ou chaves JWT. Se houver configuração de SMTP, utilize apenas credenciais próprias para desenvolvimento e não as coloque no frontend.

### 4.2. Inicialização do PostgreSQL

Abra o Docker Desktop e, em um terminal na raiz do repositório, execute:

```powershell
cd infrastructure
docker compose up -d
docker compose ps
```

O container `rotasdf_db`, configurado com PostgreSQL 15, deverá estar em execução.

O arquivo `init.sql` é executado automaticamente pelo PostgreSQL na primeira inicialização de um volume vazio. Se o volume já existir, o script não será executado novamente automaticamente. Não apague o volume para corrigir erros sem verificar a necessidade de backup.

### 4.3. Importação dos dados de transporte público

O `init.sql` cria a estrutura das tabelas, mas não popula as linhas, paradas, viagens e horários. Para verificar se os dados já existem:

```powershell
docker exec rotasdf_db psql -U admin -d rotasdf -c "SELECT COUNT(*) FROM linhas;"
docker exec rotasdf_db psql -U admin -d rotasdf -c "SELECT COUNT(*) FROM horarios_paradas;"
```

Se o banco ainda não estiver populado, volte à raiz do projeto e confirme que os arquivos `paradas.csv`, `viagens.csv`, `horarios.csv` e `percursos.csv` estão em `gtfs/data/`.

Instale as dependências do importador. As dependências identificadas no importador são:

```powershell
cd ..
python -m pip install pandas psycopg2-binary pyproj "shapely>=2" sqlalchemy
python -u gtfs/importador.py
```

A importação deve ser concluída antes de utilizar as funcionalidades de consulta de transporte. Confira a quantidade de registros e a mensagem de sucesso do importador.

> **Atenção:** o importador atual remove viagens e horários anteriores para reimportá-los. Não o execute desnecessariamente em um banco já preenchido; uma falha durante a importação pode deixar a base incompleta.

## 5. Execução do backend

Abra um segundo terminal na raiz do repositório:

```powershell
cd api
npm.cmd ci
node src/server.js
```

O comando `npm ci` pressupõe um `package-lock.json` válido. Caso não exista um lockfile, utilize `npm.cmd install`.

Mantenha esse terminal aberto. A API deverá iniciar na porta 3000, salvo configuração diferente do projeto.

Teste o endpoint de linhas no navegador do computador:

```text
http://localhost:3000/api/v1/linhas
```

O retorno esperado é uma resposta JSON com os dados de linhas cadastradas. Se houver erro HTTP 500, consulte o terminal da API e confira a conexão com o PostgreSQL antes de iniciar o frontend.

## 6. Configuração da comunicação com o celular

O celular e o computador devem estar conectados à mesma rede local, preferencialmente uma rede Wi-Fi privada.

## 7. Execução do aplicativo pelo Expo Go

### 7.1. Instalação das dependências do frontend

Abra um terceiro terminal na raiz do repositório:

```powershell
cd mobile
npm.cmd ci
```

Caso não exista um lockfile, utilize `npm.cmd install`.

Para diagnosticar incompatibilidades de dependências, se necessário:

```powershell
npx.cmd expo-doctor
```

### 7.2. Inicialização do Expo

Ainda na pasta `mobile`, execute:

```powershell
npx.cmd expo start --go
```

O Expo iniciará o servidor de desenvolvimento (Metro Bundler) e exibirá um QR Code no terminal.

### 7.3. Acesso pelo dispositivo móvel

1. Instale o Expo Go pela Google Play Store (Android) ou App Store (iOS).
2. Conecte o celular à mesma rede do computador.
3. No Android, abra o Expo Go e utilize a opção de leitura do QR Code. No iOS, utilize a câmera do dispositivo para abrir o QR Code no Expo Go.
4. Se necessário, faça login no Expo CLI com `npx.cmd expo login` e no Expo Go com a mesma conta (especialmente no iOS físico).
5. Aguarde o carregamento do RotasDF e conceda a permissão de localização quando solicitada, caso deseje utilizar a busca por GPS.

Mantenha o servidor Expo, a API e o PostgreSQL em execução durante o uso.

O Expo Go instalado deve ser compatível com o SDK do projeto. Consulte [expo.dev/go](https://expo.dev/go) e a versão do pacote `expo` em `mobile/package.json` caso seja informado um erro de incompatibilidade. A disponibilidade de versões antigas do Expo Go é limitada em iPhones físicos.

## 8. Encerramento da execução

Para encerrar o Expo e a API, pressione `Ctrl + C` nos respectivos terminais. Para parar o PostgreSQL, abra um terminal na pasta `infrastructure` e execute:

```powershell
docker compose stop
```

Esse comando preserva o volume de dados. Evite utilizar `docker compose down -v`, pois a opção `-v` pode excluir o banco persistido.

## 9. Limitações do ambiente local

A execução via Expo Go é destinada ao desenvolvimento, aos testes e à demonstração do projeto. O aplicativo depende da disponibilidade do computador hospedeiro, da API, do banco de dados e do servidor Expo. A execução em redes diferentes exige uma API acessível remotamente e uma forma adequada de disponibilizar o frontend.

Optou-se pela execução do aplicativo por meio do Expo Go devido às dificuldades encontradas durante a implantação da infraestrutura necessária para a distribuição de um APK independente. O principal impedimento foi o tamanho do banco de dados, superior a 1 GB, que ultrapassou os limites de armazenamento de algumas plataformas de hospedagem gratuita. Dessa forma, a execução local permite preservar a integridade dos dados e disponibilizar todas as funcionalidades do RotasDF, sem custos adicionais de hospedagem.