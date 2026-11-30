// PUKKA - organizador pessoal (versao web).
// Replica as areas do 12345.py e guarda tudo no localStorage.

const CHAVE = "pukka-v1";
const CHAVE_MATRIZ = "pukka-matriz";
const CHAVE_PIN = "pukka-pin";
const CHAVE_TEMA = "pukka-tema";

// ---------------------------------------------------------------------------
// Definicao das areas (mesmos campos do programa de terminal)
// ---------------------------------------------------------------------------

const AREAS = {
    divida: {
        nome: "Dívidas",
        singular: "dívida",
        grupo: "dinheiro",
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nome da pessoa" },
            { c: "valor", r: "Valor", t: "inteiro", obr: true },
            { c: "acont", r: "Acontecimento", t: "texto", obr: true, dica: "Porque ele emprestou?" },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Dívida registada com sucesso.",
    },
    financa: {
        nome: "Finanças",
        singular: "registo",
        grupo: "dinheiro",
        campos: [
            { c: "valor_d", r: "Valor total das dívidas", t: "inteiro", obr: true },
            { c: "valor_l", r: "Valor que tens agora", t: "inteiro", obr: true },
            { c: "total", r: "Total", virtual: true, destaque: true },
        ],
        calcular: (reg) => {
            reg.total = (Number(reg.valor_l) || 0) - (Number(reg.valor_d) || 0);
            return reg;
        },
        titulo: (r) => "Saldo: " + r.total,
        sucesso: (r) => "Finança registada. Saldo: " + r.total,
    },
    imail: {
        nome: "Contas de email",
        singular: "email",
        grupo: "contas",
        semData: true,
        campos: [
            { c: "imail", r: "Email", t: "email", obr: true },
            { c: "senha", r: "Senha", t: "senha", obr: true },
        ],
        titulo: (r) => r.imail,
        sucesso: () => "Email guardado com sucesso.",
    },
    facebook: {
        nome: "Facebook",
        singular: "conta",
        grupo: "contas",
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nickname da conta" },
            { c: "numero", r: "Número", t: "texto" },
            { c: "imail", r: "Email", t: "email" },
            { c: "senha", r: "Senha", t: "senha" },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Conta de Facebook guardada com sucesso.",
    },
    outras: {
        nome: "Outras contas",
        singular: "conta",
        grupo: "contas",
        semData: true,
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nickname da conta" },
            { c: "numero", r: "Número", t: "texto" },
            { c: "web", r: "Site", t: "texto", dica: "Nome do site" },
            { c: "imail", r: "Email", t: "email" },
            { c: "senha", r: "Senha", t: "senha" },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Conta guardada com sucesso.",
    },
    contm: {
        nome: "Contactos (homens)",
        singular: "contacto",
        grupo: "contas",
        semData: true,
        ordenar: "nome",
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nome da pessoa" },
            { c: "numero", r: "Número", t: "texto", obr: true },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Contacto guardado com sucesso.",
    },
    contf: {
        nome: "Contactos (mulheres)",
        singular: "contacto",
        grupo: "contas",
        semData: true,
        ordenar: "nome",
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nome da pessoa" },
            { c: "numero", r: "Número", t: "texto", obr: true },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Contacto guardado com sucesso.",
    },
    propositos: {
        nome: "Propósitos",
        singular: "propósito",
        grupo: "agenda",
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nome do seu propósito" },
            { c: "assunto", r: "Assunto", t: "texto", obr: true, dica: "O que quer fazer?" },
            { c: "limite", r: "Limite", t: "texto", obr: true, dica: "Quando vai terminar?" },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Propósito guardado com sucesso.",
        vazio: "A lista ainda está vazia.",
    },
    acontecimento: {
        nome: "Acontecimentos",
        singular: "acontecimento",
        grupo: "agenda",
        campos: [
            { c: "nome", r: "Nome", t: "texto", obr: true, dica: "Nome do acontecimento" },
            { c: "assunto", r: "Assunto", t: "texto", obr: true, dica: "O que aconteceu?" },
        ],
        titulo: (r) => r.nome,
        sucesso: () => "Acontecimento guardado com sucesso.",
        vazio: "A lista ainda está vazia.",
    },
};

const GRUPOS = {
    dinheiro: { nome: "Dinheiro", simbolo: "$", areas: ["divida", "financa"] },
    contas: { nome: "Contas", simbolo: "#", areas: ["imail", "facebook", "outras", "contm", "contf"] },
    agenda: { nome: "Agenda", simbolo: "◷", areas: ["propositos", "acontecimento"] },
};

const MODOS = {
    adicionar: "Adicionar",
    ver: "Ver dados",
    remover: "Remover",
    editar: "Editar",
};

// ---------------------------------------------------------------------------
// Dados
// ---------------------------------------------------------------------------

function dadosVazios() {
    return {
        divida: [],
        financa: [],
        imail: [],
        facebook: [],
        outras: [],
        contm: [],
        contf: [],
        propositos: [],
        acontecimento: [],
        jogo: [],
    };
}

let dados = carregarDados();
let pinGuardado = lerPinGuardado();
let estado = {
    vista: "inicio",
    grupo: null,
    area: null,
    modo: null,
    edicao: null,
    aviso: null,
    resultadoJogo: null,
    senhasVisiveis: {},
    bloqueado: true,
    ecraPin: "entrada",
    pinErro: null,
    pinTentativas: 0,
    pinBloqueioAte: 0,
    contasDesbloqueadas: false,
    destinoContas: null,
};

function lerPinGuardado() {
    try {
        const lido = JSON.parse(localStorage.getItem(CHAVE_PIN) || "null");
        if (lido && lido.salt && lido.hash) {
            return lido;
        }
    } catch (erro) {
        return null;
    }
    return null;
}

function lerTema() {
    try {
        return localStorage.getItem(CHAVE_TEMA) === "vermelho" ? "vermelho" : "verde";
    } catch (erro) {
        return "verde";
    }
}

let temaAtual = lerTema();

function normalizarDados(lido) {
    const base = dadosVazios();

    if (!lido || typeof lido !== "object" || Array.isArray(lido)) {
        return base;
    }

    for (const chave of Object.keys(base)) {
        if (Array.isArray(lido[chave])) {
            base[chave] = lido[chave].filter((r) => r && typeof r === "object");
        }
    }

    return base;
}

function carregarDados() {
    let lido;

    try {
        lido = JSON.parse(localStorage.getItem(CHAVE) || "{}");
    } catch (erro) {
        return dadosVazios();
    }

    return normalizarDados(lido);
}

function guardarDados() {
    localStorage.setItem(CHAVE, JSON.stringify(dados));

    if (typeof agendarEnvioNuvem === "function") {
        agendarEnvioNuvem();
    }
}

function proximoId(lista) {
    return lista.reduce((maior, r) => Math.max(maior, Number(r.id) || 0), 0) + 1;
}

function registosDe(area) {
    const lista = dados[area].slice();

    if (AREAS[area].ordenar === "nome") {
        lista.sort((a, b) => String(a.nome || "").localeCompare(String(b.nome || ""), "pt", { sensitivity: "base" }));
    } else {
        lista.sort((a, b) => (Number(a.id) || 0) - (Number(b.id) || 0));
    }

    return lista;
}

function agora() {
    const d = new Date();
    const dois = (n) => String(n).padStart(2, "0");
    return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}

// ---------------------------------------------------------------------------
// Utilitarios de DOM
// ---------------------------------------------------------------------------

const app = document.getElementById("app");
const botaoVoltar = document.getElementById("voltar");

function el(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) {
        elemento.className = classe;
    }
    if (texto !== undefined && texto !== null) {
        elemento.textContent = String(texto);
    }
    return elemento;
}

function botao(texto, classe, aoClicar, atributos) {
    const b = el("button", classe, texto);
    b.type = "button";
    if (atributos) {
        for (const [chave, valor] of Object.entries(atributos)) {
            b.dataset[chave] = valor;
        }
    }
    b.addEventListener("click", aoClicar);
    return b;
}

function cartao(titulo) {
    const c = el("div", "cartao");
    if (titulo) {
        c.appendChild(el("h2", null, titulo));
    }
    return c;
}

function mostrarAviso() {
    if (!estado.aviso) {
        return null;
    }

    const aviso = el("div", "aviso " + (estado.aviso.tipo || "ok"), estado.aviso.texto);
    aviso.dataset.aviso = "1";
    return aviso;
}

function limparAviso() {
    estado.aviso = null;
}

// ---------------------------------------------------------------------------
// Tema (verde / vermelho)
// ---------------------------------------------------------------------------

