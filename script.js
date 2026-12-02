// =========================================================================
// BAH STORE — script.js (Etapa 8: modal de compra + carrinho + QR Code Pix)
// =========================================================================

// ---------- Configurações ----------
const CHAVE_CARRINHO = "bahStoreCarrinho";            // chave do localStorage
const META_FRETE = 299;                                // frete grátis acima de R$ 299
const DESCONTO_PIX = 0.10;                             // 10% OFF no Pix
const TEMPO_PIX = 15 * 60;                             // validade do Pix: 15 minutos
const LIMITE_PRODUTOS = 20;
const QTD_MAXIMA = 10;
const API_QRCODE = "https://api.qrserver.com/v1/create-qr-code/"; // API do goQR.me

// ---------- Catálogo ----------
const CATALOGO = [
    { id: 1, nome: "Camisa Grêmio Tricolor 2026", descricao: "Manto oficial tricolor com tecnologia Dry-Fit e escudo bordado.", categoria: "brasil", preco: 289.90, imagem: "imagens/gremio-1.png.jpg" },
    { id: 2, nome: "Camisa Internacional I 2026", descricao: "Camisa oficial colorada, tecido leve e respirável para o torcedor.", categoria: "brasil", preco: 289.90, imagem: "imagens/inter-1.png.jpg" },
    { id: 3, nome: "Camisa Flamengo I 2026", descricao: "O manto rubro-negro tradicional com listras horizontais e detalhes em ouro.", categoria: "brasil", preco: 299.90, imagem: "imagens/flamengo-1.png.jpg" },
    { id: 4, nome: "Camisa Palmeiras I 2026", descricao: "Camisa oficial alviverde com acabamento premium e gola estilizada.", categoria: "brasil", preco: 289.90, imagem: "imagens/palmeiras-1.png.jpg" },
    { id: 5, nome: "Camisa Real Madrid Home 2026", descricao: "Manto merengue branco clássico com detalhes dourados nas mangas.", categoria: "europa", preco: 349.90, imagem: "imagens/real-madrid-1.jpg" },
    { id: 6, nome: "Camisa Barcelona Home 2026", descricao: "Uniforme principal blaugrana com tecido tecnológico de alta performance.", categoria: "europa", preco: 349.90, imagem: "imagens/barcelona-1.jpg" },
    { id: 7, nome: "Camisa Seleção Brasil Amarela", descricao: "A tradicional amarelinha da Seleção Brasileira para torcer pelo hexa.", categoria: "selecoes", preco: 359.90, imagem: "imagens/seleção.jpg.jpg" },
    { id: 8, nome: "Camisa Seleção Argentina", descricao: "Manto albiceleste com as três estrelas bordadas no peito.", categoria: "selecoes", preco: 359.90, imagem: "imagens/seleçãoargentina.jpg" }
];

const NOMES_CATEGORIAS = {
    brasil: "Clubes Brasileiros",
    europa: "Times Europeus",
    selecoes: "Seleções"
};

const IMAGEM_PADRAO = "imagens/bahmantoqueetri.jpg"; // aparece se alguma foto não carregar

// ---------- Utilitários ----------
const $ = (id) => document.getElementById(id);

function formatarBRL(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function buscarProduto(id) {
    return CATALOGO.find((p) => p.id === id);
}

// Monta a URL da API do goQR.me que devolve a imagem do QR Code
function urlQrCode(texto, tamanho = 200) {
    return API_QRCODE + "?size=" + tamanho + "x" + tamanho + "&margin=8&data=" + encodeURIComponent(texto);
}

function copiarTexto(texto) {
    const aviso = () => mostrarToast("📋 Código Pix copiado!");
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(aviso).catch(aviso);
    } else {
        aviso();
    }
}

