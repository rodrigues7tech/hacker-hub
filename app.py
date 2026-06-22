"""
╔══════════════════════════════════════════════════════════════╗
║                 HACKER HUB v1.0.1 — ADMIN                  ║
║   Persistência por usuário + toolkit automático por SO      ║
╚══════════════════════════════════════════════════════════════╝
"""

import json
import os
import platform
import re
import shutil
import socket
import sqlite3
import subprocess
import ctypes
from datetime import datetime
from urllib.parse import quote_plus

from flask import Flask, jsonify, redirect, render_template, request, session, url_for
from flask_session import Session

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SESSION_DIR = os.path.join(BASE_DIR, ".flask_session")
REQUIRED_TEMPLATES = ("login.html", "loading.html", "dashboard.html")


def resolver_pasta_templates():
    candidatos = []
    for root in (BASE_DIR, os.getcwd(), os.path.dirname(BASE_DIR), os.path.dirname(os.getcwd())):
        if root and root not in candidatos:
            candidatos.append(root)

    for root in candidatos:
        pasta = os.path.join(root, "templates")
        if all(os.path.isfile(os.path.join(pasta, nome)) for nome in REQUIRED_TEMPLATES):
            return pasta
    return os.path.join(BASE_DIR, "templates")


def resolver_pasta_static():
    candidatos = []
    for root in (BASE_DIR, os.getcwd(), os.path.dirname(BASE_DIR), os.path.dirname(os.getcwd())):
        if root and root not in candidatos:
            candidatos.append(root)

    for root in candidatos:
        pasta = os.path.join(root, "static")
        if os.path.isdir(pasta):
            return pasta
    return os.path.join(BASE_DIR, "static")


TEMPLATES_DIR = resolver_pasta_templates()
STATIC_DIR = resolver_pasta_static()

app = Flask(__name__, template_folder=TEMPLATES_DIR, static_folder=STATIC_DIR)
app.secret_key = "h4ck3r-hub-c51-s3cr3t-k3y-2026"

app.config["SESSION_TYPE"] = "filesystem"
app.config["SESSION_FILE_DIR"] = SESSION_DIR
app.config["SESSION_PERMANENT"] = True
app.config["PERMANENT_SESSION_LIFETIME"] = 60 * 60 * 24 * 30
app.config["SESSION_USE_SIGNER"] = True
app.config["SESSION_FILE_THRESHOLD"] = 100
os.makedirs(SESSION_DIR, exist_ok=True)
Session(app)

USERS = {"admin": "admin"}
DB_PATH = os.path.join(BASE_DIR, "hacker_hub.db")

BLOQUEADOS = [
    "format", "del ", "shutdown", "rmdir", "net user", "diskpart", "taskkill",
    "reg ", "cipher", "takeown", "icacls", "rm -rf", "mkfs", "dd ", ":(){", "halt",
]
HOST_REGEX = re.compile(r"^[a-zA-Z0-9.\-]+$")
SITES_ETICOS_PADRAO = [
    "https://owasp.org/",
    "https://www.kali.org/tools/",
    "https://nmap.org/",
    "https://www.wireshark.org/",
    "https://portswigger.net/web-security",
    "https://www.hackthebox.com/",
    "https://tryhackme.com/",
    "https://ctftime.org/",
    "https://attack.mitre.org/",
    "https://nvd.nist.gov/",
]