const botaoTema = document.getElementById("botao-tema");

function aplicarTema(tema) {
    temaAtual = tema === "vermelho" ? "vermelho" : "verde";

    document.documentElement.classList.toggle("tema-vermelho", temaAtual === "vermelho");

    try {
        localStorage.setItem(CHAVE_TEMA, temaAtual);
    } catch (erro) {
        // ignorar
    }

    if (botaoTema) {
        botaoTema.textContent = temaAtual === "vermelho" ? "VERMELHO" : "VERDE";
        botaoTema.setAttribute("aria-label", "Tema " + temaAtual + ". Toque para mudar a cor.");
        botaoTema.title = "Mudar a cor da página";
    }

    const meta = document.getElementById("meta-tema");
    if (meta) {
        meta.setAttribute("content", temaAtual === "vermelho" ? "#050506" : "#040805");
    }
}

function alternarTema() {
    aplicarTema(temaAtual === "vermelho" ? "verde" : "vermelho");
}

if (botaoTema) {
    botaoTema.addEventListener("click", alternarTema);
}

aplicarTema(temaAtual);

// ---------------------------------------------------------------------------
// PIN (entrada e proteccao da seccao Contas)
// ---------------------------------------------------------------------------

function gerarSal() {
    const motor = window.crypto || (typeof crypto !== "undefined" ? crypto : null);

    try {
        if (motor && motor.getRandomValues) {
            const bytes = new Uint8Array(12);
            motor.getRandomValues(bytes);
            return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
    } catch (erro) {
        // cai no fallback
    }

    return "s" + Math.random().toString(16).slice(2) + Date.now().toString(16);
}

async function hashPin(pin, sal) {
    const texto = sal + ":" + pin;
    const motor = window.crypto || (typeof crypto !== "undefined" ? crypto : null);

    if (motor && motor.subtle && typeof TextEncoder !== "undefined") {
        try {
            const dadosPin = new TextEncoder().encode(texto);
            const resumo = await motor.subtle.digest("SHA-256", dadosPin);
            return Array.from(new Uint8Array(resumo))
                .map((b) => b.toString(16).padStart(2, "0"))
                .join("");
        } catch (erro) {
            // cai no fallback
        }
    }

    let h = 5381;
    for (let i = 0; i < texto.length; i++) {
        h = ((h * 33) ^ texto.charCodeAt(i)) >>> 0;
    }
    return "f" + h.toString(16);
}

function campoPin(id, placeholder) {
    const input = el("input", "campo-pin");
    input.id = id;
    input.type = "password";
    input.setAttribute("inputmode", "numeric");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("maxlength", "8");
    input.placeholder = placeholder;
    return input;
}

function comRotulo(texto, input) {
    const label = el("label", null, texto);
    label.setAttribute("for", input.id);
    return label;
}

function botaoSubmeter(texto, classe, acao) {
    const b = el("button", classe, texto);
    b.type = "submit";
    if (acao) {
        b.dataset.acao = acao;
    }
    return b;
}

function entrarNoApp() {
    estado.bloqueado = false;
    estado.ecraPin = "entrada";
    estado.pinErro = null;
    estado.pinTentativas = 0;
    estado.vista = "inicio";
    estado.grupo = null;
    estado.area = null;
    render();
}

function desbloquearContas() {
    estado.contasDesbloqueadas = true;
    estado.pinErro = null;
    estado.pinTentativas = 0;

    const modo = (estado.destinoContas && estado.destinoContas.modo) || estado.modo || "ver";
    estado.destinoContas = null;

    irPara("areas", { grupo: "contas", modo, area: null, edicao: null });
}

async function tentarPin(valor, aoSucesso) {
    const agora = Date.now();

    if (estado.pinBloqueioAte > agora) {
        const segundos = Math.ceil((estado.pinBloqueioAte - agora) / 1000);
        estado.pinErro = "Demasiadas tentativas. Aguarde " + segundos + " segundo(s).";
        render();
        return;
    }

    const pin = String(valor || "").trim();

    if (!/^\d{4,8}$/.test(pin)) {
        estado.pinErro = "O PIN tem de ter entre 4 e 8 dígitos.";
        render();
        return;
    }

    if (!pinGuardado) {
        aoSucesso();
        return;
    }

    const calculado = await hashPin(pin, pinGuardado.salt);

    if (calculado === pinGuardado.hash) {
        estado.pinTentativas = 0;
        estado.pinBloqueioAte = 0;
        estado.pinErro = null;
        aoSucesso();
        return;
    }

    estado.pinTentativas += 1;

    if (estado.pinTentativas >= 5) {
        estado.pinTentativas = 0;
        estado.pinBloqueioAte = Date.now() + 30000;
        estado.pinErro = "Demasiadas tentativas. Aguarde 30 segundos.";
    } else {
        estado.pinErro = "PIN errado. Tentativa " + estado.pinTentativas + " de 5.";
    }

    render();
}

async function criarPin(novo, confirmacao) {
    const pin = String(novo || "").trim();
    const conf = String(confirmacao || "").trim();

    if (!/^\d{4,8}$/.test(pin)) {
        estado.pinErro = "O PIN deve ter entre 4 e 8 dígitos (apenas números).";
        render();
        return;
    }

    if (pin !== conf) {
        estado.pinErro = "Os dois PINs não coincidem.";
        render();
        return;
    }

    const sal = gerarSal();
    const hash = await hashPin(pin, sal);

    pinGuardado = { salt: sal, hash };

    try {
        localStorage.setItem(CHAVE_PIN, JSON.stringify(pinGuardado));
    } catch (erro) {
        estado.pinErro = "Não consegui guardar o PIN neste navegador.";
        render();
        return;
    }

    estado.bloqueado = false;
    estado.ecraPin = "entrada";
    estado.pinErro = null;
    estado.pinTentativas = 0;
    estado.vista = "inicio";
    estado.aviso = {
        texto: "PIN criado. Guarde-o bem: sem ele não é possível abrir o PUKKA.",
        tipo: "ok",
    };
    render();
}

async function apagarTudo() {
    const campo = document.getElementById("pin-reset");
    const escrito = campo ? campo.value.trim().toUpperCase() : "";

    if (escrito !== "APAGAR") {
        estado.pinErro = "Escreva APAGAR (em maiúsculas) para confirmar.";
        render();
        return;
    }

    if (!window.confirm("Apagar TODOS os dados do PUKKA neste navegador? Esta ação não pode ser desfeita.")) {
        return;
    }

    try {
        localStorage.removeItem(CHAVE);
        localStorage.removeItem(CHAVE_PIN);
        localStorage.removeItem(CHAVE_NUVEM);
    } catch (erro) {
        // ignorar
    }

    // Terminar a sessao da nuvem para nao voltar a enviar dados depois do reset.
    try {
        if (nuvem.cliente) {
            nuvem.cliente.auth.signOut().catch(() => {});
        }
    } catch (erro) {
        // ignorar
    }

    nuvem.utilizador = null;
    nuvem.auto = false;
    nuvem.conflito = false;
    nuvem.ultima = null;
    nuvem.email = "";
    nuvem.erro = null;
    nuvem.aviso = null;

    dados = dadosVazios();
    pinGuardado = null;
    estado = {
        vista: "inicio",
        grupo: null,
        area: null,
        modo: null,
        edicao: null,
        aviso: { texto: "Todos os dados foram apagados. Crie um novo PIN.", tipo: "ok" },
        resultadoJogo: null,
        senhasVisiveis: {},
        bloqueado: true,
        ecraPin: "entrada",
        pinErro: null,
        pinTentativas: 0,
        pinBloqueioAte: 0,
        contasDesbloqueadas: false,
        destinoContas: null,
    };
    render();
}

function vistaPinEntrada() {
    const c = cartao();
    c.classList.add("ecra-pin");
    c.appendChild(el("div", "pin-cadeado", "🔒"));

    if (estado.ecraPin === "reset") {
        c.appendChild(el("h2", null, "Esqueci o PIN"));

        c.appendChild(el("p", "pin-aviso-forte",
            "Sem o PIN não é possível recuperar os dados guardados neste navegador. " +
            "Se continuar, todas as áreas (dinheiro, contas, agenda e jogos) serão apagadas."
        ));

        const campo = el("input");
        campo.id = "pin-reset";
        campo.type = "text";
        campo.autocomplete = "off";
        campo.placeholder = "Escreva APAGAR";
        c.appendChild(comRotulo("Confirmação", campo));
        c.appendChild(campo);

        if (estado.pinErro) {
            c.appendChild(el("p", "pin-tentativas", estado.pinErro));
        }

        const linha = el("div", "linha-botoes");
        const apagar = el("button", "perigo", "Apagar tudo");
        apagar.type = "button";
        apagar.dataset.acao = "apagar-tudo";
        apagar.addEventListener("click", apagarTudo);
        linha.appendChild(apagar);

        const voltarPin = botao("Voltar", "secundario", () => {
            estado.ecraPin = "entrada";
            estado.pinErro = null;
            render();
        }, { acao: "voltar-pin" });
        linha.appendChild(voltarPin);

        c.appendChild(linha);
        app.appendChild(c);
        return;
    }

    if (!pinGuardado) {
        c.appendChild(el("h2", null, "Criar PIN de entrada"));

        c.appendChild(el("p", "pin-nota destaque",
            "Escolha um PIN de 4 a 8 dígitos. Ele será pedido sempre que abrir o PUKKA."
        ));

        const novo = campoPin("pin-novo", "4 a 8 dígitos");
        const confirmar = campoPin("pin-confirmar", "repetir o PIN");

        c.appendChild(comRotulo("Novo PIN", novo));
        c.appendChild(novo);
        c.appendChild(comRotulo("Confirmar PIN", confirmar));
        c.appendChild(confirmar);

        if (estado.pinErro) {
            c.appendChild(el("p", "pin-tentativas", estado.pinErro));
        }

        const form = el("form");
        form.id = "form-pin";
        form.appendChild(botaoSubmeter("Criar PIN", null, "criar-pin"));
        form.addEventListener("submit", (evento) => {
            evento.preventDefault();
            criarPin(novo.value, confirmar.value);
        });
        c.appendChild(form);

        c.appendChild(el("p", "pin-nota",
            "Guarde bem este PIN. Os dados ficam só neste navegador; se o esquecer, " +
            "a única forma de voltar é apagar tudo e recomeçar."
        ));

        app.appendChild(c);
        return;
    }

    c.appendChild(el("h2", null, "PIN de entrada"));

    c.appendChild(el("p", "pin-nota",
        "Introduza o PIN para abrir o organizador. Ao fim de 5 tentativas erradas, " +
        "o ecrã bloqueia durante 30 segundos."
    ));

    const campo = campoPin("pin-entrada", "PIN");
    c.appendChild(comRotulo("PIN", campo));
    c.appendChild(campo);

    if (estado.pinErro) {
        c.appendChild(el("p", "pin-tentativas", estado.pinErro));
    }

    const form = el("form");
    form.id = "form-pin";
    form.appendChild(botaoSubmeter("Entrar", null, "entrar-pin"));
    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        tentarPin(campo.value, entrarNoApp);
    });
    c.appendChild(form);

    const esqueci = botao("Esqueci o PIN", "pin-link", () => {
        estado.ecraPin = "reset";
        estado.pinErro = null;
        render();
    }, { acao: "esqueci-pin" });
    c.appendChild(esqueci);

    app.appendChild(c);
}