// Aviso rápido (toast) com botão de ação opcional
function mostrarToast(mensagem, textoAcao, funcaoAcao) {
    const area = $("area-toasts");
    if (!area || typeof bootstrap === "undefined") return;

    const el = document.createElement("div");
    el.className = "toast align-items-center text-bg-dark border-0";
    el.setAttribute("role", "alert");
    el.innerHTML =
        '<div class="d-flex">' +
            '<div class="toast-body"></div>' +
            '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar"></button>' +
        '</div>';

    const corpo = el.querySelector(".toast-body");
    corpo.textContent = mensagem;

    if (textoAcao && funcaoAcao) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btn btn-warning btn-sm ms-2 fw-bold";
        botao.textContent = textoAcao;
        botao.addEventListener("click", () => {
            funcaoAcao();
            bootstrap.Toast.getOrCreateInstance(el).hide();
        });
        corpo.appendChild(botao);
    }

    area.appendChild(el);
    el.addEventListener("hidden.bs.toast", () => el.remove());
    new bootstrap.Toast(el, { delay: 5000 }).show();
}

// Fecha um modal e só executa a próxima ação quando ele terminar de fechar
function trocarModal(idModal, aposFechar) {
    const el = $(idModal);
    if (!el || !el.classList.contains("show")) {
        aposFechar();
        return;
    }
    el.addEventListener("hidden.bs.modal", aposFechar, { once: true });
    bootstrap.Modal.getInstance(el).hide();
}

function rolarParaVitrine() {
    const area = $("area-produtos");
    if (area) area.scrollIntoView({ behavior: "smooth", block: "start" });
}

// =========================================================================
// 1. VITRINE: busca, categorias e cards
// =========================================================================
let termoAtual = "";
let categoriaAtual = "";

function cardHTML(p) {
    const precoPix = p.preco * (1 - DESCONTO_PIX);
    return (
        '<div class="col-12 col-sm-6 col-lg-3 mb-4 fade-in-card">' +
            '<div class="product-card mx-auto position-relative">' +
                '<span class="badge bg-danger position-absolute top-0 end-0 m-2 shadow-sm">OFICIAL 2026</span>' +
                '<img src="' + p.imagem + '" alt="' + p.nome + '" class="product-image" ' +
                     'onerror="this.onerror=null;this.src=\'' + IMAGEM_PADRAO + '\'">' +
                '<div class="product-info">' +
                    '<h3 class="product-title">' + p.nome + '</h3>' +
                    '<p class="product-description">' + p.descricao + '</p>' +
                    '<div class="product-price">' + formatarBRL(p.preco) + '</div>' +
                    '<small class="text-muted d-block mb-2">ou ' + formatarBRL(precoPix) + ' no Pix</small>' +
                    '<button type="button" class="btn-buy" data-comprar="' + p.id + '">Comprar Agora</button>' +
                '</div>' +
            '</div>' +
        '</div>'
    );
}

function renderizarVitrine() {
    const container = $("lista-produtos");
    if (!container) return;

    const termo = termoAtual.toLowerCase();
    const filtrados = CATALOGO
        .filter((p) => !categoriaAtual || p.categoria === categoriaAtual)
        .filter((p) => !termo || (p.nome + " " + p.descricao).toLowerCase().includes(termo))
        .slice(0, LIMITE_PRODUTOS);

    container.innerHTML = "";

    if (filtrados.length === 0) {
        const col = document.createElement("div");
        col.className = "col-12 text-center py-5";
        const texto = document.createElement("p");
        texto.className = "text-muted fs-5";
        texto.textContent = "😕 Nenhuma camisa encontrada" + (termoAtual ? ' para "' + termoAtual + '"' : "") + ".";
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btn btn-outline-success rounded-pill px-4";
        botao.textContent = "Ver todas as camisas";
        botao.addEventListener("click", limparFiltros);
        col.append(texto, botao);
        container.appendChild(col);
        return;
    }

    container.innerHTML = filtrados.map(cardHTML).join("");
}

function marcarCategoriaAtiva(categoria) {
    document.querySelectorAll(".btn-category").forEach((b) => {
        b.classList.toggle("active", b.dataset.category === categoria);
    });
}

function limparFiltros() {
    termoAtual = "";
    categoriaAtual = "";
    const input = $("input-busca");
    if (input) input.value = "";
    marcarCategoriaAtiva("");
    renderizarVitrine();
}