TOOLS_BY_OS = {
    "windows": [
        {"key": "ping", "label": "PING", "command": "ping", "requires_target": True},
        {"key": "dns", "label": "DNS LOOKUP", "command": "nslookup", "requires_target": True},
        {"key": "scan", "label": "SCAN PORTAS", "requires_target": True, "custom": "scan"},
        {"key": "tracert", "label": "TRACERT", "command": "tracert", "requires_target": True},
        {"key": "netstat", "label": "NETSTAT", "command": "netstat", "args": ["-ano"]},
        {"key": "arp", "label": "ARP", "command": "arp", "args": ["-a"]},
        {"key": "route", "label": "ROUTE TABLE", "command": "route", "args": ["print"]},
        {"key": "hostname", "label": "HOSTNAME", "command": "hostname"},
        {"key": "whoami", "label": "WHOAMI", "command": "whoami"},
        {"key": "ipconfig", "label": "IPCONFIG", "command": "ipconfig", "args": ["/all"]},
        {"key": "systeminfo", "label": "SYSTEMINFO", "command": "systeminfo"},
        {"key": "tasklist", "label": "TASKLIST", "command": "tasklist"},
        {"key": "nbtstat", "label": "NBTSTAT", "command": "nbtstat", "args": ["-n"]},
    ],
    "linux": [
        {"key": "ping", "label": "PING", "command": "ping", "requires_target": True},
        {"key": "dns", "label": "DNS LOOKUP", "command": "nslookup", "requires_target": True},
        {"key": "scan", "label": "SCAN PORTAS", "requires_target": True, "custom": "scan"},
        {"key": "traceroute", "label": "TRACEROUTE", "command": "traceroute", "requires_target": True},
        {"key": "netstat", "label": "SS/NETSTAT", "command": "ss", "args": ["-tuln"]},
        {"key": "arp", "label": "ARP/NEIGH", "command": "ip", "args": ["neigh"]},
        {"key": "route", "label": "ROUTE TABLE", "command": "ip", "args": ["route"]},
        {"key": "hostname", "label": "HOSTNAME", "command": "hostname"},
        {"key": "whoami", "label": "WHOAMI", "command": "whoami"},
        {"key": "ipaddr", "label": "IP ADDR", "command": "ip", "args": ["addr"]},
        {"key": "uname", "label": "UNAME", "command": "uname", "args": ["-a"]},
        {"key": "ps", "label": "PS AUX", "command": "ps", "args": ["aux"]},
        {"key": "uptime", "label": "UPTIME", "command": "uptime"},
    ],
}


def agora():
    return datetime.now().strftime("%d/%m/%Y %H:%M:%S")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_state (
                username TEXT PRIMARY KEY,
                sites_json TEXT NOT NULL DEFAULT '[]',
                logs_json TEXT NOT NULL DEFAULT '[]',
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_db_connections (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                name TEXT NOT NULL,
                db_type TEXT NOT NULL,
                host TEXT,
                port INTEGER,
                database_name TEXT,
                db_username TEXT,
                db_password TEXT,
                file_path TEXT,
                custom_url TEXT,
                extra_params TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )


def combinar_sites_eticos(sites):
    combinados = list(sites)
    for url in SITES_ETICOS_PADRAO:
        if url not in combinados:
            combinados.append(url)
    return combinados


def carregar_estado_usuario(username):
    with get_db() as conn:
        row = conn.execute(
            "SELECT sites_json, logs_json FROM user_state WHERE username = ?",
            (username,),
        ).fetchone()
        if row is None:
            conn.execute(
                """
                INSERT INTO user_state (username, sites_json, logs_json, updated_at)
                VALUES (?, '[]', '[]', ?)
                """,
                (username, agora()),
            )
            return [], []
        return json.loads(row["sites_json"]), json.loads(row["logs_json"])


def carregar_conexoes_usuario(username):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT id, name, db_type, host, port, database_name, db_username, file_path, custom_url, extra_params
            FROM user_db_connections
            WHERE username = ?
            ORDER BY name ASC, id DESC
            """,
            (username,),
        ).fetchall()
        return [dict(row) for row in rows]


def obter_conexao_usuario_por_id(username, connection_id):
    with get_db() as conn:
        row = conn.execute(
            """
            SELECT *
            FROM user_db_connections
            WHERE username = ? AND id = ?
            """,
            (username, connection_id),
        ).fetchone()
        return dict(row) if row else None


def salvar_conexao_usuario(username, payload):
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO user_db_connections (
                username, name, db_type, host, port, database_name, db_username, db_password,
                file_path, custom_url, extra_params, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                username,
                payload.get("name", ""),
                payload.get("db_type", ""),
                payload.get("host", ""),
                payload.get("port"),
                payload.get("database_name", ""),
                payload.get("db_username", ""),
                payload.get("db_password", ""),
                payload.get("file_path", ""),
                payload.get("custom_url", ""),
                payload.get("extra_params", ""),
                agora(),
                agora(),
            ),
        )


def remover_conexao_usuario(username, connection_id):
    with get_db() as conn:
        result = conn.execute(
            "DELETE FROM user_db_connections WHERE username = ? AND id = ?",
            (username, connection_id),
        )
        return result.rowcount > 0


def salvar_estado_usuario(username, sites, logs):
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO user_state (username, sites_json, logs_json, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(username) DO UPDATE SET
                sites_json = excluded.sites_json,
                logs_json = excluded.logs_json,
                updated_at = excluded.updated_at
            """,
            (username, json.dumps(sites), json.dumps(logs), agora()),
        )


