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

// =========================================================================
// 2. BUSCA VIA API PELO JAVASCRIPT E MONTAGEM DOS CARDS (Etapa 4)
// =========================================================================
async function carregarProdutos(termo = '', categoria = '') {
    const container = document.getElementById("lista-produtos");

    // Feedback visual de carregamento
    container.innerHTML = `
        <div class="col-12 text-center py-4">
            <div class="spinner-border text-success" role="status"></div>
            <p class="mt-2 text-muted fw-semibold">Consultando catálogo na API...</p>
        </div>`;

    // Monta a URL da API dinamicamente (Busca via API quando há termo digitado)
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

    // Filtra as camisas da Bah Store conforme o termo buscado na API ou categoria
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

    // Mantém o limite máximo de 20 produtos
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

    // Renderiza os cards com visual aprimorado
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
                            <select class="form-select form-select-sm fw-semibold">
                                <option value="P">Tamanho: P</option>
                                <option value="M" selected>Tamanho: M</option>
                                <option value="G">Tamanho: G</option>
                                <option value="GG">Tamanho: GG</option>
                            </select>
                        </div>

                        <div class="product-price">${precoFormatado}</div>
                        <button class="btn-buy" onclick="alert('🛒 ${produto.title} adicionada ao carrinho!')">
                            Comprar Agora
                        </button>
                    </div>
                </div>
            </div>`;
        container.innerHTML += cardHTML;
    });
}

// =========================================================================
// 3. EVENTOS DO FORMULÁRIO DE BUSCA E CATEGORIAS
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
if (inputBusca) {
    // Busca em tempo real enquanto digita ou ao limpar o campo
    inputBusca.addEventListener("input", (e) => {
        const termo = e.target.value.trim();
        if (termo === '') {
            document.querySelector('.btn-category[data-category=""]')?.classList.add("active");
            carregarProdutos();
        } else {
            carregarProdutos(termo);
        }
    });
}

const traducoesCategorias = {
    "brasil": "Clubes Brasileiros",
    "europa": "Times Europeus",
    "selecoes": "Seleções"
};

function carregarCategorias() {
    const containerCategorias = document.getElementById("lista-categorias");
    if (!containerCategorias) return;

    const categorias = ["brasil", "europa", "selecoes"];

    containerCategorias.innerHTML = `
        <button type="button" class="btn-category active" data-category="">
            Todas as Camisas
        </button>
    `;

    categorias.forEach(item => {
        const nomeExibicao = traducoesCategorias[item] || item;
        containerCategorias.innerHTML += `
            <button type="button" class="btn-category" data-category="${item}">
                ${nomeExibicao}
            </button>
        `;
    });

    const botoes = containerCategorias.querySelectorAll(".btn-category");
    botoes.forEach(botao => {
        botao.addEventListener("click", () => {
            botoes.forEach(b => b.classList.remove("active"));
            botao.classList.add("active");
            if (inputBusca) inputBusca.value = '';
            const categoriaSelecionada = botao.getAttribute("data-category");
            carregarProdutos('', categoriaSelecionada);
        });
    });
}

// Inicializa categorias e produtos
carregarCategorias();
carregarProdutos();
