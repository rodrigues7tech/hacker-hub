/*
╔══════════════════════════════════════════════════════════════╗
║     HACKER HUB v1.0.1 — SCRIPTS                             ║
║     Efeito digitação, scanner, abas, requisições AJAX       ║
╚══════════════════════════════════════════════════════════════╝
*/

// ═══════════════════════════════════════════════════════════════════════════
// CANVAS MATRIX — Chuva de caracteres ao fundo
// ═══════════════════════════════════════════════════════════════════════════

function iniciarMatrixBg() {
    const canvas = document.getElementById("matrix-bg");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // Ajusta tamanho do canvas ao viewport
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Caracteres usados na chuva (katakana + números + símbolos)
    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789<>/\\|{}[]!@#$%&*";
    const fontSize = 14;
    let colunas = Math.floor(canvas.width / fontSize);
    let gotas = [];

    // Inicializa posições das gotas
    for (let i = 0; i < colunas; i++) {
        gotas[i] = Math.floor(Math.random() * canvas.height / fontSize);
    }

    function draw() {
        // Fundo semi-transparente para efeito de rastro
        ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#00ff00";
        ctx.font = fontSize + "px 'Courier New'";

        for (let i = 0; i < gotas.length; i++) {
            // Caractere aleatório
            const char = chars[Math.floor(Math.random() * chars.length)];
            const x = i * fontSize;
            const y = gotas[i] * fontSize;

            // Primeiro caractere mais brilhante (cabeça da gota)
            ctx.fillStyle = "#ccffcc";
            ctx.fillText(char, x, y);

            // Seguinte mais escuro
            ctx.fillStyle = "#00ff00";
            ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y - fontSize);

            // Reinicia gota quando sai da tela
            if (y > canvas.height && Math.random() > 0.97) {
                gotas[i] = 0;
            }
            gotas[i]++;
        }

        // Recalcula colunas se necessário
        if (Math.floor(canvas.width / fontSize) !== colunas) {
            colunas = Math.floor(canvas.width / fontSize);
            gotas = [];
            for (let i = 0; i < colunas; i++) {
                gotas[i] = Math.floor(Math.random() * canvas.height / fontSize);
            }
        }
    }

    setInterval(draw, 50);
}


// ═══════════════════════════════════════════════════════════════════════════
// EFEITO DIGITAÇÃO — Escreve texto letra por letra
// ═══════════════════════════════════════════════════════════════════════════

function iniciarDigitacao(texto, elementId, velocidade) {
    const el = document.getElementById(elementId);
    if (!el) return;

    let i = 0;
    el.textContent = "";

    function digitar() {
        if (i < texto.length) {
            el.textContent += texto.charAt(i);
            i++;
            setTimeout(digitar, velocidade);
        }
    }

    digitar();
}


// ═══════════════════════════════════════════════════════════════════════════
// SCANNER — Barra de progresso 0% → 100% em 2 segundos
// ═══════════════════════════════════════════════════════════════════════════

function iniciarScanner() {
    const container = document.getElementById("scanner-container");
    const fill = document.getElementById("scanner-fill");
    const percentEl = document.getElementById("scanner-percent");

    if (!container || !fill || !percentEl) return;

    // Mostra container
    container.classList.remove("hidden");

    let progresso = 0;
    const duracao = 2000; // 2 segundos
    const intervalo = 20; // atualiza a cada 20ms
    const incremento = 100 / (duracao / intervalo);

    fill.style.width = "0%";
    percentEl.textContent = "0%";

    const timer = setInterval(() => {
        progresso += incremento;
        if (progresso >= 100) {
            progresso = 100;
            fill.style.width = "100%";
            percentEl.textContent = "100%";
            clearInterval(timer);

            // Esconde scanner após 500ms
            setTimeout(() => {
                container.classList.add("hidden");
            }, 500);
        } else {
            fill.style.width = progresso + "%";
            percentEl.textContent = Math.floor(progresso) + "%";
        }
    }, intervalo);
}


// ═══════════════════════════════════════════════════════════════════════════
// NAVEGAÇÃO POR ABAS (sem recarregar a página)
// ═══════════════════════════════════════════════════════════════════════════

