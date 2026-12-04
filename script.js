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

let codigoPixGerado = "";

// Total no Pix: 10% OFF nos produtos + frete (grátis a partir de R$ 299)
function calcularTotalPix(subtotal) {
    const frete = subtotal > 0 && subtotal < 299 ? 19.90 : 0;
    return subtotal * 0.90 + frete;
}

function formatarBRL(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function obterCarrinho() {
    return JSON.parse(localStorage.getItem("carrinhoBahStore")) || [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem("carrinhoBahStore", JSON.stringify(carrinho));
    atualizarContadorCarrinho();
}

function atualizarContadorCarrinho() {
    const carrinho = obterCarrinho();
    const totalItens = carrinho.reduce(function(soma, item) {
        return soma + item.quantidade;
    }, 0);
    const badgeTopo = document.getElementById("qtd-carrinho");
    if (badgeTopo) badgeTopo.textContent = totalItens;
}

// Função chamada direto pelo onclick do botão "Comprar Agora"
function comprarCamisaAgora(id) {
    const produto = minhasCamisas.find(function(p) {
        return p.id === id;
    });
    if (!produto) return;

    const selectTamanho = document.getElementById("tamanho-" + id);
    const tamanhoEscolhido = selectTamanho ? selectTamanho.value : "M";

    const carrinho = obterCarrinho();
    const itemExistente = carrinho.find(function(item) {
        return item.id === id && item.tamanho === tamanhoEscolhido;
    });

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.title,
            descricao: produto.description,
            preco: produto.price,
            imagem: produto.thumbnail,
            tamanho: tamanhoEscolhido,
            quantidade: 1
        });
    }

    salvarCarrinho(carrinho);
    window.location.href = "carrinho.html";
}

