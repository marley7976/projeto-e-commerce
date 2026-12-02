const API_URL = "produtos.json";
const LIMITE_PRODUTOS = 20;

const CATALOGO_BACKUP = [
    { id: 1, nome: "Camisa Internacional I 2026", clube: "Internacional", cat: "grenal", preco: 349.90, imagem: "imagens/inter-1.png" },
    { id: 2, nome: "Camisa Internacional II 2026", clube: "Internacional", cat: "grenal", preco: 329.90, imagem: "imagens/inter-2.png" },
    { id: 3, nome: "Camisa Grêmio I 2026", clube: "Grêmio", cat: "grenal", preco: 349.90, imagem: "imagens/gremio-1.png" },
    { id: 4, nome: "Camisa Grêmio II 2026", clube: "Grêmio", cat: "grenal", preco: 329.90, imagem: "imagens/gremio-2.png" },
    { id: 5, nome: "Camisa Flamengo I 2026", clube: "Flamengo", cat: "brasil", preco: 339.90, imagem: "imagens/flamengo-1.png" },
    { id: 6, nome: "Camisa Palmeiras I 2026", clube: "Palmeiras", cat: "brasil", preco: 339.90, imagem: "imagens/palmeiras-1.png" },
    { id: 7, nome: "Camisa Real Madrid I 2026", clube: "Real Madrid", cat: "europa", preco: 399.90, imagem: "imagens/real-madrid-1.png" },
    { id: 8, nome: "Camisa Barcelona I 2026", clube: "Barcelona", cat: "europa", preco: 399.90, imagem: "imagens/barcelona-1.png" }
];

let produtos = [];
let produtoSelecionado = null;
let tamanhoSelecionado = "M";
let codigoPixAtual = "";
let instanciaModal = null;

function formatarBRL(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function obterCarrinho() {
    return JSON.parse(localStorage.getItem("carrinho_bahstore") || "[]");
}

function salvarCarrinho(lista) {
    localStorage.setItem("carrinho_bahstore", JSON.stringify(lista));
    atualizarBadgesCarrinho();
}

function atualizarBadgesCarrinho() {
    const total = obterCarrinho().reduce((acc, item) => acc + item.qtd, 0);
    const badgeModal = document.getElementById("modal-qtd-carrinho");
    const badgeTopo = document.getElementById("qtd-carrinho");
    if (badgeModal) badgeModal.textContent = total;
    if (badgeTopo) badgeTopo.textContent = total;
}

async function iniciarVitrine() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error();
        const dados = await res.json();
        produtos = dados.produtos || dados;
    } catch {
        produtos = CATALOGO_BACKUP;
    }
    renderizarVitrine();
    atualizarBadgesCarrinho();
}