def registrar_log(username, mensagem):
    logs = session.get("logs", [])
    logs.append(f"[{agora()}] {mensagem}")
    session["logs"] = logs
    salvar_estado_usuario(username, session.get("sites", []), logs)
    return logs


def aplicar_sites_eticos_padrao(username, sites, logs):
    sites_atualizados = combinar_sites_eticos(sites)
    if sites_atualizados == sites:
        return sites, logs
    logs_atualizados = list(logs)
    logs_atualizados.append(f"[{agora()}] SITES PADRÃO DE HACKER ÉTICO GARANTIDOS ({len(SITES_ETICOS_PADRAO)})")
    salvar_estado_usuario(username, sites_atualizados, logs_atualizados)
    return sites_atualizados, logs_atualizados


def aplicar_sites_eticos_para_todos_usuarios():
    with get_db() as conn:
        rows = conn.execute("SELECT username, sites_json, logs_json FROM user_state").fetchall()
        for row in rows:
            sites = json.loads(row["sites_json"])
            logs = json.loads(row["logs_json"])
            novos_sites = combinar_sites_eticos(sites)
            if novos_sites == sites:
                continue
            logs.append(f"[{agora()}] SITES PADRÃO DE HACKER ÉTICO GARANTIDOS ({len(SITES_ETICOS_PADRAO)})")
            conn.execute(
                """
                UPDATE user_state
                SET sites_json = ?, logs_json = ?, updated_at = ?
                WHERE username = ?
                """,
                (json.dumps(novos_sites), json.dumps(logs), agora(), row["username"]),
            )


def usuario_atual():
    return session.get("user")


def detectar_sistema():
    return "windows" if os.name == "nt" else "linux"


def obter_memoria_sistema():
    if os.name == "nt":
        class MEMORYSTATUSEX(ctypes.Structure):
            _fields_ = [
                ("dwLength", ctypes.c_ulong),
                ("dwMemoryLoad", ctypes.c_ulong),
                ("ullTotalPhys", ctypes.c_ulonglong),
                ("ullAvailPhys", ctypes.c_ulonglong),
                ("ullTotalPageFile", ctypes.c_ulonglong),
                ("ullAvailPageFile", ctypes.c_ulonglong),
                ("ullTotalVirtual", ctypes.c_ulonglong),
                ("ullAvailVirtual", ctypes.c_ulonglong),
                ("sullAvailExtendedVirtual", ctypes.c_ulonglong),
            ]

        mem = MEMORYSTATUSEX()
        mem.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
        if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(mem)):
            total = int(mem.ullTotalPhys)
            disponivel = int(mem.ullAvailPhys)
            usado = max(total - disponivel, 0)
            percentual = (usado / total * 100) if total else 0.0
            return {
                "total_bytes": total,
                "used_bytes": usado,
                "available_bytes": disponivel,
                "percent": round(percentual, 2),
            }

    if os.path.exists("/proc/meminfo"):
        info = {}
        with open("/proc/meminfo", "r", encoding="utf-8") as file:
            for linha in file:
                if ":" not in linha:
                    continue
                chave, valor = linha.split(":", 1)
                numero = valor.strip().split()[0]
                if numero.isdigit():
                    info[chave] = int(numero) * 1024
        total = info.get("MemTotal", 0)
        disponivel = info.get("MemAvailable", info.get("MemFree", 0))
        usado = max(total - disponivel, 0)
        percentual = (usado / total * 100) if total else 0.0
        return {
            "total_bytes": total,
            "used_bytes": usado,
            "available_bytes": disponivel,
            "percent": round(percentual, 2),
        }

    return {"total_bytes": 0, "used_bytes": 0, "available_bytes": 0, "percent": 0.0}