function vistaPinContas() {
    const c = cartao();
    c.classList.add("ecra-pin");
    c.appendChild(el("div", "pin-cadeado", "🔒"));
    c.appendChild(el("h2", null, "Contas protegidas"));

    c.appendChild(el("p", "pin-nota destaque",
        "Esta secção guarda emails, senhas, contactos e contas. Introduza o PIN do PUKKA para ver."
    ));

    const campo = campoPin("pin-contas", "PIN");
    c.appendChild(comRotulo("PIN", campo));
    c.appendChild(campo);

    if (estado.pinErro) {
        c.appendChild(el("p", "pin-tentativas", estado.pinErro));
    }

    const form = el("form");
    form.id = "form-pin-contas";
    form.appendChild(botaoSubmeter("Desbloquear", null, "desbloquear-contas"));
    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        tentarPin(campo.value, desbloquearContas);
    });
    c.appendChild(form);

    const voltarContas = botao("Voltar ao início", "secundario", () => {
        estado.contasDesbloqueadas = false;
        estado.pinErro = null;
        irPara("inicio", { grupo: null, area: null, edicao: null });
    }, { acao: "voltar-contas" });
    c.appendChild(voltarContas);

    app.appendChild(c);
}

// ---------------------------------------------------------------------------
// Navegacao
// ---------------------------------------------------------------------------

function irPara(vista, extra) {
    estado = Object.assign({}, estado, { vista }, extra || {});
    render();
}

function voltar() {
    limparAviso();
    estado.pinErro = null;

    if (estado.vista === "grupos") {
        estado.contasDesbloqueadas = false;
        irPara("inicio", { grupo: null, area: null });
    } else if (estado.vista === "areas") {
        if (estado.grupo === "contas") {
            estado.contasDesbloqueadas = false;
        }
        irPara("grupos", { grupo: null, modo: estado.modo, area: null });
    } else if (estado.vista === "lista") {
        irPara("areas", { area: null, modo: estado.modo });
    } else if (estado.vista === "form") {
        irPara("lista", { edicao: null });
    } else if (estado.vista === "jogo") {
        estado.contasDesbloqueadas = false;
        irPara("inicio", { grupo: null, area: null });
    } else if (estado.vista === "pin-contas") {
        estado.contasDesbloqueadas = false;
        irPara("inicio", { grupo: null, area: null });
    }
}

// ---------------------------------------------------------------------------
// Vistas
// ---------------------------------------------------------------------------

function render() {
    app.textContent = "";
    botaoVoltar.classList.toggle("oculto", estado.bloqueado || estado.vista === "inicio");

    const aviso = mostrarAviso();
    if (aviso) {
        app.appendChild(aviso);
    }

    if (estado.bloqueado) {
        vistaPinEntrada();
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
    }

    const areasContas = GRUPOS.contas.areas;

    if (estado.vista !== "pin-contas" && !estado.contasDesbloqueadas) {
        const expondoContas =
            (estado.vista === "areas" && estado.grupo === "contas") ||
            ((estado.vista === "lista" || estado.vista === "form") && areasContas.indexOf(estado.area) >= 0);

        if (expondoContas) {
            estado.vista = "pin-contas";
            estado.pinErro = null;
        }
    }

    if (estado.vista === "inicio") {
        vistaInicio();
    } else if (estado.vista === "grupos") {
        vistaGrupos();
    } else if (estado.vista === "areas") {
        vistaAreas();
    } else if (estado.vista === "lista") {
        vistaLista();
    } else if (estado.vista === "form") {
        vistaFormulario();
    } else if (estado.vista === "jogo") {
        vistaJogo();
    } else if (estado.vista === "pin-contas") {
        vistaPinContas();
    }

    window.scrollTo({ top: 0, behavior: "auto" });
}

function totalRegistos() {
    return Object.keys(AREAS).reduce((soma, area) => soma + dados[area].length, 0);
}

function vistaInicio() {
    estado.contasDesbloqueadas = false;
    estado.pinErro = null;

    const intro = el("div", "boas-vindas");
    intro.appendChild(el("div", "linha1", "Organizador pessoal"));
    intro.appendChild(el("div", "linha2", "dinheiro, contas e agenda num só lugar"));
    app.appendChild(intro);

    const menu = el("div", "menu-principal");

    const itens = [
        { acao: "adicionar", simbolo: "+", rotulo: "Adicionar" },
        { acao: "ver", simbolo: "▤", rotulo: "Ver dados", contagem: totalRegistos() + " registo(s)" },
        { acao: "remover", simbolo: "✕", rotulo: "Remover" },
        { acao: "editar", simbolo: "✎", rotulo: "Editar" },
        { acao: "jogos", simbolo: "▶", rotulo: "Jogos", contagem: dados.jogo.length + " partida(s)" },
    ];

    for (const item of itens) {
        const b = botao(null, null, () => {
            limparAviso();
            if (item.acao === "jogos") {
                estado.resultadoJogo = null;
                irPara("jogo");
            } else {
                irPara("grupos", { modo: item.acao, grupo: null, area: null });
            }
        }, { acao: item.acao });

        b.appendChild(el("span", "simbolo", item.simbolo));
        b.appendChild(el("span", "rotulo", item.rotulo));
        if (item.contagem) {
            b.appendChild(el("span", "contagem", item.contagem));
        }
        menu.appendChild(b);
    }

    app.appendChild(menu);
    app.appendChild(cartaoBackup());
    app.appendChild(cartaoNuvem());
}