function carregarCategorias() {
    const container = $("lista-categorias");
    if (!container) return;

    let html = '<button type="button" class="btn-category active" data-category="">Todas as Camisas</button>';
    Object.keys(NOMES_CATEGORIAS).forEach((chave) => {
        html += '<button type="button" class="btn-category" data-category="' + chave + '">' + NOMES_CATEGORIAS[chave] + "</button>";
    });
    container.innerHTML = html;

    container.addEventListener("click", (e) => {
        const botao = e.target.closest(".btn-category");
        if (!botao) return;
        categoriaAtual = botao.dataset.category;
        termoAtual = "";
        const input = $("input-busca");
        if (input) input.value = "";
        marcarCategoriaAtiva(categoriaAtual);
        renderizarVitrine();
    });
}

function iniciarBusca() {
    const form = $("form-busca");
    const input = $("input-busca");

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            termoAtual = input.value.trim();
            categoriaAtual = "";
            marcarCategoriaAtiva("");
            renderizarVitrine();
        });
    }

    if (input) {
        // busca em tempo real enquanto digita
        input.addEventListener("input", () => {
            termoAtual = input.value.trim();
            categoriaAtual = "";
            marcarCategoriaAtiva(termoAtual ? null : "");
            renderizarVitrine();
        });
    }

    const lista = $("lista-produtos");
    if (lista) {
        lista.addEventListener("click", (e) => {
            const botao = e.target.closest("[data-comprar]");
            if (botao) abrirModalCompra(Number(botao.dataset.comprar));
        });
    }
}

// =========================================================================
// 2. CARRINHO (localStorage)
// Guardamos só { id, tamanho, qtd }. Nome, foto e preço vêm sempre do catálogo.
// =========================================================================
function lerCarrinho() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_CARRINHO));
        if (!Array.isArray(dados)) return [];
        return dados.filter((i) => buscarProduto(i.id) && i.qtd > 0);
    } catch (erro) {
        return [];
    }
}

function gravarCarrinho(lista) {
    try {
        localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(lista));
    } catch (erro) {
        mostrarToast("⚠️ Não foi possível salvar o carrinho neste navegador.");
    }
    renderizarCarrinho();
}

function totaisCarrinho() {
    const lista = lerCarrinho();
    const subtotal = lista.reduce((acc, i) => acc + buscarProduto(i.id).preco * i.qtd, 0);
    const quantidade = lista.reduce((acc, i) => acc + i.qtd, 0);
    return { lista, subtotal, quantidade, pix: subtotal * (1 - DESCONTO_PIX) };
}

function adicionarAoCarrinho(id, tamanho, qtd) {
    const lista = lerCarrinho();
    const existente = lista.find((i) => i.id === id && i.tamanho === tamanho);
    if (existente) {
        existente.qtd = Math.min(existente.qtd + qtd, QTD_MAXIMA);
    } else {
        lista.push({ id: id, tamanho: tamanho, qtd: Math.min(qtd, QTD_MAXIMA) });
    }
    gravarCarrinho(lista);
    animarBadge();
}

function alterarQtdItem(id, tamanho, delta) {
    const lista = lerCarrinho();
    const item = lista.find((i) => i.id === id && i.tamanho === tamanho);
    if (!item) return;
    item.qtd = Math.min(item.qtd + delta, QTD_MAXIMA);
    gravarCarrinho(lista.filter((i) => i.qtd > 0));
}

function removerItem(id, tamanho) {
    gravarCarrinho(lerCarrinho().filter((i) => !(i.id === id && i.tamanho === tamanho)));
}

function atualizarBadges() {
    const { quantidade } = totaisCarrinho();
    const badgeTopo = $("qtd-carrinho");
    const badgeModal = $("modal-qtd-carrinho");
    if (badgeTopo) badgeTopo.textContent = quantidade;
    if (badgeModal) badgeModal.textContent = quantidade;
}

function animarBadge() {
    const badge = $("qtd-carrinho");
    if (!badge) return;
    badge.classList.remove("bump");
    void badge.offsetWidth; // reinicia a animação
    badge.classList.add("bump");
}

// Termômetro de frete grátis
function atualizarBarraFrete(subtotal) {
    const barra = $("barra-frete");
    const texto = $("texto-frete");
    if (!barra || !texto) return;

    barra.style.width = Math.min((subtotal / META_FRETE) * 100, 100) + "%";
    if (subtotal === 0) {
        texto.textContent = "Adicione camisas e ganhe frete grátis acima de " + formatarBRL(META_FRETE) + ".";
    } else if (subtotal >= META_FRETE) {
        texto.textContent = "🎉 Parabéns! Você ganhou FRETE GRÁTIS para todo o RS e Brasil!";
    } else {
        texto.textContent = "Faltam " + formatarBRL(META_FRETE - subtotal) + " para você ganhar Frete Grátis!";
    }
}