function iniciarAbas() {
    const botoes = document.querySelectorAll(".tab-btn");
    const conteudos = document.querySelectorAll(".tab-content");

    botoes.forEach((btn) => {
        btn.addEventListener("click", () => {
            // Remove active de todos
            botoes.forEach((b) => b.classList.remove("active"));
            conteudos.forEach((c) => c.classList.remove("active"));

            // Ativa a aba clicada
            btn.classList.add("active");
            const targetId = btn.getAttribute("data-tab");
            const target = document.getElementById(targetId);
            if (target) {
                target.classList.add("active");
            }
        });
    });
}


// ═══════════════════════════════════════════════════════════════════════════
// FUNÇÕES AUXILIARES
// ═══════════════════════════════════════════════════════════════════════════

/** Exibe mensagem de erro em um elemento específico */
function mostrarErro(elementId, msg) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    // Esconde após 5 segundos
    setTimeout(() => el.classList.add("hidden"), 5000);
}

/** Exibe mensagem de sucesso em um elemento específico */
function mostrarOk(elementId, msg) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    setTimeout(() => el.classList.add("hidden"), 3000);
}

/** Atualiza o console de log no DOM */
function atualizarLog(logs) {
    const consoleEl = document.getElementById("log-console");
    if (!consoleEl) return;

    if (!logs || logs.length === 0) {
        consoleEl.innerHTML = '<div class="log-line log-empty">Nenhum registro no log.</div>';
        return;
    }

    let html = "";
    for (const linha of logs) {
        html += `<div class="log-line">${escapeHtml(linha)}</div>`;
    }
    consoleEl.innerHTML = html;
    // Auto-scroll para o fim
    consoleEl.scrollTop = consoleEl.scrollHeight;
}

function atualizarSaidaFerramenta(texto) {
    const output = document.getElementById("tool-output");
    if (!output) return;
    output.textContent = texto || "(sem saída)";
}

function atualizarSaidaBanco(htmlOuTexto) {
    const output = document.getElementById("db-output");
    if (!output) return;
    if (typeof htmlOuTexto === "string") {
        output.textContent = htmlOuTexto;
        return;
    }
    output.innerHTML = htmlOuTexto;
}

function iniciarLoadingHacker(redirectUrl) {
    const fill = document.getElementById("loading-fill");
    const percent = document.getElementById("loading-percent");
    const consoleEl = document.getElementById("loading-console");
    if (!fill || !percent || !consoleEl) return;

    const linhas = [
        ">> AUTH TOKEN VALIDADO",
        ">> SCANNING INTERFACES...",
        ">> LOADING NETWORK MODULES...",
        ">> VERIFYING FIREWALL STATUS...",
        ">> CSI CORE ONLINE",
    ];

    let progresso = 0;
    let linhaAtual = 0;
    const timer = setInterval(() => {
        progresso += 4;
        if (progresso > 100) progresso = 100;
        fill.style.width = `${progresso}%`;
        percent.textContent = `${progresso}%`;

        if (linhaAtual < linhas.length && progresso >= (linhaAtual + 1) * 20) {
            consoleEl.innerHTML += `<div>${linhas[linhaAtual]}</div>`;
            linhaAtual++;
            consoleEl.scrollTop = consoleEl.scrollHeight;
        }

        if (progresso >= 100) {
            clearInterval(timer);
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 350);
        }
    }, 80);
}

/** Escapa HTML para evitar XSS */
function escapeHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

let monitorUltimaAmostra = null;
let monitorTimer = null;

function formatarBytes(bytes) {
    const valor = Number(bytes) || 0;
    if (valor <= 0) return "0 B";
    const unidades = ["B", "KB", "MB", "GB", "TB"];
    const base = 1024;
    const idx = Math.min(Math.floor(Math.log(valor) / Math.log(base)), unidades.length - 1);
    const numero = valor / Math.pow(base, idx);
    return `${numero.toFixed(numero >= 100 ? 0 : numero >= 10 ? 1 : 2)} ${unidades[idx]}`;
}