function cartaoBackup() {
    const c = cartao("Cópia de segurança");
    const linha = el("div", "linha-botoes");

    linha.appendChild(botao("Exportar", "secundario", exportarTudo, { acao: "exportar" }));
    linha.appendChild(botao("Importar", "secundario", escolherImportacao, { acao: "importar" }));

    c.appendChild(linha);

    const ficheiro = el("input");
    ficheiro.type = "file";
    ficheiro.accept = ".json,application/json";
    ficheiro.id = "campo-ficheiro";
    ficheiro.className = "oculto";
    ficheiro.addEventListener("change", importarFicheiro);
    c.appendChild(ficheiro);

    return c;
}

function vistaGrupos() {
    const c = cartao(MODOS[estado.modo]);

    const lista = el("div", "menu-principal");

    for (const [chave, grupo] of Object.entries(GRUPOS)) {
        const quantidade = grupo.areas.reduce((soma, area) => soma + dados[area].length, 0);
        const protegido = chave === "contas" && !estado.contasDesbloqueadas;

        const b = botao(null, "secundario", () => {
            limparAviso();

            if (chave === "contas" && !estado.contasDesbloqueadas) {
                estado.destinoContas = { modo: estado.modo };
                estado.pinErro = null;
                irPara("pin-contas", { grupo: "contas", modo: estado.modo, area: null });
                return;
            }

            irPara("areas", { grupo: chave, modo: estado.modo, area: null });
        }, { grupo: chave });

        b.appendChild(el("span", "simbolo", grupo.simbolo));
        b.appendChild(el("span", "rotulo", grupo.nome));
        b.appendChild(el("span", "contagem", protegido ? "🔒 PIN necessário" : quantidade + " registo(s)"));
        lista.appendChild(b);
    }

    c.appendChild(lista);
    app.appendChild(c);
}

function vistaAreas() {
    const grupo = GRUPOS[estado.grupo];
    const c = cartao(MODOS[estado.modo] + " · " + grupo.nome);
    const lista = el("div", "menu-principal");

    for (const chave of grupo.areas) {
        const area = AREAS[chave];

        const b = botao(null, "secundario", () => {
            limparAviso();
            if (estado.modo === "adicionar") {
                irPara("form", { area: chave, edicao: null });
            } else {
                irPara("lista", { area: chave, edicao: null });
            }
        }, { area: chave });

        b.appendChild(el("span", "rotulo", area.nome));
        b.appendChild(el("span", "contagem", dados[chave].length + ""));
        lista.appendChild(b);
    }

    c.appendChild(lista);
    app.appendChild(c);
}

function tituloRegisto(area, registo) {
    const meta = AREAS[area];
    if (typeof meta.titulo === "function") {
        return meta.titulo(registo);
    }
    return meta.nome + " #" + registo.id;
}

function linhasRegisto(area, registo) {
    const meta = AREAS[area];
    const linhas = [];

    if (!meta.semData) {
        linhas.push(["Data", registo.data || ""]);
    }

    for (const campo of meta.campos) {
        if (campo.virtual) {
            continue;
        }

        let valor = registo[campo.c] === undefined ? "" : registo[campo.c];

        if (campo.t === "senha" && valor !== "") {
            const chaveVisivel = area + ":" + registo.id;
            valor = estado.senhasVisiveis[chaveVisivel] ? valor : "••••••";
        }

        linhas.push([campo.r, valor]);
    }

    if (area === "financa") {
        linhas.push(["Total", registo.total]);
    }

    return linhas;
}

function vistaLista() {
    const area = estado.area;
    const meta = AREAS[area];
    const c = cartao(meta.nome + " · " + MODOS[estado.modo]);
    const registos = registosDe(area);

    if (registos.length === 0) {
        c.appendChild(el("div", "vazio", meta.vazio || "A lista está vazia."));
    } else {
        const lista = el("ul", "registos");

        for (const registo of registos) {
            const item = el("li");
            item.dataset.id = registo.id;

            const topo = el("div", "registo-topo");
            topo.appendChild(el("span", "registo-id", "ID " + registo.id));
            topo.appendChild(el("span", "registo-titulo", tituloRegisto(area, registo)));
            item.appendChild(topo);

            for (const [rotulo, valor] of linhasRegisto(area, registo)) {
                const linha = el("div", "registo-linha");
                linha.appendChild(el("span", "rotulo", rotulo));
                const valorEl = el("span", "valor" + (rotulo === "Total" ? " destaque" : ""), valor);
                linha.appendChild(valorEl);
                item.appendChild(linha);
            }

            if (area === "imail" || area === "facebook" || area === "outras") {
                const temSenha = (registo.senha || "") !== "";
                if (temSenha) {
                    const acoesSenha = el("div", "registo-acoes");
                    const chaveVisivel = area + ":" + registo.id;
                    const visivel = !!estado.senhasVisiveis[chaveVisivel];
                    acoesSenha.appendChild(botao(visivel ? "Ocultar senha" : "Ver senha", "mini", () => {
                        estado.senhasVisiveis[chaveVisivel] = !visivel;
                        render();
                    }, { acao: "senha" }));
                    item.appendChild(acoesSenha);
                }
            }

            if (estado.modo === "remover" || estado.modo === "editar") {
                const acoes = el("div", "registo-acoes");

                if (estado.modo === "editar") {
                    acoes.appendChild(botao("Editar", "mini", () => {
                        limparAviso();
                        irPara("form", { edicao: registo.id });
                    }, { acao: "editar" }));
                }

                if (estado.modo === "remover") {
                    acoes.appendChild(botao("Apagar", "mini perigo", () => {
                        apagarRegisto(area, registo);
                    }, { acao: "apagar" }));
                }

                item.appendChild(acoes);
            }

            lista.appendChild(item);
        }

        c.appendChild(lista);
        const total = el("p", "contagem-lista", registos.length + " registo(s).");
        c.appendChild(total);
    }

    app.appendChild(c);
}

function apagarRegisto(area, registo) {
    const meta = AREAS[area];
    const nome = tituloRegisto(area, registo);

    if (!window.confirm(`Apagar ${meta.singular} "${nome}" (ID ${registo.id})?`)) {
        return;
    }

    dados[area] = dados[area].filter((r) => Number(r.id) !== Number(registo.id));
    guardarDados();
    estado.aviso = { texto: "Removido com sucesso.", tipo: "ok" };
    render();
}

function vistaFormulario() {
    const area = estado.area;
    const meta = AREAS[area];
    const emEdicao = estado.edicao !== null && estado.edicao !== undefined;
    const registo = emEdicao
        ? dados[area].find((r) => Number(r.id) === Number(estado.edicao))
        : null;

    if (emEdicao && !registo) {
        estado.aviso = { texto: "Esse ID não existe.", tipo: "erro" };
        irPara("lista", { edicao: null });
        return;
    }

    const c = cartao((emEdicao ? "Editar " : "Adicionar ") + meta.nome.toLowerCase());

    if (meta.singular) {
        const dica = el("p", "subtitulo", emEdicao ? "Altere os campos e guarde." : "Preencha os campos.");
        c.appendChild(dica);
    }

    const form = el("form");
    form.id = "form-registo";
    const campos = {};

    for (const campo of meta.campos) {
        if (campo.virtual) {
            continue;
        }

        const label = el("label", null, campo.r + (campo.obr ? " *" : ""));
        label.setAttribute("for", "campo-" + campo.c);
        form.appendChild(label);

        const input = el("input");
        input.id = "campo-" + campo.c;
        input.name = campo.c;
        input.autocomplete = "off";

        if (campo.t === "inteiro") {
            input.type = "number";
            input.step = "1";
            input.inputMode = "numeric";
        } else if (campo.t === "email") {
            input.type = "email";
        } else if (campo.t === "senha") {
            input.type = "password";
        } else {
            input.type = "text";
        }

        if (campo.dica) {
            input.placeholder = campo.dica;
        }

        if (registo) {
            input.value = registo[campo.c] === undefined ? "" : registo[campo.c];
        }

        form.appendChild(input);
        campos[campo.c] = input;
    }

    // Pre-visualizacao do saldo nas financas.
    let dicaSaldo = null;
    if (area === "financa") {
        dicaSaldo = el("p", "dica", "Total (saldo): 0");
        form.appendChild(dicaSaldo);

        const actualizar = () => {
            const d = Number(campos.valor_d.value) || 0;
            const l = Number(campos.valor_l.value) || 0;
            dicaSaldo.textContent = "Total (saldo): " + (l - d);
        };

        campos.valor_d.addEventListener("input", actualizar);
        campos.valor_l.addEventListener("input", actualizar);
        actualizar();
    }

    const linha = el("div", "linha-botoes");
    const guardar = el("button", null, emEdicao ? "Guardar alterações" : "Guardar");
    guardar.type = "submit";
    guardar.dataset.acao = "guardar";
    linha.appendChild(guardar);

    if (emEdicao) {
        linha.appendChild(botao("Cancelar", "secundario", () => {
            limparAviso();
            irPara("lista", { edicao: null });
        }, { acao: "cancelar" }));
    }

    form.appendChild(linha);
    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        submeterFormulario(area, campos, emEdicao ? Number(estado.edicao) : null);
    });

    c.appendChild(form);
    app.appendChild(c);
}