function renderizarCarrinho() {
    atualizarBadges();

    const container = $("lista-carrinho");
    if (!container) return; // páginas sem carrinho (ex.: contato.html)

    // qualquer mudança nos itens invalida o Pix gerado antes
    pararTimerPix();
    $("area-qrcode").classList.add("d-none");

    const { lista, subtotal, pix } = totaisCarrinho();
    if (lista.length > 0) $("area-sucesso").classList.add("d-none");

    if (lista.length === 0) {
        container.innerHTML = '<p class="text-center text-muted my-4">Seu carrinho está vazio. Escolha seu manto! ⚽</p>';
    } else {
        container.innerHTML = lista.map((item) => {
            const p = buscarProduto(item.id);
            return (
                '<div class="item-carrinho">' +
                    '<img src="' + p.imagem + '" alt="' + p.nome + '" onerror="this.onerror=null;this.src=\'' + IMAGEM_PADRAO + '\'">' +
                    '<div class="item-info">' +
                        '<strong>' + p.nome + '</strong>' +
                        '<small class="text-muted d-block">Tam. ' + item.tamanho + ' &bull; ' + formatarBRL(p.preco) + ' cada</small>' +
                        '<small class="fw-bold text-success">' + formatarBRL(p.preco * item.qtd) + '</small>' +
                    '</div>' +
                    '<div class="qtd-controle qtd-controle-sm">' +
                        '<button type="button" data-acao="menos" data-id="' + item.id + '" data-tam="' + item.tamanho + '" aria-label="Diminuir">−</button>' +
                        '<span>' + item.qtd + '</span>' +
                        '<button type="button" data-acao="mais" data-id="' + item.id + '" data-tam="' + item.tamanho + '" aria-label="Aumentar">+</button>' +
                    '</div>' +
                    '<button type="button" class="btn-remover" data-acao="remover" data-id="' + item.id + '" data-tam="' + item.tamanho + '" aria-label="Remover item">🗑</button>' +
                '</div>'
            );
        }).join("");
    }

    $("valor-subtotal").textContent = formatarBRL(subtotal);
    $("valor-pix").textContent = formatarBRL(pix);
    $("btn-finalizar").disabled = lista.length === 0;
    $("btn-limpar").disabled = lista.length === 0;
    atualizarBarraFrete(subtotal);
}

function abrirCarrinho(irParaPagamento) {
    const el = $("modalCarrinho");
    if (!el) return;
    renderizarCarrinho();
    bootstrap.Modal.getOrCreateInstance(el).show();
    if (irParaPagamento && lerCarrinho().length > 0) gerarPix();
}

// =========================================================================
// 3. PIX COM QR CODE (API goQR.me) + temporizador
// =========================================================================
const pedido = { numero: "", codigo: "", valor: 0 };
let timerPix = null;
let pixExpirado = false;

function pararTimerPix() {
    if (timerPix) clearInterval(timerPix);
    timerPix = null;
}

function iniciarTimerPix() {
    pararTimerPix();
    pixExpirado = false;
    let restante = TEMPO_PIX;
    const rotulo = $("pix-timer");
    const imagem = $("img-qrcode");
    imagem.classList.remove("qr-expirado");

    const tick = () => {
        if (restante <= 0) {
            pararTimerPix();
            pixExpirado = true;
            imagem.classList.add("qr-expirado");
            rotulo.textContent = "⌛ Pix expirado. Clique em “Finalizar Compra” para gerar outro.";
            return;
        }
        const min = String(Math.floor(restante / 60)).padStart(2, "0");
        const seg = String(restante % 60).padStart(2, "0");
        rotulo.textContent = "⏱ Pix válido por " + min + ":" + seg;
        restante--;
    };

    tick();
    timerPix = setInterval(tick, 1000);
}