function atualizarMonitorMetrics(data) {
    if (!data) return;

    const memory = data.memory || {};
    const disk = data.disk || {};
    const network = data.network || {};

    const memPercent = Number(memory.percent) || 0;
    const diskPercent = Number(disk.percent) || 0;
    const rxTotal = Number(network.rx_bytes) || 0;
    const txTotal = Number(network.tx_bytes) || 0;
    const timestamp = Number(data.timestamp) || Date.now() / 1000;

    const memPercentEl = document.getElementById("metric-memory-percent");
    const memBarEl = document.getElementById("metric-memory-bar");
    const memUsedEl = document.getElementById("metric-memory-used");
    const memTotalEl = document.getElementById("metric-memory-total");

    const diskPercentEl = document.getElementById("metric-disk-percent");
    const diskBarEl = document.getElementById("metric-disk-bar");
    const diskUsedEl = document.getElementById("metric-disk-used");
    const diskFreeEl = document.getElementById("metric-disk-free");
    const diskTotalEl = document.getElementById("metric-disk-total");

    const netRxRateEl = document.getElementById("metric-net-rx-rate");
    const netTxRateEl = document.getElementById("metric-net-tx-rate");
    const netRxTotalEl = document.getElementById("metric-net-rx-total");
    const netTxTotalEl = document.getElementById("metric-net-tx-total");

    if (memPercentEl) memPercentEl.textContent = `${memPercent.toFixed(1)}%`;
    if (memBarEl) memBarEl.style.width = `${Math.max(0, Math.min(memPercent, 100))}%`;
    if (memUsedEl) memUsedEl.textContent = `USADO: ${formatarBytes(memory.used_bytes)}`;
    if (memTotalEl) memTotalEl.textContent = `TOTAL: ${formatarBytes(memory.total_bytes)}`;

    if (diskPercentEl) diskPercentEl.textContent = `${diskPercent.toFixed(1)}%`;
    if (diskBarEl) diskBarEl.style.width = `${Math.max(0, Math.min(diskPercent, 100))}%`;
    if (diskUsedEl) diskUsedEl.textContent = `USADO: ${formatarBytes(disk.used_bytes)}`;
    if (diskFreeEl) diskFreeEl.textContent = `LIVRE: ${formatarBytes(disk.free_bytes)}`;
    if (diskTotalEl) diskTotalEl.textContent = `TOTAL: ${formatarBytes(disk.total_bytes)}`;

    let rxRate = 0;
    let txRate = 0;
    if (monitorUltimaAmostra && timestamp > monitorUltimaAmostra.timestamp) {
        const delta = timestamp - monitorUltimaAmostra.timestamp;
        rxRate = Math.max(0, (rxTotal - monitorUltimaAmostra.rx) / delta);
        txRate = Math.max(0, (txTotal - monitorUltimaAmostra.tx) / delta);
    }
    monitorUltimaAmostra = { rx: rxTotal, tx: txTotal, timestamp };

    if (netRxRateEl) netRxRateEl.textContent = `${formatarBytes(rxRate)}/s`;
    if (netTxRateEl) netTxRateEl.textContent = `${formatarBytes(txRate)}/s`;
    if (netRxTotalEl) netRxTotalEl.textContent = `TOTAL: ${formatarBytes(rxTotal)}`;
    if (netTxTotalEl) netTxTotalEl.textContent = `TOTAL: ${formatarBytes(txTotal)}`;
}

function carregarMetricasSistema() {
    fetch("/system_metrics", { method: "GET" })
        .then((res) => res.json())
        .then((data) => {
            if (!data.ok) return;
            atualizarMonitorMetrics(data);
        })
        .catch(() => {});
}

function iniciarMonitorTempoReal() {
    if (monitorTimer) clearInterval(monitorTimer);
    carregarMetricasSistema();
    monitorTimer = setInterval(carregarMetricasSistema, 1000);
}

function atualizarCamposConexaoDb() {
    const tipo = (document.getElementById("db-type")?.value || "sqlite").toLowerCase();
    const network = document.getElementById("db-fields-network");
    const sqlite = document.getElementById("db-fields-sqlite");
    const custom = document.getElementById("db-fields-custom");
    if (!network || !sqlite || !custom) return;

    network.classList.add("hidden");
    sqlite.classList.add("hidden");
    custom.classList.add("hidden");

    if (tipo === "sqlite") {
        sqlite.classList.remove("hidden");
    } else if (tipo === "custom") {
        custom.classList.remove("hidden");
    } else {
        network.classList.remove("hidden");
    }
}

function renderConnectionsDb(connections) {
    const select = document.getElementById("db-connection-select");
    if (!select) return;
    if (!connections || connections.length === 0) {
        select.innerHTML = '<option value="">Sem conexões salvas</option>';
        return;
    }
    let html = "";
    for (const conn of connections) {
        html += `<option value="${conn.id}">${escapeHtml(conn.name)} (${escapeHtml(conn.db_type)})</option>`;
    }
    select.innerHTML = html;
}