def obter_disco_sistema():
    raiz = os.path.splitdrive(BASE_DIR)[0] + "\\" if os.name == "nt" else "/"
    total, usado, livre = shutil.disk_usage(raiz)
    percentual = (usado / total * 100) if total else 0.0
    return {
        "mount_point": raiz,
        "total_bytes": int(total),
        "used_bytes": int(usado),
        "free_bytes": int(livre),
        "percent": round(percentual, 2),
    }


def obter_rede_sistema():
    if os.path.exists("/proc/net/dev"):
        rx_total = 0
        tx_total = 0
        with open("/proc/net/dev", "r", encoding="utf-8") as file:
            for linha in file.readlines()[2:]:
                if ":" not in linha:
                    continue
                iface, dados = linha.split(":", 1)
                iface = iface.strip()
                if iface == "lo":
                    continue
                campos = dados.split()
                if len(campos) < 9:
                    continue
                rx_total += int(campos[0])
                tx_total += int(campos[8])
        return {"rx_bytes": rx_total, "tx_bytes": tx_total}

    if os.name == "nt":
        ok, saida = executar_comando(["netstat", "-e"], timeout=10)
        if ok and saida:
            match = re.search(r"^\s*Bytes\s+(\d+)\s+(\d+)", saida, flags=re.MULTILINE)
            if match:
                return {"rx_bytes": int(match.group(1)), "tx_bytes": int(match.group(2))}

    return {"rx_bytes": 0, "tx_bytes": 0}


def coletar_metricas_sistema():
    return {
        "memory": obter_memoria_sistema(),
        "disk": obter_disco_sistema(),
        "network": obter_rede_sistema(),
        "timestamp": datetime.now().timestamp(),
    }


def validar_host(host):
    return bool(host) and bool(HOST_REGEX.fullmatch(host))


def comando_bloqueado(comando):
    comando_lower = comando.lower()
    return next((item for item in BLOQUEADOS if item in comando_lower), None)


def executar_comando(comando, timeout=25):
    try:
        proc = subprocess.run(comando, capture_output=True, text=True, timeout=timeout, check=False)
        saida = proc.stdout.strip()
        erro = proc.stderr.strip()
        if erro:
            saida = f"{saida}\n{erro}".strip()
        if not saida:
            saida = "(sem saída)"
        return proc.returncode == 0, saida[:8000]
    except subprocess.TimeoutExpired:
        return False, f"Comando excedeu o tempo limite ({timeout}s)."
    except FileNotFoundError:
        return False, "Ferramenta não encontrada no sistema."
    except Exception as exc:
        return False, str(exc)


def scan_portas(host):
    portas = [21, 22, 23, 25, 53, 80, 110, 123, 135, 139, 143, 443, 445, 3389]
    abertas = []
    for porta in portas:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(0.35)
            if sock.connect_ex((host, porta)) == 0:
                abertas.append(porta)
    if abertas:
        return True, f"Portas abertas em {host}: {', '.join(map(str, abertas))}"
    return True, f"Nenhuma porta comum aberta encontrada em {host}."


def ferramentas_disponiveis(os_type):
    disponiveis = []
    for tool in TOOLS_BY_OS.get(os_type, []):
        if tool.get("custom") == "scan":
            disponiveis.append(tool)
            continue
        command_name = tool.get("command")
        if command_name and shutil.which(command_name):
            disponiveis.append(tool)
    return disponiveis


def mapa_ferramentas_por_chave(os_type):
    tools = ferramentas_disponiveis(os_type)
    return {item["key"]: item for item in tools}