function gerarPix() {
    const { lista, pix } = totaisCarrinho();
    if (lista.length === 0) {
        mostrarToast("Seu carrinho está vazio. Adicione uma camisa primeiro!");
        return;
    }

    pedido.numero = String(Date.now()).slice(-6);
    pedido.valor = pix;
    pedido.codigo = "PIX|BAH STORE|PEDIDO " + pedido.numero + "|TOTAL R$ " + pix.toFixed(2);

    $("img-qrcode").src = urlQrCode(pedido.codigo, 220);
    $("pix-pedido").textContent = "Pedido #" + pedido.numero;
    $("pix-total").textContent = formatarBRL(pix);
    $("area-qrcode").classList.remove("d-none");
    iniciarTimerPix();
    $("area-qrcode").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function confirmarPagamento() {
    if (!pedido.numero || pixExpirado) {
        mostrarToast("Este Pix expirou. Gere um novo para continuar.");
        return;
    }
    const numero = pedido.numero;
    const valor = formatarBRL(pedido.valor);

    gravarCarrinho([]); // esvazia o carrinho (localStorage) após a compra
    pedido.numero = "";

    $("sucesso-texto").textContent = "Pedido #" + numero + " confirmado! Total pago no Pix: " + valor + ". Obrigado, torcedor! 💚";
    $("area-sucesso").classList.remove("d-none");
}

// =========================================================================
// 4. MODAL DE COMPRA
// =========================================================================
const compra = { produto: null, tamanho: "M", qtd: 1, codigoPix: "", ultimaAdicao: null };

function chaveSelecao() {
    return compra.produto.id + "|" + compra.tamanho + "|" + compra.qtd;
}

function abrirModalCompra(id) {
    const produto = buscarProduto(id);
    const el = $("modalCompra");
    if (!produto || !el) return;

    compra.produto = produto;
    compra.tamanho = "M";
    compra.qtd = 1;
    compra.ultimaAdicao = null;

    const img = $("modal-img");
    img.onerror = () => { img.onerror = null; img.src = IMAGEM_PADRAO; };
    img.src = produto.imagem;
    img.alt = produto.nome;
    $("modal-nome").textContent = produto.nome;
    $("modal-descricao").textContent = produto.descricao;
    $("feedback-modal").textContent = "";

    atualizarModalCompra();
    bootstrap.Modal.getOrCreateInstance(el).show();
}

function atualizarModalCompra() {
    const { produto, tamanho, qtd } = compra;
    if (!produto) return;

    const total = produto.preco * qtd;
    const totalPix = total * (1 - DESCONTO_PIX);

    $("modal-preco").textContent = formatarBRL(produto.preco);
    $("modal-qtd").textContent = qtd;

    document.querySelectorAll("#modal-tamanhos button").forEach((b) => {
        const ativo = b.dataset.tam === tamanho;
        b.classList.toggle("active", ativo);
        b.setAttribute("aria-pressed", ativo);
    });

    compra.codigoPix = "PIX|BAH STORE|" + produto.nome + "|TAM " + tamanho + "|QTD " + qtd + "|TOTAL R$ " + totalPix.toFixed(2);
    $("modal-qrcode").src = urlQrCode(compra.codigoPix, 180);
    $("modal-pix-valor").textContent = "Total no Pix: " + formatarBRL(totalPix);
    $("modal-parcelado").textContent = "ou " + formatarBRL(total) + " em até 10x de " + formatarBRL(total / 10) + " sem juros";
    atualizarBadges();
}

// Botão 1: Adicionar ao Carrinho (salva no localStorage + feedback)
function adicionarViaModal() {
    if (!compra.produto) return;
    adicionarAoCarrinho(compra.produto.id, compra.tamanho, compra.qtd);
    compra.ultimaAdicao = chaveSelecao();
    $("feedback-modal").textContent =
        "✅ " + compra.qtd + "x " + compra.produto.nome + " (Tam. " + compra.tamanho + ") no carrinho!";
}

// Botão 2: Continuar Comprando (fecha, volta à vitrine e sugere outra camisa)
function continuarComprando() {
    const atual = compra.produto;
    let sugestao = null;
    if (atual) {
        const mesmaCategoria = CATALOGO.filter((p) => p.id !== atual.id && p.categoria === atual.categoria);
        const candidatos = mesmaCategoria.length ? mesmaCategoria : CATALOGO.filter((p) => p.id !== atual.id);
        sugestao = candidatos[Math.floor(Math.random() * candidatos.length)];
    }

    trocarModal("modalCompra", () => {
        rolarParaVitrine();
        if (sugestao) {
            mostrarToast("👀 Que tal levar também: " + sugestao.nome + "?", "Ver", () => abrirModalCompra(sugestao.id));
        }
    });
}

// Botão 3: Finalizar Compra (garante o item no carrinho e abre o checkout com Pix)
function finalizarCompraModal() {
    if (compra.produto && compra.ultimaAdicao !== chaveSelecao()) {
        adicionarAoCarrinho(compra.produto.id, compra.tamanho, compra.qtd);
        compra.ultimaAdicao = chaveSelecao();
    }
    trocarModal("modalCompra", () => abrirCarrinho(true));
}

// =========================================================================
// 5. EVENTOS
// =========================================================================
function iniciarEventosModais() {
    // --- modal de compra ---
    const tamanhos = $("modal-tamanhos");
    if (tamanhos) {
        tamanhos.addEventListener("click", (e) => {
            const botao = e.target.closest("button[data-tam]");
            if (!botao) return;
            compra.tamanho = botao.dataset.tam;
            atualizarModalCompra();
        });
    }

    const menos = $("modal-menos");
    const mais = $("modal-mais");
    if (menos) menos.addEventListener("click", () => { compra.qtd = Math.max(1, compra.qtd - 1); atualizarModalCompra(); });
    if (mais) mais.addEventListener("click", () => { compra.qtd = Math.min(QTD_MAXIMA, compra.qtd + 1); atualizarModalCompra(); });

    const btnAdicionar = $("btn-adicionar-modal");
    const btnContinuarModal = $("btn-continuar-modal");
    const btnFinalizarModal = $("btn-finalizar-modal");
    const btnCopiarModal = $("btn-copiar-pix-modal");
    if (btnAdicionar) btnAdicionar.addEventListener("click", adicionarViaModal);
    if (btnContinuarModal) btnContinuarModal.addEventListener("click", continuarComprando);
    if (btnFinalizarModal) btnFinalizarModal.addEventListener("click", finalizarCompraModal);
    if (btnCopiarModal) btnCopiarModal.addEventListener("click", () => copiarTexto(compra.codigoPix));

    // --- modal do carrinho ---
    const lista = $("lista-carrinho");
    if (lista) {
        lista.addEventListener("click", (e) => {
            const botao = e.target.closest("[data-acao]");
            if (!botao) return;
            const id = Number(botao.dataset.id);
            const tam = botao.dataset.tam;
            if (botao.dataset.acao === "mais") alterarQtdItem(id, tam, 1);
            if (botao.dataset.acao === "menos") alterarQtdItem(id, tam, -1);
            if (botao.dataset.acao === "remover") removerItem(id, tam);
        });
    }

    const btnFinalizar = $("btn-finalizar");
    const btnLimpar = $("btn-limpar");
    const btnContinuar = $("btn-continuar");
    const btnCopiar = $("btn-copiar-pix");
    const btnConfirmar = $("btn-confirmar-pix");
    if (btnFinalizar) btnFinalizar.addEventListener("click", gerarPix);
    if (btnLimpar) btnLimpar.addEventListener("click", () => gravarCarrinho([]));
    if (btnContinuar) btnContinuar.addEventListener("click", () => trocarModal("modalCarrinho", rolarParaVitrine));
    if (btnCopiar) btnCopiar.addEventListener("click", () => copiarTexto(pedido.codigo));
    if (btnConfirmar) btnConfirmar.addEventListener("click", confirmarPagamento);

    const modalCarrinho = $("modalCarrinho");
    if (modalCarrinho) {
        modalCarrinho.addEventListener("hidden.bs.modal", () => {
            pararTimerPix();
            $("area-qrcode").classList.add("d-none");
            $("area-sucesso").classList.add("d-none");
        });
    }

    // qualquer botão/link com data-abrir-carrinho abre o carrinho
    document.querySelectorAll("[data-abrir-carrinho]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.preventDefault();
            abrirCarrinho(false);
        });
    });

    // mantém o carrinho sincronizado se o site estiver aberto em outra aba
    window.addEventListener("storage", (e) => {
        if (e.key === CHAVE_CARRINHO) renderizarCarrinho();
    });
}

