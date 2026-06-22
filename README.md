# Hacker Hub

Painel web com interface estilo terminal para operações locais de administração e diagnóstico, com autenticação, persistência por usuário e toolkit adaptado ao sistema operacional (Windows/Linux).

## Visão geral

O projeto é construído em **Flask** e entrega uma interface com tema “hacker” (login, loading e dashboard).  
No dashboard, o usuário pode:

- gerenciar uma lista de sites;
- executar programas locais por caminho;
- rodar ferramentas de rede/sistema (ex.: ping, dns lookup, tracert/traceroute, netstat/ss);
- usar um terminal controlado com bloqueio de comandos perigosos;
- salvar conexões de banco e executar SQL (uma instrução por vez);
- monitorar consumo de memória, espaço de disco e tráfego de rede em tempo real;
- navegar no sistema de arquivos via explorador.

Dados de sessão e estado do usuário são persistidos em `hacker_hub.db` (SQLite).

## Stack principal

- **Backend:** Python + Flask + Flask-Session
- **Banco local:** SQLite
- **Frontend do painel:** HTML/Jinja + CSS/JS em `templates/` e `static/`
- **Frontend React (em evolução):** Vite + TypeScript em `src/`

## Como executar localmente

### 1. Preparar ambiente Python

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Iniciar aplicação

```bash
python app.py
```

A aplicação sobe em `http://localhost:5000`.

### 3. Acesso padrão

- **Usuário:** `admin`
- **Senha:** `admin`

## Scripts do frontend (Vite)

Quando precisar trabalhar na parte React/TypeScript:

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Estrutura resumida

- `app.py`: servidor Flask, rotas e regras de segurança
- `templates/`: páginas HTML (login, loading, dashboard)
- `static/`: estilos e scripts do painel
- `src/`: código React/TypeScript
- `scripts/`: scripts de build/validação

## Segurança e uso responsável

O projeto possui bloqueios básicos para comandos destrutivos, mas **não substitui hardening real de ambiente**.  
Use apenas em laboratório, ambiente controlado ou com autorização explícita.