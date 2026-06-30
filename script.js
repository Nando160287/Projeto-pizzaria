// CONFIGURAÇÃO: Substitua a URL abaixo pelo endereço do seu servidor local ou na nuvem
const URL_SERVIDOR = "http://localhost:3000/novo-pedido"; 

let carrinho = [];

// Executa assim que a página abre no navegador
window.onload = function() {
    if (localStorage.getItem('pizzaria_nome')) {
        document.getElementById('nome').value = localStorage.getItem('pizzaria_nome');
        document.getElementById('endereco').value = localStorage.getItem('pizzaria_endereco');
    }
    
    if (localStorage.getItem('pizzaria_ultimo_pedido')) {
        document.getElementById('btn-repetir-container').style.display = 'block';
    }
};

function adicionarAoCarrinho(nome, preco) {
    const itemExistente = carrinho.find(item => item.nome === nome);
    
    if (itemExistente) {
        itemExistente.qtd++; 
    } else {
        carrinho.push({ nome, preco, qtd: 1 }); 
    }
    
    atualizarCarrinho();
}

function removerDoCarrinho(nome) {
    carrinho = carrinho.filter(item => item.nome !== nome);
    atualizarCarrinho();
}

function atualizarCarrinho() {
    const container = document.getElementById('cart-items');
    const subtotalDiv = document.getElementById('subtotal-div');
    const totalDiv = document.getElementById('total-div');
    const promoAlert = document.getElementById('promo-alert');

    if (carrinho.length === 0) {
        container.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio...</p>';
        subtotalDiv.innerText = "Subtotal: R$ 0,00";
        totalDiv.innerText = "Total: R$ 0,00";
        promoAlert.style.display = 'none';
        return;
    }

    container.innerHTML = '';
    let subtotal = 0;

    carrinho.forEach(item => {
        subtotal += item.preco * item.qtd;
        container.innerHTML += `
            <div class="item-carrinho">
                <strong>${item.qtd}x ${item.nome}</strong> - R$ ${(item.preco * item.qtd).toFixed(2)}
                <button type="button" class="btn-remover" onclick="removerDoCarrinho('${item.nome}')">Remover</button>
            </div>
        `;
    });

    let total = subtotal;
    if (subtotal >= 80) {
        total = subtotal * 0.9;
        promoAlert.style.display = 'block';
    } else {
        promoAlert.style.display = 'none';
    }

    subtotalDiv.innerText = `Subtotal: R$ ${subtotal.toFixed(2)}`;
    totalDiv.innerText = `Total: R$ ${total.toFixed(2)}`;
}

function carregarUltimoPedido() {
    const ultimoPedido = JSON.parse(localStorage.getItem('pizzaria_ultimo_pedido'));
    if (ultimoPedido) {
        carrinho = ultimoPedido;
        atualizarCarrinho();
        alert("Último pedido recuperado! Confira seu carrinho abaixo.");
    }
}

function limparDadosFormulario() {
    document.getElementById('nome').value = '';
    document.getElementById('endereco').value = '';
    document.getElementById('pagamento').selectedIndex = 0;

    localStorage.removeItem('pizzaria_nome');
    localStorage.removeItem('pizzaria_endereco');
    localStorage.removeItem('pizzaria_ultimo_pedido');

    document.getElementById('btn-repetir-container').style.display = 'none';
    document.getElementById('secao-rastreamento').style.display = 'none';

    alert("Seus dados e histórico de pedidos foram apagados com sucesso!");
}

// NOVO: Simulação de Rastreamento em Tempo Real
// Na vida real, o seu servidor backend enviará atualizações via WebSockets ou Long Polling
function iniciarRastreamento(numeroDoPedido) {
    document.getElementById('secao-rastreamento').style.display = 'block';
    document.getElementById('numero-pedido-tela').innerText = "#" + numeroDoPedido;
    
    // Rola a página automaticamente para o painel de rastreamento
    document.getElementById('secao-rastreamento').scrollIntoView({ behavior: 'smooth' });

    // Exemplo didático de mudança de status automática temporizada
    setTimeout(() => {
        document.getElementById('status-1').classList.remove('atual');
        document.getElementById('status-2').classList.add('atual');
    }, 5000); // Muda para a etapa 2 após 5 segundos

    setTimeout(() => {
        document.getElementById('status-2').classList.remove('atual');
        document.getElementById('status-3').classList.add('atual');
    }, 10000); // Muda para a etapa 3 após 10 segundos

    setTimeout(() => {
        document.getElementById('status-3').classList.remove('atual');
        document.getElementById('status-4').classList.add('atual');
    }, 15000); // Muda para a etapa 4 após 15 segundos
}

// Modificado para receber o número gerado pelo Backend
function enviarPedido(event) {
    event.preventDefault(); 

    if (carrinho.length === 0) {
        alert("Adicione pelo menos uma pizza antes de finalizar!");
        return;
    }

    const nome = document.getElementById('nome').value;
    const endereco = document.getElementById('endereco').value;
    const pagamento = document.getElementById('pagamento').value;

    const dadosPedido = {
        cliente: nome,
        endereco: endereco,
        pagamento: pagamento,
        itens: carrinho
    };

    localStorage.setItem('pizzaria_nome', nome);
    localStorage.setItem('pizzaria_endereco', endereco);
    localStorage.setItem('pizzaria_ultimo_pedido', JSON.stringify(carrinho));
    document.getElementById('btn-repetir-container').style.display = 'block';

    // Envia o pedido para o servidor Node.js
    fetch(URL_SERVIDOR, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosPedido)
    })
    .then(resposta => {
        if (!resposta.ok) {
            throw new Error("Erro no servidor");
        }
        return resposta.json(); // Transforma a resposta vinda do servidor em objeto JS
    })
    .then(dadosRecebidos => {
        // Supondo que seu servidor backend responda algo como: { sucesso: true, idPedido: 1042 }
        alert("🚀 Pedido enviado e impresso com sucesso!");
        
        // Ativa a tela de rastreamento com o número retornado pelo servidor
        iniciarRastreamento(dadosRecebidos.idPedido || Math.floor(Math.random() * 2000)); 
        
        carrinho = []; 
        atualizarCarrinho();
    })
    .catch(erro => {
        console.error("Erro de conexão:", erro);
        // SIMULAÇÃO APENAS PARA TESTE LOCAL: Se o servidor não estiver ligado, 
        // ele vai rodar o rastreamento com um número aleatório para você ver funcionando.
        alert("Modo de teste: Servidor não detectado, mas gerando código simulado.");
        iniciarRastreamento(Math.floor(Math.random() * 2000));
        carrinho = [];
        atualizarCarrinho();
    });
}