function formatarResultadoDb(result) {
    if (!result) return "Sem resultado.";
    if (result.mode === "command") {
        return `Comando executado com sucesso. Linhas afetadas: ${result.rowcount}.`;
    }

    const columns = result.columns || [];
    const rows = result.rows || [];
    if (columns.length === 0) return `Consulta concluída. ${rows.length} linhas.`;

    let html = '<div class="db-result-info">Total de linhas: ' + rows.length + "</div>";
    html += '<div class="table-wrapper"><table class="terminal-table"><thead><tr>';
    for (const col of columns) {
        html += `<th>${escapeHtml(col)}</th>`;
    }
    html += "</tr></thead><tbody>";

    if (rows.length === 0) {
        html += `<tr><td colspan="${columns.length}" class="empty-msg">Sem dados retornados.</td></tr>`;
    } else {
        for (const row of rows) {
            html += "<tr>";
            for (const col of columns) {
                const value = row[col] == null ? "NULL" : String(row[col]);
                html += `<td>${escapeHtml(value)}</td>`;
            }
            html += "</tr>";
        }
    }
    html += "</tbody></table></div>";
    return html;
}

function salvarConexaoDb() {
    const payload = {
        name: document.getElementById("db-name")?.value?.trim() || "",
        db_type: document.getElementById("db-type")?.value || "sqlite",
        host: document.getElementById("db-host")?.value?.trim() || "",
        port: document.getElementById("db-port")?.value?.trim() || "",
        database_name: document.getElementById("db-database")?.value?.trim() || "",
        db_username: document.getElementById("db-username")?.value?.trim() || "",
        db_password: document.getElementById("db-password")?.value || "",
        file_path: document.getElementById("db-file-path")?.value?.trim() || "",
        custom_url: document.getElementById("db-custom-url")?.value?.trim() || "",
        extra_params: document.getElementById("db-extra-params")?.value?.trim() || "",
    };

    document.getElementById("msg-db-erro")?.classList.add("hidden");
    document.getElementById("msg-db-ok")?.classList.add("hidden");

    fetch("/db_connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })
        .then((res) => res.json())
        .then((data) => {
            if (!data.ok) {
                mostrarErro("msg-db-erro", data.erro || "Falha ao salvar conexão.");
                return;
            }
            renderConnectionsDb(data.connections);
            mostrarOk("msg-db-ok", "Conexão salva com sucesso.");
            if (data.logs) atualizarLog(data.logs);
        })
        .catch(() => mostrarErro("msg-db-erro", "Erro de conexão com o servidor."));
}

function removerConexaoDb() {
    const select = document.getElementById("db-connection-select");
    const connectionId = select?.value;
    if (!connectionId) {
        mostrarErro("msg-db-erro", "Selecione uma conexão para remover.");
        return;
    }

    fetch("/db_connections/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connection_id: connectionId }),
    })
        .then((res) => res.json())
        .then((data) => {
            if (!data.ok) {
                mostrarErro("msg-db-erro", data.erro || "Falha ao remover conexão.");
                return;
            }
            renderConnectionsDb(data.connections);
            mostrarOk("msg-db-ok", "Conexão removida.");
            if (data.logs) atualizarLog(data.logs);
        })
        .catch(() => mostrarErro("msg-db-erro", "Erro de conexão com o servidor."));
}

function executarQueryDb() {
    const select = document.getElementById("db-connection-select");
    const connectionId = select?.value;
    const sql = document.getElementById("db-query-input")?.value?.trim() || "";
    if (!connectionId) {
        mostrarErro("msg-db-erro", "Selecione uma conexão.");
        return;
    }
    if (!sql) {
        mostrarErro("msg-db-erro", "Digite uma instrução SQL.");
        return;
    }

    document.getElementById("msg-db-erro")?.classList.add("hidden");
    document.getElementById("msg-db-ok")?.classList.add("hidden");
    atualizarSaidaBanco("Executando query...");

    fetch("/db_query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connection_id: connectionId, sql }),
    })
        .then((res) => res.json())
        .then((data) => {
            if (!data.ok) {
                mostrarErro("msg-db-erro", data.erro || "Erro ao executar query.");
                atualizarSaidaBanco(data.erro || "Erro.");
                if (data.logs) atualizarLog(data.logs);
                return;
            }
            atualizarSaidaBanco(formatarResultadoDb(data.result));
            mostrarOk("msg-db-ok", "SQL executado.");
            if (data.logs) atualizarLog(data.logs);
        })
        .catch(() => mostrarErro("msg-db-erro", "Erro de conexão com o servidor."));
}