def executar_ferramenta(tool, alvo):
    key = tool["key"]
    os_type = session.get("os_type", detectar_sistema())

    if tool.get("requires_target") and not validar_host(alvo):
        return False, "Informe um host/IP válido."

    if tool.get("custom") == "scan":
        return scan_portas(alvo)

    if key == "ping":
        cmd = ["ping", "-n", "4", alvo] if os_type == "windows" else ["ping", "-c", "4", alvo]
        return executar_comando(cmd)

    if key in ("dns",):
        return executar_comando([tool["command"], alvo])

    if tool.get("requires_target"):
        cmd = [tool["command"]] + tool.get("args", []) + [alvo]
        return executar_comando(cmd)

    cmd = [tool["command"]] + tool.get("args", [])
    timeout = 35 if key in ("systeminfo", "tasklist", "ps") else 25
    return executar_comando(cmd, timeout=timeout)


def montar_url_conexao(config):
    db_type = (config.get("db_type") or "").strip().lower()
    extra = (config.get("extra_params") or "").strip()

    if db_type == "custom":
        custom_url = (config.get("custom_url") or "").strip()
        if not custom_url:
            raise ValueError("Informe a URL de conexão customizada.")
        return custom_url

    if db_type == "sqlite":
        file_path = (config.get("file_path") or "").strip()
        if not file_path:
            raise ValueError("Informe o arquivo SQLite.")
        abs_path = file_path if os.path.isabs(file_path) else os.path.join(os.path.dirname(os.path.abspath(__file__)), file_path)
        return f"sqlite:///{abs_path}"

    host = (config.get("host") or "").strip()
    database_name = (config.get("database_name") or "").strip()
    db_username = (config.get("db_username") or "").strip()
    db_password = config.get("db_password") or ""
    if not host or not database_name:
        raise ValueError("Host e nome do banco são obrigatórios.")

    user_part = quote_plus(db_username) if db_username else ""
    if db_password:
        user_part = f"{user_part}:{quote_plus(db_password)}" if user_part else f":{quote_plus(db_password)}"
    if user_part:
        auth = f"{user_part}@"
    else:
        auth = ""

    if db_type == "postgresql":
        port = config.get("port") or 5432
        url = f"postgresql+psycopg://{auth}{host}:{port}/{database_name}"
    elif db_type == "mysql":
        port = config.get("port") or 3306
        url = f"mysql+pymysql://{auth}{host}:{port}/{database_name}"
    elif db_type == "sqlserver":
        port = config.get("port") or 1433
        driver = "ODBC+Driver+17+for+SQL+Server"
        url = f"mssql+pyodbc://{auth}{host}:{port}/{database_name}?driver={driver}"
    else:
        raise ValueError("Tipo de banco não suportado.")

    if extra:
        separador = "&" if "?" in url else "?"
        url = f"{url}{separador}{extra}"
    return url


def validar_sql_unica_instrucao(sql_text):
    partes = [p.strip() for p in sql_text.strip().split(";") if p.strip()]
    if len(partes) != 1:
        raise ValueError("Envie apenas uma instrução SQL por execução.")
    return partes[0]


def executar_sql_na_conexao(config, sql_text):
    try:
        from sqlalchemy import create_engine, text
    except Exception:
        raise RuntimeError("SQLAlchemy não está instalado. Instale as dependências do requirements.txt.")

    sql_limpo = validar_sql_unica_instrucao(sql_text)
    primeiro_token = sql_limpo.split(None, 1)[0].lower() if sql_limpo else ""
    consulta_leitura = primeiro_token in {"select", "with", "show", "describe", "desc", "pragma", "explain"}

    engine = create_engine(montar_url_conexao(config), future=True, pool_pre_ping=True)
    if consulta_leitura:
        with engine.connect() as conn:
            result = conn.execute(text(sql_limpo))
            mappings = result.mappings().all()
            rows = [dict(row) for row in mappings]
            columns = list(result.keys())
            return {"mode": "resultset", "columns": columns, "rows": rows, "rowcount": len(rows)}

    with engine.begin() as conn:
        result = conn.execute(text(sql_limpo))
        return {"mode": "command", "rowcount": max(result.rowcount or 0, 0)}