function carregarProdutos(termo, categoria) {
    termo = termo || "";
    categoria = categoria || "";

    const container = document.getElementById("lista-produtos");
    if (!container) return;

    let produtosFiltrados = minhasCamisas;

    if (termo) {
        const busca = termo.toLowerCase();
        produtosFiltrados = produtosFiltrados.filter(function(p) {
            return p.title.toLowerCase().includes(busca) || p.description.toLowerCase().includes(busca);
        });
    } else if (categoria) {
        produtosFiltrados = produtosFiltrados.filter(function(p) {
            return p.category === categoria;
        });
    }

    container.innerHTML = "";

    if (produtosFiltrados.length === 0) {
        container.innerHTML =
            '<div class="col-12 text-center py-5">' +
                '<p class="text-muted fs-5">Nenhuma camisa encontrada.</p>' +
                '<button type="button" class="btn btn-outline-success rounded-pill px-4" onclick="carregarProdutos()">Ver todas as camisas</button>' +
            '</div>';
        return;
    }

    produtosFiltrados.forEach(function(produto) {
        const precoFormatado = produto.price.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        const precoPix = (produto.price * 0.90).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        container.innerHTML +=
            '<div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">' +
                '<div class="product-card mx-auto position-relative">' +
                    '<span class="badge bg-danger position-absolute top-0 end-0 m-2 shadow-sm">OFICIAL 2026</span>' +
                    '<img src="' + produto.thumbnail + '" alt="' + produto.title + '" class="product-image" />' +
                    '<div class="product-info">' +
                        '<h3 class="product-title">' + produto.title + '</h3>' +
                        '<p class="product-description">' + produto.description + '</p>' +
                        '<div class="mb-2">' +
                            '<select id="tamanho-' + produto.id + '" class="form-select form-select-sm fw-semibold">' +
                                '<option value="P">Tamanho: P</option>' +
                                '<option value="M" selected>Tamanho: M</option>' +
                                '<option value="G">Tamanho: G</option>' +
                                '<option value="GG">Tamanho: GG</option>' +
                            '</select>' +
                        '</div>' +
                        '<div class="product-price">' + precoFormatado + '</div>' +
                        '<small class="text-success fw-semibold d-block mb-2">ou ' + precoPix + ' no Pix (10% OFF)</small>' +
                        '<button type="button" class="btn-buy" onclick="comprarCamisaAgora(' + produto.id + ')">' +
                            'Comprar Agora' +
                        '</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    });
}

const formBusca = document.getElementById("form-busca");
if (formBusca) {
    formBusca.addEventListener("submit", function(e) {
        e.preventDefault();
        document.querySelectorAll(".btn-category").forEach(function(b) {
            b.classList.remove("active");
        });
        const termo = document.getElementById("input-busca").value.trim();
        carregarProdutos(termo);
    });
}

const inputBusca = document.getElementById("input-busca");
if (inputBusca) {
    inputBusca.addEventListener("input", function(e) {
        const termo = e.target.value.trim();
        if (termo === "") {
            const btnTodos = document.querySelector('.btn-category[data-category=""]');
            if (btnTodos) btnTodos.classList.add("active");
            carregarProdutos();
        } else {
            carregarProdutos(termo);
        }
    });
}

const traducoesCategorias = {
    brasil: "Clubes Brasileiros",
    europa: "Times Europeus",
    selecoes: "Seleções"
};

function carregarCategorias() {
    const containerCategorias = document.getElementById("lista-categorias");
    if (!containerCategorias) return;

    const categorias = ["brasil", "europa", "selecoes"];
    containerCategorias.innerHTML = '<button type="button" class="btn-category active" data-category="">Todas as Camisas</button>';

    categorias.forEach(function(item) {
        const nomeExibicao = traducoesCategorias[item] || item;
        containerCategorias.innerHTML +=
            '<button type="button" class="btn-category" data-category="' + item + '">' +
                nomeExibicao +
            '</button>';
    });

    const botoes = containerCategorias.querySelectorAll(".btn-category");
    botoes.forEach(function(botao) {
        botao.addEventListener("click", function() {
            botoes.forEach(function(b) {
                b.classList.remove("active");
            });
            botao.classList.add("active");
            const campoBusca = document.getElementById("input-busca");
            if (campoBusca) campoBusca.value = "";
            const categoriaSelecionada = botao.getAttribute("data-category");
            carregarProdutos("", categoriaSelecionada);
        });
    });
}

function renderizarPaginaCarrinho() {
    const container = document.getElementById("itens-carrinho");
    if (!container) return;

    const carrinho = obterCarrinho();
    const btnEsvaziar = document.getElementById("btn-esvaziar-pagina");
    const btnFinalizar = document.getElementById("btn-finalizar-pedido");

    if (carrinho.length === 0) {
        container.innerHTML =
            '<div class="card border-0 shadow-sm p-5 text-center">' +
                '<h4 class="text-muted mb-3">😕 Seu carrinho está vazio</h4>' +
                '<p class="text-muted mb-4">Escolha um manto oficial na vitrine!</p>' +
                '<div><a href="index.html" class="btn btn-success px-4 fw-bold">Ir para a Loja</a></div>' +
            '</div>';
        if (btnEsvaziar) btnEsvaziar.classList.add("d-none");
        if (btnFinalizar) btnFinalizar.disabled = true;
        atualizarTotaisCarrinho(0);
        return;
    }

    if (btnEsvaziar) btnEsvaziar.classList.remove("d-none");
    if (btnFinalizar) btnFinalizar.disabled = false;

        let subtotal = 0;
    container.innerHTML = carrinho.map(function(item, index) {
        const totalItem = item.preco * item.quantidade;
        subtotal += totalItem;
        return `
            <div class="card border-0 shadow-sm mb-3">
                <div class="card-body d-flex flex-wrap align-items-center gap-3">
                    <img src="${item.imagem}" alt="${item.nome}" width="80" height="80" style="object-fit: contain;">
                    <div class="flex-grow-1">
                        <h6 class="fw-bold mb-1">${item.nome}</h6>
                        <small class="text-muted d-block">Tamanho: ${item.tamanho || "M"}</small>
                        <small class="text-muted">Unitário: ${formatarBRL(item.preco)}</small>
                    </div>
                    <div class="d-flex align-items-center gap-2">
                        <button type="button" class="btn btn-outline-dark btn-sm" onclick="alterarQuantidadePagina(${index}, -1)">−</button>
                        <span class="fw-bold">${item.quantidade}</span>
                        <button type="button" class="btn btn-outline-dark btn-sm" onclick="alterarQuantidadePagina(${index}, 1)">+</button>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold">${formatarBRL(totalItem)}</div>
                        <button type="button" class="btn btn-link btn-sm text-danger p-0" onclick="removerItemPagina(${index})">Remover</button>
                    </div>
                </div>
            </div>`;
    }).join("");
    atualizarTotaisCarrinho(subtotal);
}

function atualizarTotaisCarrinho(subtotal) {
const metaFrete = 299;
const totalPix = calcularTotalPix(subtotal);
const elSub = document.getElementById("subtotal-pagina");
const elTot = document.getElementById("total-carrinho");
const elBarra = document.getElementById("barra-frete-pagina");
const elTextoFrete = document.getElementById("texto-frete-pagina");
const elFreteValor = document.getElementById("frete-valor-pagina");
if (elSub) elSub.textContent = subtotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
if (elTot) elTot.textContent = totalPix.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pct = Math.min((subtotal / metaFrete) * 100, 100);
if (elBarra) elBarra.style.width = pct + "%";
if (subtotal === 0) {
if (elTextoFrete) elTextoFrete.textContent = "Adicione camisas para calcular o frete grátis.";
if (elFreteValor) elFreteValor.textContent = "—";
} else if (subtotal >= metaFrete) {
if (elTextoFrete) elTextoFrete.textContent = "🎉 Parabéns! Você ganhou FRETE GRÁTIS!";
if (elFreteValor) elFreteValor.textContent = "GRÁTIS";
} else {
const falta = (metaFrete - subtotal).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
if (elTextoFrete) elTextoFrete.textContent = "Faltam " + falta + " para você ganhar Frete Grátis!";
if (elFreteValor) elFreteValor.textContent = "R$ 19,90";
}
}
function alterarQuantidadePagina(index, delta) {
const carrinho = obterCarrinho();
if (!carrinho[index]) return;
carrinho[index].quantidade += delta;
if (carrinho[index].quantidade <= 0) carrinho.splice(index, 1);
salvarCarrinho(carrinho);
renderizarPaginaCarrinho();
}
function removerItemPagina(index) {
const carrinho = obterCarrinho();
carrinho.splice(index, 1);
salvarCarrinho(carrinho);
renderizarPaginaCarrinho();
}
function esvaziarCarrinhoPagina() {
salvarCarrinho([]);
renderizarPaginaCarrinho();
}
function gerarPixPagina() {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) return;

    const subtotal = carrinho.reduce(function(acc, item) {
        return acc + item.preco * item.quantidade;
    }, 0);

    const totalPix = calcularTotalPix(subtotal).toFixed(2);
    codigoPixGerado = "PIX BAH STORE CARRINHO | Total Pix: R$ " + totalPix;

    const imgQr = document.getElementById("img-qrcode-pagina");
    const areaQr = document.getElementById("area-qrcode-pagina");

    // Monta a URL completa do goQR.me em partes para não ser cortada ao colar
    const baseApi = "https://api.qrserver.com";
    const rotaApi = "/v1/create-qr-code/?size=200x200&data=";

    if (imgQr) {
        imgQr.src = baseApi + rotaApi + encodeURIComponent(codigoPixGerado);
    }
    if (areaQr) {
        areaQr.classList.remove("d-none");
    }
}

function copiarPixPagina() {
if (navigator.clipboard && codigoPixGerado) {
navigator.clipboard.writeText(codigoPixGerado);
alert("📋 Código Pix copiado com sucesso!");
}
}
let textoComprovanteAtual = "";

function confirmarCompraPagina() {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) return;

    const numeroPedido = String(Date.now()).slice(-6);
    const codigoRastreio = "BAH" + Math.floor(100000000 + Math.random() * 900000000) + "BR";
    const dataAgora = new Date().toLocaleString("pt-BR");

    const subtotal = carrinho.reduce(function(acc, item) {
        return acc + item.preco * item.quantidade;
    }, 0);
    const totalPix = calcularTotalPix(subtotal).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    const resumoItens = carrinho.map(function(item) {
        return item.quantidade + "x " + item.nome + " (Tam. " + (item.tamanho || "M") + ")";
    }).join("<br>");

    textoComprovanteAtual =
        "COMPROVANTE BAH STORE\n" +
        "Pedido: #" + numeroPedido + "\n" +
        "Data: " + dataAgora + "\n" +
        "Total Pix: " + totalPix + "\n" +
        "Rastreio: " + codigoRastreio + "\n" +
        "Itens: " + resumoItens.replace(/<br>/g, ", ");

    salvarCarrinho([]);
    renderizarPaginaCarrinho();

    const areaQr = document.getElementById("area-qrcode-pagina");
    if (areaQr) areaQr.classList.add("d-none");

    const elPedido = document.getElementById("recibo-numero-pedido");
    const elData = document.getElementById("recibo-data");
    const elValor = document.getElementById("recibo-valor");
    const elRastreio = document.getElementById("recibo-rastreio");
    const elItens = document.getElementById("recibo-itens");
    const areaRecibo = document.getElementById("area-recibo-pagina");

    if (elPedido) elPedido.textContent = "Pedido #" + numeroPedido;
    if (elData) elData.textContent = dataAgora;
    if (elValor) elValor.textContent = totalPix;
    if (elRastreio) elRastreio.textContent = codigoRastreio;
    if (elItens) elItens.innerHTML = "<strong>Itens comprados:</strong><br>" + resumoItens;

    if (areaRecibo) {
        areaRecibo.classList.remove("d-none");
        areaRecibo.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

function copiarComprovante() {
    if (navigator.clipboard && textoComprovanteAtual) {
        navigator.clipboard.writeText(textoComprovanteAtual);
        alert("📄 Comprovante copiado! Você já pode colar e guardar.");
    }
}

carregarCategorias();
carregarProdutos();
atualizarContadorCarrinho();
renderizarPaginaCarrinho();



// =========================================================================
// ETAPA 9: GRÁFICOS COM CHART.JS DENTRO DO MODAL
// =========================================================================
let instanciaGraficoCat = null;
let instanciaGraficoPreco = null;

function abrirModalGraficos() {
    const modalEl = document.getElementById("modalGraficos");
    if (!modalEl) return;
    // Desenha só depois que o modal terminou de abrir (antes disso o canvas não tem tamanho)
    modalEl.addEventListener("shown.bs.modal", renderizarGraficosLoja, { once: true });
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function renderizarGraficosLoja() {
    if (typeof Chart === "undefined") return;

    const nomesTraduzidos = {
        brasil: "Clubes Brasileiros",
        europa: "Times Europeus",
        selecoes: "Seleções"
    };

    const contagem = {};
    minhasCamisas.forEach(function(camisa) {
        const nomeCat = nomesTraduzidos[camisa.category] || camisa.category;
        contagem[nomeCat] = (contagem[nomeCat] || 0) + 1;
    });

    const ctxCat = document.getElementById("graficoCategorias");
    if (ctxCat) {
        if (instanciaGraficoCat) instanciaGraficoCat.destroy();
        instanciaGraficoCat = new Chart(ctxCat, {
            type: "doughnut",
            data: {
                labels: Object.keys(contagem),
                datasets: [{
                    label: "Modelos",
                    data: Object.values(contagem),
                    backgroundColor: ["#198754", "#0d6efd", "#ffc107"],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "bottom" }
                }
            }
        });
    }

    const nomesCamisas = minhasCamisas.map(function(c) {
        return c.title.replace("Camisa ", "").replace(" 2026", "");
    });
    const precosCartao = minhasCamisas.map(function(c) {
        return c.price;
    });
    const precosPix = minhasCamisas.map(function(c) {
        return Number((c.price * 0.90).toFixed(2));
    });

    const ctxPrecos = document.getElementById("graficoPrecos");
    if (ctxPrecos) {
        if (instanciaGraficoPreco) instanciaGraficoPreco.destroy();
        instanciaGraficoPreco = new Chart(ctxPrecos, {
            type: "bar",
            data: {
                labels: nomesCamisas,
                datasets: [
                    {
                        label: "Cartão (R$)",
                        data: precosCartao,
                        backgroundColor: "#6c757d"
                    },
                    {
                        label: "Pix 10% OFF (R$)",
                        data: precosPix,
                        backgroundColor: "#22c55e"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "bottom" }
                }
            }
        });
    }
}

// =========================================================================
// CALCULADORA DE FRETE (API VIACEP)
// =========================================================================
function abrirCalculadoraFrete() {
    bootstrap.Modal.getOrCreateInstance(document.getElementById("modalFrete")).show();
}

async function calcularFreteCEP() {
    const cep = document.getElementById("input-cep-frete").value.replace(/\D/g, "");
    const resultado = document.getElementById("resultado-frete-modal");
    resultado.classList.remove("d-none");

    if (cep.length !== 8) {
        resultado.textContent = "Digite um CEP com 8 números.";
        return;
    }
    resultado.textContent = "Consultando...";
    try {
        const resposta = await fetch("https://viacep.com.br/ws/" + cep + "/json/");
        const dados = await resposta.json();
        if (dados.erro) {
            resultado.textContent = "CEP não encontrado.";
            return;
        }
        resultado.textContent = "Entrega para " + dados.localidade + "/" + dados.uf +
            ": R$ 19,90. Grátis em compras a partir de R$ 299,00.";
    } catch (erro) {
        resultado.textContent = "Não foi possível consultar o CEP. Tente novamente.";
    }
}