let explorerCurrentPath = "";
let explorerParentPath = "";
let explorerDragBound = false;
let monitorDragBound = false;

function atualizarStatusExplorer(msg) {
    const el = document.getElementById("file-explorer-status");
    if (!el) return;
    el.textContent = msg;
}

function centralizarExplorerModal() {
    const modal = document.getElementById("file-explorer-modal");
    if (!modal) return;
    const largura = Math.min(900, window.innerWidth - 40);
    const topo = Math.max(20, (window.innerHeight - 560) / 2);
    const esquerda = Math.max(20, (window.innerWidth - largura) / 2);
    modal.style.width = `${largura}px`;
    modal.style.left = `${esquerda}px`;
    modal.style.top = `${topo}px`;
}

function renderDrivesExplorer(drives) {
    const row = document.getElementById("file-drives-row");
    if (!row) return;
    if (!drives || drives.length === 0) {
        row.innerHTML = "";
        return;
    }
    let html = "";
    for (const drive of drives) {
        html += `<button class="btn-action btn-drive" data-drive="${escapeHtml(drive)}">${escapeHtml(drive)}</button>`;
    }
    row.innerHTML = html;
    row.querySelectorAll(".btn-drive").forEach((btn) => {
        btn.addEventListener("click", () => carregarExplorer(btn.dataset.drive || ""));
    });
}

function renderListaExplorer(entries) {
    const tbody = document.getElementById("file-list-body");
    if (!tbody) return;
    if (!entries || entries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-msg">Pasta vazia.</td></tr>';
        return;
    }

    let html = "";
    for (const item of entries) {
        const tipo = item.is_dir ? "PASTA" : "ARQUIVO";
        const size = item.is_dir ? "-" : `${item.size} bytes`;
        const icon = item.is_dir ? "📁" : "📄";
        html += `
            <tr class="file-row ${item.is_dir ? "file-row-dir" : ""}" data-path="${escapeHtml(item.path)}" data-is-dir="${item.is_dir ? "1" : "0"}">
                <td>${icon} ${escapeHtml(item.name)}</td>
                <td>${tipo}</td>
                <td>${escapeHtml(size)}</td>
                <td>${escapeHtml(item.modified_at || "-")}</td>
            </tr>`;
    }
    tbody.innerHTML = html;

    tbody.querySelectorAll(".file-row").forEach((row) => {
        row.addEventListener("click", () => {
            const path = row.dataset.path || "";
            const isDir = row.dataset.isDir === "1";
            if (isDir) {
                carregarExplorer(path);
            } else {
                const input = document.getElementById("file-path-input");
                if (input) input.value = path;
                atualizarStatusExplorer(`Arquivo selecionado: ${path}`);
            }
        });
    });
}

function carregarExplorer(path) {
    fetch("/file_explorer/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: path || "" }),
    })
        .then((res) => res.json())
        .then((data) => {
            if (!data.ok) {
                atualizarStatusExplorer(`ERRO: ${data.erro || "Falha ao carregar pasta."}`);
                return;
            }
            explorerCurrentPath = data.current_path || "";
            explorerParentPath = data.parent_path || "";
            const input = document.getElementById("file-path-input");
            if (input) input.value = explorerCurrentPath;
            renderDrivesExplorer(data.drives || []);
            renderListaExplorer(data.entries || []);
            atualizarStatusExplorer(`Pasta carregada: ${explorerCurrentPath}`);
        })
        .catch(() => atualizarStatusExplorer("ERRO: falha de conexão com servidor."));
}

function iniciarDragExplorer() {
    if (explorerDragBound) return;
    const modal = document.getElementById("file-explorer-modal");
    const header = document.getElementById("file-modal-header");
    if (!modal || !header) return;

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    header.addEventListener("mousedown", (e) => {
        if (e.target.closest(".file-modal-actions")) return;
        dragging = true;
        const rect = modal.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
        e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const maxLeft = Math.max(0, window.innerWidth - modal.offsetWidth);
        const maxTop = Math.max(0, window.innerHeight - 60);
        const left = Math.min(Math.max(0, e.clientX - offsetX), maxLeft);
        const top = Math.min(Math.max(0, e.clientY - offsetY), maxTop);
        modal.style.left = `${left}px`;
        modal.style.top = `${top}px`;
    });

    window.addEventListener("mouseup", () => {
        dragging = false;
    });

    explorerDragBound = true;
}