def listar_drives_windows():
    if os.name != "nt":
        return []
    drives = []
    for letra in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        raiz = f"{letra}:\\"
        if os.path.exists(raiz):
            drives.append(raiz)
    return drives


def listar_diretorio(path_alvo):
    path_base = path_alvo.strip() if path_alvo else ""
    if not path_base:
        path_base = os.path.expanduser("~")
    path_norm = os.path.abspath(os.path.normpath(path_base))

    if not os.path.exists(path_norm):
        raise FileNotFoundError("Caminho não encontrado.")
    if not os.path.isdir(path_norm):
        raise NotADirectoryError("O caminho informado não é uma pasta.")

    itens = []
    with os.scandir(path_norm) as entradas:
        for entrada in entradas:
            try:
                is_dir = entrada.is_dir(follow_symlinks=False)
                stat = entrada.stat(follow_symlinks=False)
                itens.append(
                    {
                        "name": entrada.name,
                        "path": entrada.path,
                        "is_dir": is_dir,
                        "size": 0 if is_dir else stat.st_size,
                        "modified_at": datetime.fromtimestamp(stat.st_mtime).strftime("%d/%m/%Y %H:%M:%S"),
                    }
                )
            except OSError:
                continue

    itens.sort(key=lambda item: (not item["is_dir"], item["name"].lower()))
    parent_path = os.path.dirname(path_norm)
    if parent_path == path_norm:
        parent_path = ""

    return {
        "current_path": path_norm,
        "parent_path": parent_path,
        "entries": itens,
        "drives": listar_drives_windows(),
    }


init_db()
aplicar_sites_eticos_para_todos_usuarios()


@app.route("/", methods=["GET"])
def index():
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    erro = None
    if request.method == "POST":
        usuario = request.form.get("usuario", "").strip()
        senha = request.form.get("senha", "").strip()
        if usuario in USERS and USERS[usuario] == senha:
            session["user"] = usuario
            session["os_type"] = detectar_sistema()
            session["os_name"] = platform.system()
            session.permanent = True
            sites, logs = carregar_estado_usuario(usuario)
            sites, logs = aplicar_sites_eticos_padrao(usuario, sites, logs)
            session["sites"] = sites
            session["logs"] = logs
            return redirect(url_for("loading"))
        erro = "ACESSO NEGADO"
    return render_template("login.html", erro=erro)


@app.route("/loading")
def loading():
    if "user" not in session:
        return redirect(url_for("login"))
    return render_template("loading.html")


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.route("/dashboard")
def dashboard():
    if "user" not in session:
        return redirect(url_for("login"))
    username = usuario_atual()
    os_type = session.get("os_type", detectar_sistema())
    tools = ferramentas_disponiveis(os_type)
    return render_template(
        "dashboard.html",
        sites=session.get("sites", []),
        logs=session.get("logs", []),
        os_type=os_type,
        os_name=session.get("os_name", platform.system()),
        tools=tools,
        db_connections=carregar_conexoes_usuario(username),
    )


@app.route("/add_site", methods=["POST"])
def add_site():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    url = request.form.get("url", "").strip()
    if not url.startswith("http://") and not url.startswith("https://"):
        return jsonify({"ok": False, "erro": 'URL deve começar com "http://" ou "https://"'})
    sites = session.get("sites", [])
    sites.append(url)
    session["sites"] = sites
    logs = registrar_log(username, f"SITE ADICIONADO: {url}")
    return jsonify({"ok": True, "sites": sites, "logs": logs})


@app.route("/remove_site", methods=["POST"])
def remove_site():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    indice = request.form.get("indice", type=int)
    sites = session.get("sites", [])
    if indice is None or indice < 0 or indice >= len(sites):
        return jsonify({"ok": False, "erro": "Índice inválido"})
    url_removida = sites.pop(indice)
    session["sites"] = sites
    logs = registrar_log(username, f"SITE REMOVIDO: {url_removida}")
    return jsonify({"ok": True, "sites": sites, "logs": logs})


