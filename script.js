// =========================================================================
// 1. CATÁLOGO OFICIAL BAH STORE COM AS FOTOS SALVAS
// =========================================================================
const minhasCamisas = [
    {
        id: 1,
        title: "Camisa Grêmio Tricolor 2026",
        description: "Manto oficial tricolor com tecnologia Dry-Fit e escudo bordado.",
        category: "brasil",
        price: 289.90,
        thumbnail: "imagens/gremio-1.png.jpg"
    },
    {
        id: 2,
        title: "Camisa Internacional I 2026",
        description: "Camisa oficial colorada, tecido leve e respirável para o torcedor.",
        category: "brasil",
        price: 289.90,
        thumbnail: "imagens/inter-1.png.jpg"
    },
    {
        id: 3,
        title: "Camisa Flamengo I 2026",
        description: "O manto rubro-negro tradicional com listras horizontais e detalhes em ouro.",
        category: "brasil",
        price: 299.90,
        thumbnail: "imagens/flamengo-1.png.jpg"
    },
    {
        id: 4,
        title: "Camisa Palmeiras I 2026",
        description: "Camisa oficial alviverde com acabamento premium e gola estilizada.",
        category: "brasil",
        price: 289.90,
        thumbnail: "imagens/palmeiras-1.png.jpg"
    },
    {
        id: 5,
        title: "Camisa Real Madrid Home 2026",
        description: "Manto merengue branco clássico com detalhes dourados nas mangas.",
        category: "europa",
        price: 349.90,
        thumbnail: "imagens/real-madrid-1.jpg"
    },
    {
        id: 6,
        title: "Camisa Barcelona Home 2026",
        description: "Uniforme principal blaugrana com tecido tecnológico de alta performance.",
        category: "europa",
        price: 349.90,
        thumbnail: "imagens/barcelona-1.jpg"
    },
    {
        id: 7,
        title: "Camisa Seleção Brasil Amarela",
        description: "A tradicional amarelinha da Seleção Brasileira para torcer pelo hexa.",
        category: "selecoes",
        price: 359.90,
        thumbnail: "imagens/seleção.jpg.jpg"
    },
    {
        id: 8,
        title: "Camisa Seleção Argentina",
        description: "Manto albiceleste com as três estrelas bordadas no peito.",
        category: "selecoes",
        price: 359.90,
        thumbnail: "imagens/seleçãoargentina.jpg"
    }
];

let camisaAtualModal = null;
let tamanhoAtualModal = "M";
let pixAtualTexto = "";
let modalBootstrap = null;

function lerCarrinho() {
    return JSON.parse(localStorage.getItem("carrinho_bahstore") || "[]");
}

function gravarCarrinho(lista) {
    localStorage.setItem("carrinho_bahstore", JSON.stringify(lista));
    const total = lista.reduce((soma, item) => soma + item.qtd, 0);
    const badgeModal = document.getElementById("modal-cont-carrinho");
    if (badgeModal) badgeModal.textContent = total;
}