function abrirExplorerModal() {
    const modal = document.getElementById("file-explorer-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.classList.remove("file-modal-minimized");
    if (!modal.style.left || !modal.style.top) {
        centralizarExplorerModal();
    }
    iniciarDragExplorer();
    carregarExplorer(explorerCurrentPath || "");
}

function fecharExplorerModal() {
    const modal = document.getElementById("file-explorer-modal");
    if (!modal) return;
    modal.classList.add("hidden");
}

function minimizarExplorerModal() {
    const modal = document.getElementById("file-explorer-modal");
    if (!modal) return;
    modal.classList.toggle("file-modal-minimized");
}

function centralizarMonitorModal() {
    const modal = document.getElementById("monitor-modal");
    if (!modal) return;
    const largura = Math.min(520, window.innerWidth - 40);
    const topo = Math.max(20, (window.innerHeight - 620) / 2);
    const esquerda = Math.max(20, (window.innerWidth - largura) / 2);
    modal.style.width = `${largura}px`;
    modal.style.left = `${esquerda}px`;
    modal.style.top = `${topo}px`;
}

function iniciarDragMonitor() {
    if (monitorDragBound) return;
    const modal = document.getElementById("monitor-modal");
    const header = document.getElementById("monitor-modal-header");
    if (!modal || !header) return;

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    header.addEventListener("mousedown", (e) => {
        if (e.target.closest(".file-modal-actions")) return;
        dragging = true;
        const rect = modal.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
        e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const maxLeft = Math.max(0, window.innerWidth - modal.offsetWidth);
        const maxTop = Math.max(0, window.innerHeight - 60);
        const left = Math.min(Math.max(0, e.clientX - offsetX), maxLeft);
        const top = Math.min(Math.max(0, e.clientY - offsetY), maxTop);
        modal.style.left = `${left}px`;
        modal.style.top = `${top}px`;
    });

    window.addEventListener("mouseup", () => {
        dragging = false;
    });

    monitorDragBound = true;
}

function abrirMonitorModal() {
    const modal = document.getElementById("monitor-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.classList.remove("file-modal-minimized");
    if (!modal.style.left || !modal.style.top) {
        centralizarMonitorModal();
    }
    iniciarDragMonitor();
    iniciarMonitorTempoReal();
}

function fecharMonitorModal() {
    const modal = document.getElementById("monitor-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    if (monitorTimer) {
        clearInterval(monitorTimer);
        monitorTimer = null;
    }
}

function minimizarMonitorModal() {
    const modal = document.getElementById("monitor-modal");
    if (!modal) return;
    modal.classList.toggle("file-modal-minimized");
}


// ═══════════════════════════════════════════════════════════════════════════
// AJAX — Adicionar Site
// ═══════════════════════════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", () => {
    const btnAdd = document.getElementById("btn-add-site");
    const urlInput = document.getElementById("url-input");

    if (btnAdd && urlInput) {
        btnAdd.addEventListener("click", adicionarSite);
        // Enter no input também adiciona
        urlInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") adicionarSite();
        });
    }

    // Botão de executar programa
    const btnExecutar = document.getElementById("btn-executar");
    const caminhoInput = document.getElementById("caminho-input");

    if (btnExecutar && caminhoInput) {
        btnExecutar.addEventListener("click", executarPrograma);
        caminhoInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") executarPrograma();
        });
    }

    // Botão de limpar log
    const btnClear = document.getElementById("btn-clear-log");
    if (btnClear) {
        btnClear.addEventListener("click", limparLog);
    }

    const toolButtons = document.querySelectorAll(".tool-btn-dyn");
    const btnTerminal = document.getElementById("btn-terminal-run");
    const terminalInput = document.getElementById("terminal-cmd-input");
    const dbType = document.getElementById("db-type");
    const btnDbSave = document.getElementById("btn-db-save");
    const btnDbDelete = document.getElementById("btn-db-delete");
    const btnDbRun = document.getElementById("btn-db-run");
    const dbQuery = document.getElementById("db-query-input");
    const btnOpenExplorer = document.getElementById("btn-open-explorer");
    const btnCloseExplorer = document.getElementById("btn-file-close");
    const btnMinExplorer = document.getElementById("btn-file-minimize");
    const btnFileGo = document.getElementById("btn-file-go");
    const btnFileUp = document.getElementById("btn-file-up");
    const btnFileHome = document.getElementById("btn-file-home");
    const btnFileRefresh = document.getElementById("btn-file-refresh");
    const filePathInput = document.getElementById("file-path-input");
    const btnOpenMonitor = document.getElementById("btn-open-monitor");
    const btnCloseMonitor = document.getElementById("btn-monitor-close");
    const btnMinMonitor = document.getElementById("btn-monitor-minimize");

    toolButtons.forEach((btn) => {
        const key = btn.dataset.toolKey;
        const requiresTarget = btn.dataset.requiresTarget === "1";
        btn.addEventListener("click", () => executarFerramenta(key, requiresTarget));
    });

    if (btnTerminal) btnTerminal.addEventListener("click", executarTerminal);
    if (terminalInput) {
        terminalInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") executarTerminal();
        });
    }
    if (dbType) {
        dbType.addEventListener("change", atualizarCamposConexaoDb);
        atualizarCamposConexaoDb();
    }
    if (btnDbSave) btnDbSave.addEventListener("click", salvarConexaoDb);
    if (btnDbDelete) btnDbDelete.addEventListener("click", removerConexaoDb);
    if (btnDbRun) btnDbRun.addEventListener("click", executarQueryDb);
    if (dbQuery) {
        dbQuery.addEventListener("keydown", (e) => {
            if (e.ctrlKey && e.key === "Enter") executarQueryDb();
        });
    }
    if (btnOpenExplorer) btnOpenExplorer.addEventListener("click", abrirExplorerModal);
    if (btnCloseExplorer) btnCloseExplorer.addEventListener("click", fecharExplorerModal);
    if (btnMinExplorer) btnMinExplorer.addEventListener("click", minimizarExplorerModal);
    if (btnFileGo) btnFileGo.addEventListener("click", () => carregarExplorer(filePathInput?.value || ""));
    if (btnFileUp) btnFileUp.addEventListener("click", () => carregarExplorer(explorerParentPath || explorerCurrentPath));
    if (btnFileHome) btnFileHome.addEventListener("click", () => carregarExplorer(""));
    if (btnFileRefresh) btnFileRefresh.addEventListener("click", () => carregarExplorer(explorerCurrentPath));
    if (filePathInput) {
        filePathInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") carregarExplorer(filePathInput.value || "");
        });
    }
    if (btnOpenMonitor) btnOpenMonitor.addEventListener("click", abrirMonitorModal);
    if (btnCloseMonitor) btnCloseMonitor.addEventListener("click", fecharMonitorModal);
    if (btnMinMonitor) btnMinMonitor.addEventListener("click", minimizarMonitorModal);
});