function lerCampos(area, campos) {
    const meta = AREAS[area];
    const valores = {};

    for (const campo of meta.campos) {
        if (campo.virtual) {
            continue;
        }

        const input = campos[campo.c];
        let valor = campo.t === "senha" ? input.value : input.value.trim();

        if (campo.t === "email") {
            valor = valor.toLowerCase();
        }

        if (campo.obr && valor === "") {
            const mensagem = campo.t === "email"
                ? "O email não pode ficar vazio."
                : "O " + campo.r.toLowerCase() + " não pode ficar vazio.";
            return { erro: mensagem };
        }

        if (campo.t === "inteiro" && valor !== "") {
            if (!/^-?\d+$/.test(valor)) {
                return { erro: "Digite apenas números inteiros." };
            }
            valor = parseInt(valor, 10);
        }

        if (campo.t === "inteiro" && campo.obr && valor === "") {
            return { erro: "Digite apenas números inteiros." };
        }

        valores[campo.c] = valor;
    }

    return { valores };
}

function submeterFormulario(area, campos, idEdicao) {
    const meta = AREAS[area];
    const lido = lerCampos(area, campos);

    if (lido.erro) {
        estado.aviso = { texto: lido.erro, tipo: "erro" };
        render();
        return;
    }

    const valores = lido.valores;

    if (typeof meta.calcular === "function") {
        meta.calcular(valores);
    }

    if (idEdicao !== null) {
        const registo = dados[area].find((r) => Number(r.id) === idEdicao);

        if (!registo) {
            estado.aviso = { texto: "Esse ID não existe.", tipo: "erro" };
            irPara("lista", { edicao: null });
            return;
        }

        Object.assign(registo, valores);

        if (!meta.semData && !registo.data) {
            registo.data = agora();
        }

        estado.aviso = { texto: "Registo atualizado com sucesso.", tipo: "ok" };
    } else {
        const novo = Object.assign({ id: proximoId(dados[area]) }, valores);

        if (!meta.semData) {
            novo.data = agora();
        }

        dados[area].push(novo);
        estado.aviso = { texto: meta.sucesso(novo), tipo: "ok" };
    }

    guardarDados();
    estado.edicao = null;
    irPara("lista", { edicao: null });
}

// ---------------------------------------------------------------------------
// Jogos - pedra, papel e tesoura
// ---------------------------------------------------------------------------

const OPCOES_JOGO = ["pedra", "papel", "tesoura"];

function resultadoJogo(jogador, adversario) {
    if (jogador === adversario) {
        return "empate";
    }

    if (
        (jogador === "pedra" && adversario === "tesoura") ||
        (jogador === "papel" && adversario === "pedra") ||
        (jogador === "tesoura" && adversario === "papel")
    ) {
        return "venceu";
    }

    return "perdeu";
}

function calcularPlacar() {
    const placar = { vitorias: 0, derrotas: 0, empates: 0 };

    for (const partida of dados.jogo) {
        for (const adversario of [partida.ia, partida.bot]) {
            const r = resultadoJogo(partida.pessoa, adversario);
            if (r === "venceu") {
                placar.vitorias++;
            } else if (r === "perdeu") {
                placar.derrotas++;
            } else {
                placar.empates++;
            }
        }
    }

    placar.total = placar.vitorias + placar.derrotas + placar.empates;
    return placar;
}

function jogar(escolha) {
    const ia = OPCOES_JOGO[Math.floor(Math.random() * OPCOES_JOGO.length)];
    const bot = OPCOES_JOGO[Math.floor(Math.random() * OPCOES_JOGO.length)];

    const partida = { pessoa: escolha, ia, bot };
    dados.jogo.push(partida);
    guardarDados();

    estado.resultadoJogo = {
        partida,
        contraIa: resultadoJogo(escolha, ia),
        contraBot: resultadoJogo(escolha, bot),
    };

    render();
}

function zerarJogo() {
    if (dados.jogo.length === 0) {
        estado.aviso = { texto: "O histórico já está vazio.", tipo: "erro" };
        render();
        return;
    }

    if (!window.confirm(`Isto vai apagar ${dados.jogo.length} partida(s) e o placar. Continuar?`)) {
        return;
    }

    dados.jogo = [];
    guardarDados();
    estado.resultadoJogo = null;
    estado.aviso = { texto: "Placar e histórico apagados.", tipo: "ok" };
    render();
}

function vistaJogo() {
    const placar = calcularPlacar();

    // Placar
    const cPlacar = cartao("Placar");
    const placarEl = el("div", "placar");

    const linhas = [
        ["Vitórias", placar.vitorias],
        ["Derrotas", placar.derrotas],
        ["Empates", placar.empates],
        ["Total", placar.total],
    ];

    for (const [rotulo, numero] of linhas) {
        const caixa = el("div", "caixa");
        caixa.appendChild(el("span", null, rotulo));
        caixa.appendChild(el("span", "numero", numero));
        placarEl.appendChild(caixa);
    }

    if (placar.total > 0) {
        const caixa = el("div", "caixa");
        caixa.appendChild(el("span", null, "Aproveitamento"));
        caixa.appendChild(el("span", "numero", Math.round((placar.vitorias / placar.total) * 100) + "%"));
        placarEl.appendChild(caixa);
    }

    cPlacar.appendChild(placarEl);
    app.appendChild(cPlacar);

    // Jogar
    const cJogar = cartao("Jogar pedra, papel e tesoura");
    const opcoes = el("div", "opcoes-jogo");

    for (const escolha of OPCOES_JOGO) {
        opcoes.appendChild(botao(escolha, "secundario", () => {
            limparAviso();
            jogar(escolha);
        }, { jogada: escolha }));
    }

    cJogar.appendChild(opcoes);

    if (estado.resultadoJogo) {
        const { partida, contraIa, contraBot } = estado.resultadoJogo;

        const resultado = el("div", "resultado-jogo");
        const colunas = [
            ["Você", partida.pessoa],
            ["IA", partida.ia],
            ["Bot", partida.bot],
        ];

        for (const [quem, jogada] of colunas) {
            const caixa = el("div", "caixa");
            caixa.appendChild(el("div", "quem", quem));
            caixa.appendChild(el("div", "jogada", jogada));
            resultado.appendChild(caixa);
        }

        cJogar.appendChild(resultado);

        const veredicto = el("div", "veredicto");
        const linhaIa = el("div");
        linhaIa.appendChild(el("span", null, "Contra a IA: você "));
        linhaIa.appendChild(el("span", contraIa, contraIa + "."));
        const linhaBot = el("div");
        linhaBot.appendChild(el("span", null, "Contra o bot: você "));
        linhaBot.appendChild(el("span", contraBot, contraBot + "."));
        veredicto.appendChild(linhaIa);
        veredicto.appendChild(linhaBot);
        cJogar.appendChild(veredicto);
    }

    app.appendChild(cJogar);

    // Historico
    const cHist = cartao("Partidas registadas");

    if (dados.jogo.length === 0) {
        cHist.appendChild(el("div", "vazio", "Nenhuma partida registada."));
    } else {
        const lista = el("ul", "registos historico");

        dados.jogo.forEach((partida, indice) => {
            const item = el("li");
            item.appendChild(el("span", "ordem", indice + 1 + "."));
            item.appendChild(el("span", null,
                `Você: ${partida.pessoa} | IA: ${partida.ia} | Bot: ${partida.bot}`));
            lista.appendChild(item);
        });

        cHist.appendChild(lista);
        cHist.appendChild(el("p", "contagem-lista", dados.jogo.length + " partida(s)."));
    }

    const linha = el("div", "linha-botoes");
    linha.appendChild(botao("Zerar placar", "perigo", zerarJogo, { acao: "zerar" }));
    cHist.appendChild(linha);
    app.appendChild(cHist);
}

// ---------------------------------------------------------------------------
// Backup
// ---------------------------------------------------------------------------

function exportarTudo() {
    const conteudo = JSON.stringify(
        Object.assign({ versao: 1, exportado: agora() }, dados),
        null,
        2
    );

    const ficheiro = new Blob([conteudo], { type: "application/json" });
    const endereco = URL.createObjectURL(ficheiro);
    const link = document.createElement("a");
    const hoje = new Date().toISOString().slice(0, 10);

    link.href = endereco;
    link.download = "pukka-" + hoje + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(endereco), 1000);
    estado.aviso = { texto: "Ficheiro exportado.", tipo: "ok" };
    render();
}