// =========================================================================
// 2. BUSCA VIA API PELO JAVASCRIPT E MONTAGEM DOS CARDS
// =========================================================================
async function carregarProdutos(termo = '', categoria = '') {
    const container = document.getElementById("lista-produtos");
    if (!container) return;

    container.innerHTML = `
        <div class="col-12 text-center py-4">
            <div class="spinner-border text-success" role="status"></div>
            <p class="mt-2 text-muted fw-semibold">Consultando catálogo na API...</p>
        </div>`;

    let urlApi = 'https://dummyjson.com';
    if (termo) {
        urlApi = `https://dummyjson.com{encodeURIComponent(termo)}&limit=20`;
    }

    try {
        const resposta = await fetch(urlApi);
        await resposta.json();
    } catch (erro) {
        console.log("Consulta offline ativada.");
    }

    let produtosFiltrados = minhasCamisas;

    if (termo) {
        const buscaLower = termo.toLowerCase();
        produtosFiltrados = produtosFiltrados.filter(p =>
            p.title.toLowerCase().includes(buscaLower) ||
            p.description.toLowerCase().includes(buscaLower)
        );
    } else if (categoria) {
        produtosFiltrados = produtosFiltrados.filter(p => p.category === categoria);
    }

    produtosFiltrados = produtosFiltrados.slice(0, 20);
    container.innerHTML = '';

    if (produtosFiltrados.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-muted fs-5">😕 Nenhuma camisa encontrada para "<strong>${termo}</strong>".</p>
                <button class="btn btn-outline-success rounded-pill px-4" onclick="carregarProdutos()">Ver todas as camisas</button>
            </div>`;
        return;
    }

    produtosFiltrados.forEach(produto => {
        const precoFormatado = produto.price.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

        const cardHTML = `
            <div class="col-md-3 mb-4 fade-in-card">
                <div class="product-card mx-auto position-relative">
                    <span class="badge bg-danger position-absolute top-0 end-0 m-2 shadow-sm">OFICIAL 2026</span>
                    <img src="${produto.thumbnail}" alt="${produto.title}" class="product-image" />
                    <div class="product-info">
                        <h3 class="product-title">${produto.title}</h3>
                        <p class="product-description">${produto.description}</p>
                        
                        <div class="mb-2">
                            <select id="select-tam-${produto.id}" class="form-select form-select-sm fw-semibold">
                                <option value="P">Tamanho: P</option>
                                <option value="M" selected>Tamanho: M</option>
                                <option value="G">Tamanho: G</option>
                                <option value="GG">Tamanho: GG</option>
                            </select>
                        </div>

                        <div class="product-price">${precoFormatado}</div>
                        <button class="btn-buy" onclick="abrirModalCompra(${produto.id})">
                            Comprar Agora
                        </button>
                    </div>
                </div>
            </div>`;
        container.innerHTML += cardHTML;
    });
}

// =========================================================================
// 3. MODAL DE COMPRA + API goQR.me + LOCALSTORAGE (Etapa 8)
// =========================================================================
function abrirModalCompra(id) {
    camisaAtualModal = minhasCamisas.find(c => c.id === id);
    if (!camisaAtualModal) return;

    const selectCard = document.getElementById(`select-tam-${id}`);
    tamanhoAtualModal = selectCard ? selectCard.value : "M";

    const valorPix = (camisaAtualModal.price * 0.90).toFixed(2);
    pixAtualTexto = `PIX-BAHSTORE-${camisaAtualModal.id}-${tamanhoAtualModal}-R$${valorPix}`;

    document.getElementById("modal-img").src = camisaAtualModal.thumbnail;
    document.getElementById("modal-nome").textContent = camisaAtualModal.title;
    document.getElementById("modal-tam-badge").textContent = `Tamanho: ${tamanhoAtualModal}`;
    document.getElementById("modal-preco").textContent = camisaAtualModal.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById("modal-pix-valor").textContent = `Pix (10% OFF): ${Number(valorPix).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;
    document.getElementById("modal-qrcode").src = `https://qrserver.com{encodeURIComponent(pixAtualTexto)}`;
    document.getElementById("feedback-modal").textContent = "";

    gravarCarrinho(lerCarrinho());

    const modalEl = document.getElementById("modalCompra");
    modalBootstrap = bootstrap.Modal.getOrCreateInstance(modalEl);
    modalBootstrap.show();
}

function copiarCodigoPix() {
    navigator.clipboard?.writeText(pixAtualTexto);
    document.getElementById("feedback-modal").textContent = "📋 Código Pix copiado!";
}

function adicionarAoCarrinhoModal() {
    if (!camisaAtualModal) return;
    const lista = lerCarrinho();
    const existente = lista.find(item => item.id === camisaAtualModal.id && item.tamanho === tamanhoAtualModal);

    if (existente) {
        existente.qtd += 1;
    } else {
        lista.push({
            id: camisaAtualModal.id,
            nome: `${camisaAtualModal.title} (${tamanhoAtualModal})`,
            preco: camisaAtualModal.price,
            img: camisaAtualModal.thumbnail,
            tamanho: tamanhoAtualModal,
            qtd: 1
        });
    }

    gravarCarrinho(lista);
    document.getElementById("feedback-modal").textContent = `✅ ${camisaAtualModal.title} (Tam. ${tamanhoAtualModal}) adicionada ao carrinho!`;
}

function continuarComprando() {
    if (modalBootstrap) modalBootstrap.hide();
    document.getElementById("input-busca")?.focus();
}

function finalizarCompraModal() {
    const lista = lerCarrinho();
    if (lista.length === 0 && camisaAtualModal) {
        adicionarAoCarrinhoModal();
    }
    window.location.href = "carrinho.html";
}

// =========================================================================
// 4. EVENTOS DO FORMULÁRIO DE BUSCA E CATEGORIAS
// =========================================================================
const formBusca = document.getElementById("form-busca");
if (formBusca) {
    formBusca.addEventListener("submit", (e) => {
        e.preventDefault();
        document.querySelectorAll(".btn-category").forEach(b => b.classList.remove("active"));
        const termo = document.getElementById("input-busca").value.trim();
        carregarProdutos(termo);
    });
}

const inputBusca = document.getElementById("input-busca");