// =========================================================================
// 6. INICIALIZAÇÃO
// =========================================================================
carregarCategorias();
iniciarBusca();
renderizarVitrine();
iniciarEventosModais();
renderizarCarrinho();

// =========================================================================
// 7. LÓGICA DA PÁGINA DEDICADA DE CARRINHO (carrinho.html)
// =========================================================================
let codigoPixPaginaAtual = "";

function obterDadosCarrinhoCompat() {
    // Lê tanto a chave nova quanto a anterior para garantir compatibilidade total
    const bruto = localStorage.getItem(typeof CHAVE_CARRINHO !== "undefined" ? CHAVE_CARRINHO : "carrinho_bahstore")
               || localStorage.getItem("carrinho_bahstore")
               || "[]";
    try {
        const lista = JSON.parse(bruto);
        return Array.isArray(lista) ? lista : [];
    } catch {
        return [];
    }
}

function salvarDadosCarrinhoCompat(lista) {
    const chave = typeof CHAVE_CARRINHO !== "undefined" ? CHAVE_CARRINHO : "carrinho_bahstore";
    localStorage.setItem(chave, JSON.stringify(lista));
    renderizarPaginaCarrinho();
    if (typeof atualizarBadges === "function") atualizarBadges();
}

function renderizarPaginaCarrinho() {
    const container = document.getElementById("itens-carrinho");
    if (!container) return; // Só executa na página carrinho.html

    const lista = obterDadosCarrinhoCompat();
    const btnEsvaziar = document.getElementById("btn-esvaziar-pagina");
    const btnFinalizar = document.getElementById("btn-finalizar-pedido");
    const areaQr = document.getElementById("area-qrcode-pagina");
    if (areaQr) areaQr.classList.add("d-none");

    if (lista.length === 0) {
        container.innerHTML = `
            <div class="card border-0 shadow-sm p-5 text-center">
                <h4 class="text-muted mb-3">😕 Seu carrinho está vazio</h4>
                <p class="text-muted mb-4">Explore nossa vitrine e escolha o manto do seu time!</p>
                <div>
                    <a href="index.html" class="btn btn-success px-4 fw-bold">Ir para a Loja</a>
                </div>
            </div>`;
        if (btnEsvaziar) btnEsvaziar.classList.add("d-none");
        if (btnFinalizar) btnFinalizar.disabled = true;
        atualizarTotaisPaginaCarrinho(0);
        return;
    }

    if (btnEsvaziar) btnEsvaziar.classList.remove("d-none");
    if (btnFinalizar) btnFinalizar.disabled = false;

    let subtotal = 0;

    container.innerHTML = lista.map((item, index) => {
        // Busca detalhes no catálogo se o item tiver apenas { id, tamanho, qtd }
        const prodCatalogo = (typeof buscarProduto === "function") ? buscarProduto(item.id) : null;
        const nome = prodCatalogo ? prodCatalogo.nome : (item.nome || "Camisa Oficial");
        const preco = prodCatalogo ? prodCatalogo.preco : Number(item.preco || 0);
        const imagem = prodCatalogo ? prodCatalogo.imagem : (item.img || item.imagem || "imagens/bahstore.jpg.jpg");
        const tamanho = item.tamanho || "M";
        const totalItem = preco * item.qtd;
        subtotal += totalItem;

        return `
            <div class="card border-0 shadow-sm p-3">
                <div class="row align-items-center g-3">
                    <div class="col-3 col-md-2 text-center">
                        <img src="${imagem}" alt="${nome}" class="img-fluid rounded" style="max-height: 85px; object-fit: contain;">
                    </div>
                    <div class="col-9 col-md-5">
                        <h6 class="fw-bold mb-1">${nome}</h6>
                        <span class="badge bg-dark">Tamanho: ${tamanho}</span>
                        <div class="text-muted small mt-1">Unitário: ${preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</div>
                    </div>
                    <div class="col-6 col-md-3 d-flex align-items-center justify-content-md-center gap-2">
                        <button class="btn btn-outline-dark btn-sm fw-bold" onclick="mudarQtdPagina(${index}, -1)">−</button>
                        <span class="fw-bold px-2">${item.qtd}</span>
                        <button class="btn btn-outline-dark btn-sm fw-bold" onclick="mudarQtdPagina(${index}, 1)">+</button>
                    </div>
                    <div class="col-6 col-md-2 text-end">
                        <div class="fw-bold text-success mb-1">${totalItem.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</div>
                        <button class="btn btn-link text-danger btn-sm p-0 text-decoration-none" onclick="removerItemPagina(${index})">Remover</button>
                    </div>
                </div>
            </div>`;
    }).join("");

    atualizarTotaisPaginaCarrinho(subtotal);
}