function escolherImportacao() {
    const campo = document.getElementById("campo-ficheiro");
    if (campo) {
        campo.click();
    }
}

function importarFicheiro(evento) {
    const ficheiro = evento.target.files && evento.target.files[0];

    if (!ficheiro) {
        return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {
        let lido;

        try {
            lido = JSON.parse(String(leitor.result));
        } catch (erro) {
            estado.aviso = { texto: "O ficheiro não é um JSON válido.", tipo: "erro" };
            render();
            return;
        }

        // Aceita tambem o kgf1.json antigo (lista de partidas).
        if (Array.isArray(lido)) {
            const partidas = lido.filter((p) => p && p.pessoa && p.ia && p.bot);
            if (partidas.length === 0) {
                estado.aviso = { texto: "Não encontrei dados válidos no ficheiro.", tipo: "erro" };
                render();
                return;
            }
            lido = { jogo: partidas };
        }

        if (!lido || typeof lido !== "object") {
            estado.aviso = { texto: "O ficheiro não tem o formato esperado.", tipo: "erro" };
            render();
            return;
        }

        if (!window.confirm("Substituir todos os dados atuais pelos do ficheiro?")) {
            return;
        }

        const base = dadosVazios();
        let importados = 0;

        for (const chave of Object.keys(base)) {
            if (Array.isArray(lido[chave])) {
                base[chave] = lido[chave].filter((r) => r && typeof r === "object");
                importados += base[chave].length;
            }
        }

        dados = base;
        guardarDados();
        estado.aviso = { texto: importados + " registo(s) importado(s).", tipo: "ok" };
        estado.vista = "inicio";
        render();
    };

    leitor.onerror = () => {
        estado.aviso = { texto: "Não foi possível ler o ficheiro.", tipo: "erro" };
        render();
    };

    leitor.readAsText(ficheiro);
    evento.target.value = "";
}

// ---------------------------------------------------------------------------
// Nuvem (Supabase) - prototipo
// ---------------------------------------------------------------------------

const CHAVE_NUVEM = "pukka-nuvem";
const SUPABASE_CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js";

let nuvem = {
    cliente: null,
    biblioteca: null,
    utilizador: null,
    email: lerNuvemGuardada().email || "",
    auto: lerNuvemGuardada().auto === true,
    ultima: lerNuvemGuardada().ultima || null,
    ocupado: false,
    erro: null,
    aviso: null,
    conflito: false,
};

function lerNuvemGuardada() {
    try {
        const lido = JSON.parse(localStorage.getItem(CHAVE_NUVEM) || "{}");
        return lido && typeof lido === "object" ? lido : {};
    } catch (erro) {
        return {};
    }
}

function guardarNuvemGuardada() {
    try {
        localStorage.setItem(CHAVE_NUVEM, JSON.stringify({
            email: nuvem.email,
            auto: nuvem.auto,
            ultima: nuvem.ultima,
        }));
    } catch (erro) {
        // ignorar
    }
}

function nuvemConfig() {
    const cfg = window.PUKKA_NUVEM_CONFIG;

    if (!cfg || typeof cfg.url !== "string" || typeof cfg.anonKey !== "string") {
        return null;
    }

    const url = cfg.url.trim().replace(/\/+$/, "");
    const anonKey = cfg.anonKey.trim();

    if (!/^https?:\/\/\S+$/i.test(url) || anonKey.length < 20) {
        return null;
    }

    return { url, anonKey };
}

function nuvemLigada() {
    return !!(nuvem.cliente && nuvem.utilizador);
}

function totalDeDados(lido) {
    const normalizado = normalizarDados(lido);
    return Object.keys(normalizado).reduce((soma, chave) => soma + normalizado[chave].length, 0);
}

function formatarDataNuvem(iso) {
    try {
        const data = new Date(iso);
        if (isNaN(data.getTime())) return "";
        return data.toLocaleString("pt-PT", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch (erro) {
        return "";
    }
}

function traduzirErroNuvem(texto) {
    const t = String(texto || "").toLowerCase();

    if (t.includes("invalid login credentials")) return "Email ou senha incorretos.";
    if (t.includes("user already registered")) return "Este email já tem conta. Use Entrar.";
    if (t.includes("email not confirmed")) return "Confirme o email antes de entrar.";
    if (t.includes("password should be at least")) return "A senha é demasiado curta.";
    if (t.includes("failed to fetch") || t.includes("networkerror")) return "Sem ligação à nuvem.";
    if (t.includes("relation") && t.includes("does not exist")) {
        return "Falta a tabela pukka_dados. Execute o supabase-schema.sql.";
    }
    if (t.includes("row-level security") || t.includes("rls")) {
        return "As permissões do Supabase bloquearam o pedido. Reveja as políticas RLS.";
    }

    return texto || "Erro na nuvem.";
}

function carregarBibliotecaNuvem() {
    if (window.supabase && typeof window.supabase.createClient === "function") {
        return Promise.resolve(window.supabase);
    }

    if (nuvem.biblioteca) {
        return nuvem.biblioteca;
    }

    nuvem.biblioteca = new Promise((resolver, rejeitar) => {
        const script = document.createElement("script");
        script.src = SUPABASE_CDN;
        script.async = true;
        script.onload = () => {
            if (window.supabase && typeof window.supabase.createClient === "function") {
                resolver(window.supabase);
            } else {
                rejeitar(new Error("A biblioteca do Supabase não carregou."));
            }
        };
        script.onerror = () => rejeitar(new Error("Sem internet para carregar o Supabase."));
        document.head.appendChild(script);
    });

    return nuvem.biblioteca;
}

async function iniciarClienteNuvem() {
    if (nuvem.cliente) {
        return nuvem.cliente;
    }

    const cfg = nuvemConfig();
    if (!cfg) {
        throw new Error("A nuvem ainda não está configurada. Preencha o config.js.");
    }

    const biblioteca = await carregarBibliotecaNuvem();

    nuvem.cliente = biblioteca.createClient(cfg.url, cfg.anonKey, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
        },
    });

    return nuvem.cliente;
}

async function empurrarDados() {
    const carimbo = new Date().toISOString();

    const resposta = await nuvem.cliente
        .from("pukka_dados")
        .upsert({
            user_id: nuvem.utilizador.id,
            dados,
            atualizado_em: carimbo,
        }, { onConflict: "user_id" });

    if (resposta.error) {
        throw new Error(traduzirErroNuvem(resposta.error.message));
    }

    nuvem.ultima = carimbo;
    nuvem.conflito = false;
    guardarNuvemGuardada();

    return carimbo;
}

function aplicarDadosNuvem(lido, carimbo) {
    dados = normalizarDados(lido);
    localStorage.setItem(CHAVE, JSON.stringify(dados));

    nuvem.conflito = false;
    nuvem.ultima = carimbo || new Date().toISOString();
    guardarNuvemGuardada();
}

async function nuvemDepoisDeEntrar() {
    const resposta = await nuvem.cliente
        .from("pukka_dados")
        .select("dados, atualizado_em")
        .eq("user_id", nuvem.utilizador.id)
        .maybeSingle();

    if (resposta.error) {
        throw new Error(traduzirErroNuvem(resposta.error.message));
    }

    const linha = resposta.data;
    const locais = totalRegistos();
    const naNuvem = linha ? totalDeDados(linha.dados) : 0;

    if (!linha || naNuvem === 0) {
        nuvem.auto = true;
        guardarNuvemGuardada();

        if (locais > 0) {
            await empurrarDados();
            nuvem.aviso = "Conta ligada. Dados deste dispositivo enviados para a nuvem.";
        } else {
            nuvem.aviso = "Conta ligada. Ainda não há dados guardados na nuvem.";
        }
        return;
    }

    if (locais === 0) {
        aplicarDadosNuvem(linha.dados, linha.atualizado_em);
        nuvem.auto = true;
        guardarNuvemGuardada();
        nuvem.aviso = "Conta ligada. Dados descarregados da nuvem.";
        return;
    }

    nuvem.conflito = true;
    nuvem.auto = false;
    guardarNuvemGuardada();
    nuvem.aviso = "A nuvem e este dispositivo têm dados. Escolha o que manter.";
}

async function nuvemEntrar(emailValor, senhaValor, criar) {
    if (nuvem.ocupado) {
        return;
    }

    nuvem.ocupado = true;
    nuvem.erro = null;
    nuvem.aviso = null;
    render();

    try {
        const credenciais = {
            email: String(emailValor || "").trim(),
            password: String(senhaValor || ""),
        };

        if (!credenciais.email.includes("@") || credenciais.password.length < 6) {
            throw new Error("Indique um email válido e uma senha com pelo menos 6 caracteres.");
        }

        nuvem.email = credenciais.email;
        guardarNuvemGuardada();

        const cliente = await iniciarClienteNuvem();
        const resposta = criar
            ? await cliente.auth.signUp(credenciais)
            : await cliente.auth.signInWithPassword(credenciais);

        if (resposta.error) {
            throw new Error(traduzirErroNuvem(resposta.error.message));
        }

        const sessao = resposta.data && resposta.data.session;

        if (!sessao) {
            nuvem.aviso = "Conta criada. Confirme o email e depois volte a entrar.";
            return;
        }

        nuvem.utilizador = sessao.user || (resposta.data && resposta.data.user);
        nuvem.email = credenciais.email;
        guardarNuvemGuardada();

        await nuvemDepoisDeEntrar();
    } catch (erro) {
        nuvem.erro = erro && erro.message ? erro.message : "Não foi possível ligar à nuvem.";
    } finally {
        nuvem.ocupado = false;
        render();
    }
}

async function nuvemEnviar(comAviso) {
    if (!nuvemLigada() || nuvem.ocupado) {
        return;
    }

    const mostrar = comAviso !== false;

    nuvem.ocupado = true;
    nuvem.erro = null;

    if (mostrar) {
        nuvem.aviso = "A enviar para a nuvem...";
        render();
    }

    try {
        await empurrarDados();
        nuvem.auto = true;
        guardarNuvemGuardada();

        if (mostrar) {
            nuvem.aviso = "Dados enviados para a nuvem.";
        }
    } catch (erro) {
        if (mostrar) {
            nuvem.erro = erro.message;
            nuvem.aviso = null;
        }
    } finally {
        nuvem.ocupado = false;
        if (mostrar) {
            render();
        }
    }
}

async function nuvemEnviarSilencioso() {
    if (!nuvemLigada() || !nuvem.auto || nuvem.conflito || nuvem.ocupado) {
        return;
    }

    try {
        await empurrarDados();
    } catch (erro) {
        // sem rede: tenta outra vez na proxima alteracao
    }
}

let temporizadorNuvem = null;

function agendarEnvioNuvem() {
    if (!nuvemLigada() || !nuvem.auto || nuvem.conflito) {
        return;
    }

    clearTimeout(temporizadorNuvem);
    temporizadorNuvem = setTimeout(nuvemEnviarSilencioso, 1500);
}

async function nuvemDescarregar() {
    if (!nuvemLigada() || nuvem.ocupado) {
        return;
    }

    nuvem.ocupado = true;
    nuvem.erro = null;
    render();

    try {
        const resposta = await nuvem.cliente
            .from("pukka_dados")
            .select("dados, atualizado_em")
            .eq("user_id", nuvem.utilizador.id)
            .maybeSingle();

        if (resposta.error) {
            throw new Error(traduzirErroNuvem(resposta.error.message));
        }

        if (!resposta.data) {
            throw new Error("A nuvem ainda não tem dados guardados.");
        }

        if (!window.confirm("Substituir os dados deste dispositivo pelos da nuvem?")) {
            return;
        }

        aplicarDadosNuvem(resposta.data.dados, resposta.data.atualizado_em);
        nuvem.auto = true;
        guardarNuvemGuardada();
        nuvem.aviso = "Dados descarregados da nuvem.";
    } catch (erro) {
        nuvem.erro = erro.message;
    } finally {
        nuvem.ocupado = false;
        render();
    }
}

async function nuvemSair() {
    if (nuvem.ocupado) {
        return;
    }

    if (!window.confirm("Terminar a sessão na nuvem? Os dados locais ficam neste dispositivo.")) {
        return;
    }

    nuvem.ocupado = true;
    render();

    try {
        if (nuvem.cliente) {
            await nuvem.cliente.auth.signOut();
        }
    } catch (erro) {
        // sair localmente mesmo assim
    }

    nuvem.utilizador = null;
    nuvem.auto = false;
    nuvem.conflito = false;
    nuvem.erro = null;
    nuvem.aviso = "Sessão terminada. Os dados locais continuam neste dispositivo.";
    guardarNuvemGuardada();
    nuvem.ocupado = false;
    render();
}

async function nuvemRestaurarSessao() {
    const guardado = lerNuvemGuardada();

    if (!nuvemConfig() || !guardado.email) {
        return;
    }

    try {
        const cliente = await iniciarClienteNuvem();
        const resposta = await cliente.auth.getSession();
        const sessao = resposta.data && resposta.data.session;

        if (!sessao || !sessao.user) {
            return;
        }

        nuvem.utilizador = sessao.user;
        nuvem.email = sessao.user.email || guardado.email;
        nuvem.auto = guardado.auto === true;
        guardarNuvemGuardada();

        if (!estado.bloqueado && estado.vista === "inicio") {
            render();
        }
    } catch (erro) {
        // sem internet ou biblioteca indisponivel: segue offline
    }
}

function cartaoNuvem() {
    const c = cartao("Nuvem · Supabase");

    if (!nuvemConfig()) {
        c.appendChild(el("p", "nuvem-nota",
            "Protótipo pronto, mas ainda sem credenciais. Crie um projeto no Supabase, " +
            "execute o supabase-schema.sql e preencha o config.js com o URL e a chave anon."));
        c.appendChild(el("p", "nuvem-nota fraco",
            "Até lá, tudo continua local e o PIN funciona como antes."));
        return c;
    }

    if (nuvem.aviso) {
        c.appendChild(el("div", "aviso ok nuvem-aviso", nuvem.aviso));
    }

    if (nuvem.erro) {
        c.appendChild(el("div", "aviso erro nuvem-aviso", nuvem.erro));
    }

    if (!nuvemLigada()) {
        c.appendChild(el("p", "nuvem-nota",
            "Entre para guardar uma cópia na nuvem e sincronizar entre dispositivos. " +
            "A senha da nuvem é diferente do PIN local."));

        const email = el("input");
        email.id = "nuvem-email";
        email.type = "email";
        email.autocomplete = "email";
        email.placeholder = "voce@exemplo.com";
        email.value = nuvem.email || "";

        const senha = el("input");
        senha.id = "nuvem-senha";
        senha.type = "password";
        senha.autocomplete = "current-password";
        senha.placeholder = "mínimo 6 caracteres";

        c.appendChild(comRotulo("Email", email));
        c.appendChild(email);
        c.appendChild(comRotulo("Senha", senha));
        c.appendChild(senha);

        if (nuvem.ocupado) {
            c.appendChild(el("p", "nuvem-estado", "A ligar à nuvem..."));
        }

        const form = el("form");
        form.id = "form-nuvem";

        const linha = el("div", "linha-botoes");
        linha.appendChild(botaoSubmeter(nuvem.ocupado ? "A entrar..." : "Entrar", null, "nuvem-entrar"));

        const criar = el("button", "secundario", "Criar conta");
        criar.type = "button";
        criar.dataset.acao = "nuvem-criar";
        criar.addEventListener("click", () => nuvemEntrar(email.value, senha.value, true));
        linha.appendChild(criar);

        form.appendChild(linha);
        form.addEventListener("submit", (evento) => {
            evento.preventDefault();
            nuvemEntrar(email.value, senha.value, false);
        });
        c.appendChild(form);

        c.appendChild(el("p", "nuvem-nota fraco",
            "A chave anon do Supabase é pública; cada conta só acede aos próprios dados."));

        return c;
    }

    c.appendChild(el("p", "nuvem-email", "Ligado como " + nuvem.email));

    let estadoTexto = nuvem.auto
        ? "Sincronização automática ligada."
        : "Sincronização automática desligada.";

    if (nuvem.conflito) {
        estadoTexto = "A nuvem e este dispositivo têm dados diferentes. Escolha o que manter.";
    }

    c.appendChild(el("p", "nuvem-estado", estadoTexto));

    if (nuvem.ultima) {
        c.appendChild(el("p", "nuvem-nota",
            "Última sincronização: " + formatarDataNuvem(nuvem.ultima)));
    }

    if (nuvem.ocupado) {
        c.appendChild(el("p", "nuvem-estado", "A processar..."));
    }

    const linha = el("div", "linha-botoes");
    linha.appendChild(botao(
        nuvem.conflito ? "Manter este dispositivo" : "Enviar",
        "secundario",
        () => nuvemEnviar(true),
        { acao: "nuvem-enviar" }
    ));
    linha.appendChild(botao(
        nuvem.conflito ? "Usar a nuvem" : "Descarregar",
        "secundario",
        nuvemDescarregar,
        { acao: "nuvem-descarregar" }
    ));
    c.appendChild(linha);

    const linhaSair = el("div", "linha-botoes");
    linhaSair.appendChild(botao("Sair da conta", "perigo", nuvemSair, { acao: "nuvem-sair" }));
    c.appendChild(linhaSair);

    c.appendChild(el("p", "nuvem-nota fraco",
        "A sincronização envia o bloco completo de dados. O PIN local nunca é enviado."));

    return c;
}

// ---------------------------------------------------------------------------
// Fundo matrix
// ---------------------------------------------------------------------------

const canvasMatriz = document.getElementById("fundo-matriz");
const ctxMatriz = canvasMatriz && canvasMatriz.getContext ? canvasMatriz.getContext("2d") : null;
const botaoMatriz = document.getElementById("botao-matriz");
const GLIFOS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789";

let colunasMatriz = [];
let animacaoMatriz = null;
let ultimoPasso = 0;
let matrizAtiva = false;
let medidas = { largura: 0, altura: 0, passo: 16 };

function matrizPreferida() {
    const guardado = localStorage.getItem(CHAVE_MATRIZ);
    if (guardado === "0") return false;
    if (guardado === "1") return true;

    const reduzir = window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    return !(reduzir && reduzir.matches);
}

function novoGlifo() {
    return GLIFOS[Math.floor(Math.random() * GLIFOS.length)];
}

function paletaMatriz() {
    if (temaAtual === "vermelho") {
        return {
            base: "#050506",
            rastro: "rgba(5, 5, 6, 0.16)",
            inicio: "rgba(255, 43, 43, 0)",
            meio: "rgba(255, 43, 43, 0.30)",
            fim: "rgba(255, 43, 43, 0.85)",
            glifo: "#ffd9d9",
        };
    }

    return {
        base: "#040805",
        rastro: "rgba(4, 8, 5, 0.16)",
        inicio: "rgba(57, 255, 106, 0)",
        meio: "rgba(57, 255, 106, 0.34)",
        fim: "rgba(57, 255, 106, 0.90)",
        glifo: "#e2ffe9",
    };
}

function criarColuna(x, abaixo) {
    return {
        x,
        y: abaixo ? -Math.random() * 260 : Math.random() * (medidas.altura || 800),
        comprimento: 60 + Math.random() * 160,
        velocidade: 1.6 + Math.random() * 3.8,
        glifo: novoGlifo(),
    };
}

function prepararMatriz() {
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    const densidade = Math.min(window.devicePixelRatio || 1, 2);

    canvasMatriz.width = Math.floor(largura * densidade);
    canvasMatriz.height = Math.floor(altura * densidade);
    canvasMatriz.style.width = largura + "px";
    canvasMatriz.style.height = altura + "px";

    ctxMatriz.setTransform(densidade, 0, 0, densidade, 0, 0);

    const passo = largura < 480 ? 12 : 14;
    const total = Math.ceil(largura / passo);

    medidas = { largura, altura, passo };
    colunasMatriz = Array.from(
        { length: total },
        (_, indice) => criarColuna(indice * passo + passo / 2, false)
    );

    ctxMatriz.fillStyle = paletaMatriz().base;
    ctxMatriz.fillRect(0, 0, largura, altura);
}

function desenharMatriz(agoraMs) {
    if (!matrizAtiva) {
        return;
    }

    animacaoMatriz = window.requestAnimationFrame(desenharMatriz);

    if (agoraMs - ultimoPasso < 45) {
        return;
    }

    ultimoPasso = agoraMs;

    const { largura, altura, passo } = medidas;
    const paleta = paletaMatriz();

    ctxMatriz.fillStyle = paleta.rastro;
    ctxMatriz.fillRect(0, 0, largura, altura);

    ctxMatriz.lineCap = "round";
    ctxMatriz.textAlign = "center";
    ctxMatriz.textBaseline = "middle";
    ctxMatriz.font = passo + "px monospace";

    for (const coluna of colunasMatriz) {
        const inicio = coluna.y - coluna.comprimento;

        const gradiente = ctxMatriz.createLinearGradient(0, inicio, 0, coluna.y);
        gradiente.addColorStop(0, paleta.inicio);
        gradiente.addColorStop(0.7, paleta.meio);
        gradiente.addColorStop(1, paleta.fim);

        ctxMatriz.strokeStyle = gradiente;
        ctxMatriz.lineWidth = Math.max(1.5, passo * 0.20);
        ctxMatriz.beginPath();
        ctxMatriz.moveTo(coluna.x, inicio);
        ctxMatriz.lineTo(coluna.x, coluna.y);
        ctxMatriz.stroke();

        ctxMatriz.fillStyle = paleta.glifo;
        ctxMatriz.fillText(coluna.glifo, coluna.x, coluna.y);

        coluna.y += coluna.velocidade;

        if (inicio > altura + 40) {
            const nova = criarColuna(coluna.x, true);
            coluna.y = nova.y;
            coluna.comprimento = nova.comprimento;
            coluna.velocidade = nova.velocidade;
            coluna.glifo = novoGlifo();
        }
    }
}

function ligarMatriz() {
    if (!ctxMatriz) return;

    prepararMatriz();
    matrizAtiva = true;
    ultimoPasso = 0;
    animacaoMatriz = window.requestAnimationFrame(desenharMatriz);

    botaoMatriz.setAttribute("aria-pressed", "true");
    botaoMatriz.textContent = "MATRIX";
}

function desligarMatriz() {
    matrizAtiva = false;

    if (animacaoMatriz) {
        window.cancelAnimationFrame(animacaoMatriz);
        animacaoMatriz = null;
    }

    if (ctxMatriz) {
        ctxMatriz.clearRect(0, 0, medidas.largura, medidas.altura);
    }

    botaoMatriz.setAttribute("aria-pressed", "false");
    botaoMatriz.textContent = "MATRIX OFF";
}

if (ctxMatriz && botaoMatriz) {
    if (matrizPreferida()) {
        ligarMatriz();
    } else {
        desligarMatriz();
    }

    botaoMatriz.addEventListener("click", () => {
        if (matrizAtiva) {
            desligarMatriz();
            localStorage.setItem(CHAVE_MATRIZ, "0");
        } else {
            ligarMatriz();
            localStorage.setItem(CHAVE_MATRIZ, "1");
        }
    });

    let redimensionar = null;
    window.addEventListener("resize", () => {
        clearTimeout(redimensionar);
        redimensionar = setTimeout(() => {
            if (matrizAtiva) prepararMatriz();
        }, 250);
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            if (animacaoMatriz) {
                window.cancelAnimationFrame(animacaoMatriz);
                animacaoMatriz = null;
            }
        } else if (matrizAtiva) {
            ultimoPasso = 0;
            animacaoMatriz = window.requestAnimationFrame(desenharMatriz);
        }
    });
}