function renderizarVitrine() {
    const container = document.getElementById("lista-produtos");
    if (!container) return;

    const termo = (document.getElementById("input-busca")?.value || "").toLowerCase();
    const filtrados = produtos
        .filter(p => p.nome.toLowerCase().includes(termo) || p.clube.toLowerCase().includes(termo))
        .slice(0, LIMITE_PRODUTOS);

    let html = "";
    for (let i = 0; i < filtrados.length; i++) {
        const p = filtrados[i];
        html +=
            '<div class="col-12 col-sm-6 col-md-4 col-lg-3">' +
                '<div class="card card-produto h-100 shadow-sm">' +
                    '<div class="card-img-wrapper">' +
                        '<img src="' + p.imagem + '" class="img-camisa" alt="' + p.nome + '">' +
                    '</div>' +
                    '<div class="card-body d-flex flex-column">' +
                        '<small class="text-muted">' + p.clube + '</small>' +
                        '<h6 class="fw-bold">' + p.nome + '</h6>' +
                        '<div class="mt-auto">' +
                            '<div class="preco-atual">' + formatarBRL(p.preco) + '</div>' +
                            '<small class="text-muted d-block mb-2">10x de ' + formatarBRL(p.preco / 10) + ' sem juros</small>' +
                            '<button class="btn btn-success w-100 btn-sm fw-bold" onclick="abrirModalCompra(' + p.id + ')">Comprar / QR Pix</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }
    container.innerHTML = html;
}

// ====== Etapa 8: Modal + API goQR.me + 3 Botões ======
function abrirModalCompra(id) {
    produtoSelecionado = produtos.find(p => p.id === id);
    if (!produtoSelecionado) return;

    tamanhoSelecionado = "M";
    document.querySelectorAll("#modal-tamanhos button").forEach(b => {
        b.classList.toggle("active", b.textContent === "M");
    });

    document.getElementById("modal-img").src = produtoSelecionado.imagem;
    document.getElementById("modal-nome").textContent = produtoSelecionado.nome;
    document.getElementById("modal-preco").textContent = formatarBRL(produtoSelecionado.preco);
    document.getElementById("feedback-modal").textContent = "";

    atualizarQRCodePix();
    atualizarBadgesCarrinho();

    const modalEl = document.getElementById("modalCompra");
    instanciaModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    instanciaModal.show();
}

function escolherTamModal(botao, tam) {
    tamanhoSelecionado = tam;
    document.querySelectorAll("#modal-tamanhos button").forEach(b => b.classList.remove("active"));
    botao.classList.add("active");
    atualizarQRCodePix();
}

function atualizarQRCodePix() {
    if (!produtoSelecionado) return;
    const valorPix = (produtoSelecionado.preco * 0.90).toFixed(2);
    codigoPixAtual = "PIX-BAHSTORE-" + produtoSelecionado.id + "-" + tamanhoSelecionado + "-R$" + valorPix;

    // API oficial goQR.me
    const urlQR = "https://qrserver.com" + encodeURIComponent(codigoPixAtual);
    document.getElementById("modal-qrcode").src = urlQR;
    document.getElementById("modal-pix-valor").textContent = "Valor no Pix: " + formatarBRL(Number(valorPix));
}

function copiarPix() {
    navigator.clipboard?.writeText(codigoPixAtual);
    document.getElementById("feedback-modal").textContent = "📋 Código Pix copiado para a área de transferência!";
}

// Botão 1: Adicionar ao Carrinho (salva no localStorage)
function adicionarViaModal() {
    if (!produtoSelecionado) return;
    const lista = obterCarrinho();
    const existente = lista.find(i => i.id === produtoSelecionado.id && i.tamanho === tamanhoSelecionado);

    if (existente) {
        existente.qtd += 1;
    } else {
        lista.push({
            id: produtoSelecionado.id,
            nome: produtoSelecionado.nome + " (" + tamanhoSelecionado + ")",
            preco: produtoSelecionado.preco,
            img: produtoSelecionado.imagem,
            tamanho: tamanhoSelecionado,
            qtd: 1
        });
    }

    salvarCarrinho(lista);
    document.getElementById("feedback-modal").textContent =
        "✅ " + produtoSelecionado.nome + " (Tam. " + tamanhoSelecionado + ") salva no carrinho!";
}

// Botão 2: Continuar Comprando (fecha o modal e foca na busca para próxima camisa)
function continuarComprando() {
    if (instanciaModal) instanciaModal.hide();
    const busca = document.getElementById("input-busca");
    if (busca) busca.focus();
}

// Botão 3: Finalizar Compra (salva no carrinho e redireciona para o checkout/carrinho.html)
function finalizarCompraModal() {
    const lista = obterCarrinho();
    if (lista.length === 0 && produtoSelecionado) {
        adicionarViaModal();
    }
    window.location.href = "carrinho.html";
}

document.getElementById("form-busca")?.addEventListener("submit", function (e) {
    e.preventDefault();
    renderizarVitrine();
});
document.getElementById("input-busca")?.addEventListener("input", renderizarVitrine);

iniciarVitrine();