function atualizarTotaisPaginaCarrinho(subtotal) {
    const metaFrete = 299;
    const totalPix = subtotal * 0.90;

    const elSubtotal = document.getElementById("subtotal-pagina");
    const elTotal = document.getElementById("total-carrinho");
    const elFreteValor = document.getElementById("frete-valor-pagina");
    const elBarra = document.getElementById("barra-frete-pagina");
    const elTextoFrete = document.getElementById("texto-frete-pagina");

    if (elSubtotal) elSubtotal.textContent = subtotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    if (elTotal) elTotal.textContent = totalPix.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    const pct = Math.min((subtotal / metaFrete) * 100, 100);
    if (elBarra) elBarra.style.width = `${pct}%`;

    if (subtotal === 0) {
        if (elTextoFrete) elTextoFrete.textContent = "Adicione camisas para calcular o frete grátis.";
        if (elFreteValor) elFreteValor.textContent = "—";
    } else if (subtotal >= metaFrete) {
        if (elTextoFrete) elTextoFrete.textContent = "🎉 Parabéns! Você ganhou FRETE GRÁTIS!";
        if (elFreteValor) elFreteValor.textContent = "GRÁTIS";
    } else {
        const falta = (metaFrete - subtotal).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
        if (elTextoFrete) elTextoFrete.textContent = `Faltam ${falta} para você ganhar Frete Grátis!`;
        if (elFreteValor) elFreteValor.textContent = "R$ 19,90";
    }
}