@app.route("/execute_program", methods=["POST"])
def execute_program():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    caminho = request.form.get("caminho", "").strip()
    if not caminho:
        return jsonify({"ok": False, "erro": "Informe o caminho do executável"})
    bloqueado = comando_bloqueado(caminho)
    if bloqueado:
        logs = registrar_log(username, f"BLOQUEADO: {caminho} (contém '{bloqueado}')")
        return jsonify({"ok": False, "erro": f"Comando bloqueado: {bloqueado}", "logs": logs})
    if not os.path.exists(caminho):
        logs = registrar_log(username, f"ERRO: Arquivo não encontrado — {caminho}")
        return jsonify({"ok": False, "erro": "Arquivo não encontrado", "logs": logs})
    try:
        subprocess.Popen(caminho, shell=False)
        logs = registrar_log(username, f"EXECUTANDO PROGRAMA: {caminho}")
        return jsonify({"ok": True, "mensagem": f"Executando: {caminho}", "logs": logs})
    except Exception as exc:
        logs = registrar_log(username, f"ERRO ao executar: {caminho} — {exc}")
        return jsonify({"ok": False, "erro": f"Erro ao executar: {exc}", "logs": logs})


@app.route("/run_tool", methods=["POST"])
def run_tool():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    os_type = session.get("os_type", detectar_sistema())
    ferramenta = request.form.get("ferramenta", "").strip().lower()
    alvo = request.form.get("alvo", "").strip()
    tool_map = mapa_ferramentas_por_chave(os_type)
    tool = tool_map.get(ferramenta)
    if not tool:
        return jsonify({"ok": False, "erro": "Ferramenta indisponível neste sistema."})
    ok, saida = executar_ferramenta(tool, alvo)
    alvo_info = f" em {alvo}" if alvo else ""
    logs = registrar_log(username, f"FERRAMENTA {tool['label']}{alvo_info}")
    logs = registrar_log(username, f"RESULTADO: {saida[:300]}")
    return jsonify({"ok": ok, "saida": saida, "logs": logs})


@app.route("/run_terminal", methods=["POST"])
def run_terminal():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    comando = request.form.get("comando", "").strip()
    if not comando:
        return jsonify({"ok": False, "erro": "Informe um comando para executar."})
    bloqueado = comando_bloqueado(comando)
    if bloqueado:
        logs = registrar_log(username, f"TERMINAL BLOQUEADO: {comando} (contém '{bloqueado}')")
        return jsonify({"ok": False, "erro": f"Comando bloqueado por segurança: {bloqueado}", "logs": logs})

    os_type = session.get("os_type", detectar_sistema())
    if os_type == "windows":
        cmd = ["cmd", "/c", comando]
    else:
        shell_bin = "bash" if shutil.which("bash") else "sh"
        cmd = [shell_bin, "-lc", comando]

    ok, saida = executar_comando(cmd)
    logs = registrar_log(username, f"TERMINAL ({os_type}): {comando}")
    logs = registrar_log(username, f"SAÍDA: {saida[:300]}")
    return jsonify({"ok": ok, "saida": saida, "logs": logs})


@app.route("/clear_log", methods=["POST"])
def clear_log():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    session["logs"] = []
    salvar_estado_usuario(username, session.get("sites", []), [])
    return jsonify({"ok": True, "logs": []})


