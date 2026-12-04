// Demonstração: as contas ficam salvas só neste navegador (localStorage)
const $ = (id) => document.getElementById(id);
let modoLogin = false;

function mostrar(texto, erro) {
    $("mensagem").textContent = texto;
    $("mensagem").classList.toggle("erro", Boolean(erro));
}

$("btn-alternar").addEventListener("click", () => {
    modoLogin = !modoLogin;
    $("titulo").textContent = modoLogin ? "Entrar" : "Criar Conta";
    $("subtitulo").textContent = modoLogin ? "Acesse sua conta Bah Store" : "Cadastre-se e garanta seu manto";
    $("texto-lateral").textContent = modoLogin ? "Ainda não tem conta? Cadastre-se." : "Já faz parte do time? Entre na sua conta.";
    $("btn-alternar").textContent = modoLogin ? "Criar conta" : "Entrar";
    $("btn-enviar").textContent = modoLogin ? "Entrar" : "Cadastrar";
    $("nome").hidden = modoLogin;
    $("nome").required = !modoLogin;
    $("senha").autocomplete = modoLogin ? "current-password" : "new-password";
    $("form-conta").reset();
    mostrar("");
});

async function embaralhar(texto) {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
    return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

$("form-conta").addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const nome = $("nome").value.trim();
    const email = $("email").value.trim().toLowerCase();
    const senha = await embaralhar($("senha").value);
    const contas = JSON.parse(localStorage.getItem("contasBahStore")) || [];
    const conta = contas.find((c) => c.email === email);

    if (modoLogin) {
        if (!conta || conta.senha !== senha) return mostrar("E-mail ou senha incorretos.", true);
        entrar(conta);
        return;
    } else {
        if (!nome) return mostrar("Digite seu nome.", true);
        if (conta) return mostrar("Este e-mail já está cadastrado.", true);
        contas.push({ nome, email, senha });
        localStorage.setItem("contasBahStore", JSON.stringify(contas));
        entrar({ nome, email });
    }
});

function entrar(conta) {
    localStorage.setItem("sessaoBahStore", conta.email);
    $("form-conta").reset();
    mostrar("");
    mostrarConta(conta);
}

function mostrarConta(conta) {
    $("titulo").textContent = "Minha Conta";
    $("subtitulo").textContent = "Você está conectado";
    $("boas-vindas").textContent = "Bah, que bom te ver!";
    $("texto-lateral").textContent = "Bora escolher o próximo manto?";
    $("btn-alternar").hidden = true;
    $("form-conta").hidden = true;
    $("area-conta").hidden = false;
    $("conta-nome").textContent = conta.nome;
    $("conta-email").textContent = conta.email;
}

$("btn-sair").addEventListener("click", () => {
    localStorage.removeItem("sessaoBahStore");
    window.location.reload();
});

// Ao abrir a página: mostra a conta conectada ou a tela de login
const contaAtiva = (JSON.parse(localStorage.getItem("contasBahStore")) || [])
    .find((c) => c.email === localStorage.getItem("sessaoBahStore"));
if (contaAtiva) mostrarConta(contaAtiva);
else $("btn-alternar").click();