// ---------------------------------------------------------------------------
// Efeito de toque
// ---------------------------------------------------------------------------

function criarOnda(evento) {
    const alvo = evento.target;
    if (!alvo || typeof alvo.closest !== "function") return;

    const alvoBotao = alvo.closest("button");
    if (!alvoBotao || alvoBotao.disabled) return;

    const caixa = alvoBotao.getBoundingClientRect
        ? alvoBotao.getBoundingClientRect()
        : { left: 0, top: 0, width: 0, height: 0 };

    const x = (typeof evento.clientX === "number" ? evento.clientX : caixa.left + caixa.width / 2) - caixa.left;
    const y = (typeof evento.clientY === "number" ? evento.clientY : caixa.top + caixa.height / 2) - caixa.top;
    const tamanho = Math.max(caixa.width, caixa.height, 44) * 2.4;

    const onda = document.createElement("span");
    onda.className = "ripple";
    onda.style.width = tamanho + "px";
    onda.style.height = tamanho + "px";
    onda.style.left = x + "px";
    onda.style.top = y + "px";

    alvoBotao.appendChild(onda);

    const remover = () => {
        if (onda.parentNode) onda.parentNode.removeChild(onda);
    };

    onda.addEventListener("animationend", remover, { once: true });
    setTimeout(remover, 700);
}

document.addEventListener("click", criarOnda);

// ---------------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------------

botaoVoltar.addEventListener("click", voltar);
render();

// Restaura a sessao da nuvem (se ja houve login neste dispositivo).
nuvemRestaurarSessao();

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
}