function adicionarSite() {
    const input = document.getElementById("url-input");
    const url = input.value.trim();

    if (!url) {
        mostrarErro("msg-sites-erro", "Informe uma URL.");
        return;
    }

    // Esconde mensagens anteriores
    document.getElementById("msg-sites-erro").classList.add("hidden");
    document.getElementById("msg-sites-ok").classList.add("hidden");

    // Envia requisição AJAX
    const formData = new FormData();
    formData.append("url", url);

    fetch("/add_site", {
        method: "POST",
        body: formData,
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.ok) {
                mostrarOk("msg-sites-ok", "Site adicionado com sucesso!");
                input.value = "";
                atualizarTabelaSites(data.sites);
                atualizarLog(data.logs);
            } else {
                mostrarErro("msg-sites-erro", data.erro);
            }
        })
        .catch(() => {
            mostrarErro("msg-sites-erro", "Erro de conexão com o servidor.");
        });
}


/** Reconstrói a tabela de sites no DOM */
function atualizarTabelaSites(sites) {
    const tbody = document.getElementById("tbody-sites");

    if (!sites || sites.length === 0) {
        tbody.innerHTML =
            '<tr id="sem-sites"><td colspan="4" class="empty-msg">Nenhum site adicionado. Use o campo acima para adicionar.</td></tr>';
        return;
    }

    let html = "";
    sites.forEach((site, i) => {
        html += `
            <tr>
                <td>${i + 1}</td>
                <td class="url-cell">${escapeHtml(site)}</td>
                <td>
                    <a href="${escapeHtml(site)}" target="_blank" rel="noopener noreferrer"
                       class="btn-action btn-open">ABRIR</a>
                </td>
                <td>
                    <button class="btn-action btn-remove" onclick="removerSite(${i})">
                        REMOVER
                    </button>
                </td>
            </tr>`;
    });
    tbody.innerHTML = html;
}


