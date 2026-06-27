let carrinho = [];

// Executa assim que a página abre no navegador
window.onload = function() {
    // Se o cliente já comprou antes, recupera e preenche o Nome e Endereço automaticamente
    if (localStorage.getItem('pizzaria_nome')) {
        document.getElementById('nome').value = localStorage.getItem('pizzaria_nome');
        document.getElementById('endereco').value = localStorage.getItem('pizzaria_endereco');
    }
    
    // Se existir histórico de pedidos, exibe o botão "Pedir Novamente"
    if (localStorage.getItem('pizzaria_ultimo_pedido')) {
        document.getElementById('btn-repetir-container').style.display = 'block';
    }
};

// Adiciona um item ao carrinho
function adicionarAoCarrinho(nome, preco) {
    const itemExistente = carrinho.find(item => item.nome === nome);
    
    if (itemExistente) {
        itemExistente.qtd++; 
    } else {
        carrinho.push({ nome, preco, qtd: 1 }); 
    }
    
    atualizarCarrinho();
}

// NOVO: Remove o item inteiramente do carrinho de uma só vez
function removerDoCarrinho(nome) {
    carrinho = carrinho.filter(item => item.nome !== nome);
    atualizarCarrinho();
}

// Atualiza a tela com as informações do carrinho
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
        // Adicionado o botão "Remover" dinamicamente ao lado de cada item
        container.innerHTML += `
            <div class="item-carrinho">
                <strong>${item.qtd}x ${item.nome}</strong> - R$ ${(item.preco * item.qtd).toFixed(2)}
                <button type="button" class="btn-remover" onclick="removerDoCarrinho('${item.nome}')">Remover</button>
            </div>
        `;
    });

    // SISTEMA DE PROMOÇÃO: Se passar de 80 reais ganha 10% de desconto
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

// Copia os itens do último pedido de volta ao carrinho
function carregarUltimoPedido() {
    const ultimoPedido = JSON.parse(localStorage.getItem('pizzaria_ultimo_pedido'));
    if (ultimoPedido) {
        carrinho = ultimoPedido;
        atualizarCarrinho();
        alert("Último pedido recuperado! Confira seu carrinho abaixo.");
    }
}

// NOVO: Limpa os inputs do formulário e deleta os registros do localStorage
function limparDadosFormulario() {
    // Limpa o texto visível das caixas de entrada
    document.getElementById('nome').value = '';
    document.getElementById('endereco').value = '';
    document.getElementById('pagamento').selectedIndex = 0;

    // Apaga as chaves salvas na memória do navegador
    localStorage.removeItem('pizzaria_nome');
    localStorage.removeItem('pizzaria_endereco');
    localStorage.removeItem('pizzaria_ultimo_pedido');

    // Esconde o botão "Pedir Novamente" do topo da tela
    document.getElementById('btn-repetir-container').style.display = 'none';

    alert("Seus dados e histórico de pedidos foram apagados com sucesso!");
}

// Envia os dados sem interferência humana diretamente para a API/Servidor backend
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

    // Salva os dados atuais para permitir o "Pedir Novamente" na próxima visita
    localStorage.setItem('pizzaria_nome', nome);
    localStorage.setItem('pizzaria_endereco', endereco);
    localStorage.setItem('pizzaria_ultimo_pedido', JSON.stringify(carrinho));

    // Exibe o botão de repetir pedido imediatamente na tela para compras futuras
    document.getElementById('btn-repetir-container').style.display = 'block';

    // Dispara o pedido de forma invisível para o seu backend Node.js
    fetch(URL_SERVIDOR, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosPedido)
    })
    .then(resposta => {
        if (resposta.ok) {
            alert("🚀 Pedido enviado com sucesso! Ele foi encaminhado direto para a impressão no balcão da cozinha.");
            carrinho = []; // Limpa o carrinho atual após o sucesso
            atualizarCarrinho();
        } else {
            alert("Ocorreu um erro no servidor ao processar o seu pedido.");
        }
    })
    .catch(erro => {
        console.error("Erro de conexão:", erro);
        alert("Não foi possível conectar ao sistema da cozinha. Verifique se o seu servidor Node.js está rodando.");
    });
}