function mudarQtdPagina(index, delta) {
    const lista = obterDadosCarrinhoCompat();
    if (!lista[index]) return;
    lista[index].qtd += delta;
    if (lista[index].qtd <= 0) lista.splice(index, 1);
    salvarDadosCarrinhoCompat(lista);
}

function removerItemPagina(index) {
    const lista = obterDadosCarrinhoCompat();
    lista.splice(index, 1);
    salvarDadosCarrinhoCompat(lista);
}

function esvaziarCarrinhoPagina() {
    salvarDadosCarrinhoCompat([]);
}

function gerarPixPagina() {
    const lista = obterDadosCarrinhoCompat();
    if (lista.length === 0) return;

    const subtotal = lista.reduce((acc, item) => {
        const prod = (typeof buscarProduto === "function") ? buscarProduto(item.id) : null;
        const preco = prod ? prod.preco : Number(item.preco || 0);
        return acc + preco * item.qtd;
    }, 0);

    const totalPix = (subtotal * 0.90).toFixed(2);
    codigoPixPaginaAtual = `PIX-BAHSTORE-CARRINHO-R$${totalPix}`;

    const imgQr = document.getElementById("img-qrcode-pagina");
    const areaQr = document.getElementById("area-qrcode-pagina");

    if (imgQr) {
        imgQr.src = `https://qrserver.com{encodeURIComponent(codigoPixPaginaAtual)}`;
    }
    if (areaQr) areaQr.classList.remove("d-none");
}

function copiarPixPagina() {
    if (navigator.clipboard && codigoPixPaginaAtual) {
        navigator.clipboard.writeText(codigoPixPaginaAtual);
        alert("📋 Código Pix copiado com sucesso!");
    }
}

function confirmarCompraPagina() {
    alert("🎉 Pagamento Pix confirmado! Seu pedido na Bah Store foi realizado com sucesso.");
    esvaziarCarrinhoPagina();
}

document.addEventListener("DOMContentLoaded", renderizarPaginaCarrinho);