// ═══════════════════════════════════════════════════════════════════════════
// AJAX — Remover Site
// ═══════════════════════════════════════════════════════════════════════════

function removerSite(indice) {
    const formData = new FormData();
    formData.append("indice", indice);

    fetch("/remove_site", {
        method: "POST",
        body: formData,
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.ok) {
                atualizarTabelaSites(data.sites);
                atualizarLog(data.logs);
            } else {
                mostrarErro("msg-sites-erro", data.erro);
            }
        })
        .catch(() => {
            mostrarErro("msg-sites-erro", "Erro de conexão com o servidor.");
        });
}


// ═══════════════════════════════════════════════════════════════════════════
// AJAX — Executar Programa
// ═══════════════════════════════════════════════════════════════════════════

function executarPrograma() {
    const input = document.getElementById("caminho-input");
    const caminho = input.value.trim();

    // Esconde mensagens anteriores
    document.getElementById("msg-progs-erro").classList.add("hidden");
    document.getElementById("msg-progs-ok").classList.add("hidden");

    if (!caminho) {
        mostrarErro("msg-progs-erro", "Informe o caminho do executável.");
        return;
    }

    // Inicia scanner
    iniciarScanner();

    const formData = new FormData();
    formData.append("caminho", caminho);

    fetch("/execute_program", {
        method: "POST",
        body: formData,
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.ok) {
                mostrarOk("msg-progs-ok", data.mensagem);
                input.value = "";
                atualizarLog(data.logs);
            } else {
                mostrarErro("msg-progs-erro", data.erro);
                atualizarLog(data.logs);
            }
        })
        .catch(() => {
            mostrarErro("msg-progs-erro", "Erro de conexão com o servidor.");
        });
}


// ═══════════════════════════════════════════════════════════════════════════
// AJAX — Limpar Log
// ═══════════════════════════════════════════════════════════════════════════

function limparLog() {
    fetch("/clear_log", {
        method: "POST",
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.ok) {
                atualizarLog(data.logs);
            }
        })
        .catch(() => {
            // Silencioso — log já será limpo na sessão
        });
}

function executarFerramenta(ferramenta, requerAlvo) {
    const alvoInput = document.getElementById("tool-target-input");
    const alvo = (alvoInput?.value || "").trim();
    if (requerAlvo && !alvo) {
        mostrarErro("msg-tools-erro", "Informe um host/IP alvo.");
        return;
    }

    document.getElementById("msg-tools-erro").classList.add("hidden");
    document.getElementById("msg-tools-ok").classList.add("hidden");
    atualizarSaidaFerramenta("Executando...");

    const formData = new FormData();
    formData.append("ferramenta", ferramenta);
    formData.append("alvo", alvo);

    fetch("/run_tool", {
        method: "POST",
        body: formData,
    })
        .then((res) => res.json())
        .then((data) => {
            atualizarSaidaFerramenta(data.saida);
            if (data.ok) {
                mostrarOk("msg-tools-ok", `${ferramenta.toUpperCase()} executado com sucesso.`);
            } else {
                mostrarErro("msg-tools-erro", data.erro || "Falha ao executar ferramenta.");
            }
            if (data.logs) atualizarLog(data.logs);
        })
        .catch(() => mostrarErro("msg-tools-erro", "Erro de conexão com o servidor."));
}

function executarTerminal() {
    const sistema = document.getElementById("terminal-sistema").value;
    const cmdInput = document.getElementById("terminal-cmd-input");
    const comando = cmdInput.value.trim();
    if (!comando) {
        mostrarErro("msg-tools-erro", "Digite um comando para o terminal.");
        return;
    }

    document.getElementById("msg-tools-erro").classList.add("hidden");
    document.getElementById("msg-tools-ok").classList.add("hidden");
    atualizarSaidaFerramenta("Executando comando...");

    const formData = new FormData();
    formData.append("sistema", sistema);
    formData.append("comando", comando);

    fetch("/run_terminal", {
        method: "POST",
        body: formData,
    })
        .then((res) => res.json())
        .then((data) => {
            atualizarSaidaFerramenta(data.saida);
            if (data.ok) {
                mostrarOk("msg-tools-ok", "Comando executado.");
            } else {
                mostrarErro("msg-tools-erro", data.erro || "Falha ao executar comando.");
            }
            if (data.logs) atualizarLog(data.logs);
        })
        .catch(() => mostrarErro("msg-tools-erro", "Erro de conexão com o servidor."));
}