@app.route("/db_connections", methods=["GET", "POST"])
def db_connections():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    if request.method == "GET":
        return jsonify({"ok": True, "connections": carregar_conexoes_usuario(username)})

    payload = request.get_json(silent=True) or {}
    nome = (payload.get("name") or "").strip()
    db_type = (payload.get("db_type") or "").strip().lower()
    if not nome:
        return jsonify({"ok": False, "erro": "Informe um nome para a conexão."})
    if db_type not in {"sqlite", "postgresql", "mysql", "sqlserver", "custom"}:
        return jsonify({"ok": False, "erro": "Tipo de banco inválido."})

    nova_conexao = {
        "name": nome,
        "db_type": db_type,
        "host": (payload.get("host") or "").strip(),
        "port": int(payload["port"]) if str(payload.get("port", "")).strip().isdigit() else None,
        "database_name": (payload.get("database_name") or "").strip(),
        "db_username": (payload.get("db_username") or "").strip(),
        "db_password": payload.get("db_password") or "",
        "file_path": (payload.get("file_path") or "").strip(),
        "custom_url": (payload.get("custom_url") or "").strip(),
        "extra_params": (payload.get("extra_params") or "").strip(),
    }

    try:
        montar_url_conexao(nova_conexao)
    except Exception as exc:
        return jsonify({"ok": False, "erro": str(exc)})

    salvar_conexao_usuario(username, nova_conexao)
    logs = registrar_log(username, f"CONEXÃO DB SALVA: {nome} ({db_type})")
    return jsonify({"ok": True, "connections": carregar_conexoes_usuario(username), "logs": logs})


@app.route("/db_connections/delete", methods=["POST"])
def db_connections_delete():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    payload = request.get_json(silent=True) or {}
    connection_id = payload.get("connection_id")
    if connection_id is None:
        return jsonify({"ok": False, "erro": "Informe a conexão para remover."})
    try:
        connection_id = int(connection_id)
    except Exception:
        return jsonify({"ok": False, "erro": "ID de conexão inválido."})

    if not remover_conexao_usuario(username, connection_id):
        return jsonify({"ok": False, "erro": "Conexão não encontrada."})
    logs = registrar_log(username, f"CONEXÃO DB REMOVIDA: ID {connection_id}")
    return jsonify({"ok": True, "connections": carregar_conexoes_usuario(username), "logs": logs})


@app.route("/db_query", methods=["POST"])
def db_query():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    payload = request.get_json(silent=True) or {}
    connection_id = payload.get("connection_id")
    sql_text = (payload.get("sql") or "").strip()
    if connection_id is None:
        return jsonify({"ok": False, "erro": "Selecione uma conexão."})
    if not sql_text:
        return jsonify({"ok": False, "erro": "Informe uma query SQL."})

    try:
        connection_id = int(connection_id)
    except Exception:
        return jsonify({"ok": False, "erro": "ID de conexão inválido."})

    config = obter_conexao_usuario_por_id(username, connection_id)
    if not config:
        return jsonify({"ok": False, "erro": "Conexão não encontrada."})

    try:
        result = executar_sql_na_conexao(config, sql_text)
    except Exception as exc:
        logs = registrar_log(username, f"DB ERRO ({config['name']}): {exc}")
        return jsonify({"ok": False, "erro": str(exc), "logs": logs})

    resumo = f"{result['rowcount']} linhas" if result["mode"] == "resultset" else f"{result['rowcount']} linhas afetadas"
    logs = registrar_log(username, f"DB QUERY ({config['name']}): {resumo}")
    return jsonify({"ok": True, "result": result, "logs": logs})


@app.route("/file_explorer/list", methods=["POST"])
def file_explorer_list():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    payload = request.get_json(silent=True) or {}
    path_alvo = (payload.get("path") or "").strip()

    try:
        resultado = listar_diretorio(path_alvo)
        return jsonify({"ok": True, **resultado})
    except Exception as exc:
        return jsonify({"ok": False, "erro": str(exc)})


@app.route("/system_metrics", methods=["GET"])
def system_metrics():
    username = usuario_atual()
    if not username:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401
    return jsonify({"ok": True, **coletar_metricas_sistema()})


if __name__ == "__main__":
    print("""
    ╔══════════════════════════════════════════════════════╗
    ║          HACKER HUB v1.0.1 — INICIANDO...           ║
    ║        http://localhost:5000                         ║
    ║        Usuário: admin | Senha: admin                 ║
    ╚══════════════════════════════════════════════════════╝
    """)
    app.run(host="0.0.0.0", port=5000, debug=True)
