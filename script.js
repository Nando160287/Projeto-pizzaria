// CONFIGURAÇÃO: Coloque aqui o número do WhatsApp da pizzaria (com DDD)
const NUMERO_WHATSAPP = "5511999999999"; 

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
    // Procura se o produto já está no carrinho
    const itemExistente = carrinho.find(item => item.nome === nome);
    
    if (itemExistente) {
        itemExistente.qtd++; // Se já existe, só aumenta a quantidade
    } else {
        carrinho.push({ nome, preco, qtd: 1 }); // Se não existe, adiciona o objeto completo
    }
    
    atualizarCarrinho();
}

// Atualiza a tela com as informações do carrinho
function atualizarCarrinho() {
    const container = document.getElementById('cart-items');
    const subtotalDiv = document.getElementById('subtotal-div');
    const totalDiv = document.getElementById('total-div');
    const promoAlert = document.getElementById('promo-alert');

    // Se o carrinho estiver zerado, exibe mensagem padrão
    if (carrinho.length === 0) {
        container.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio...</p>';
        subtotalDiv.innerText = "Subtotal: R$ 0,00";
        totalDiv.innerText = "Total: R$ 0,00";
        promoAlert.style.display = 'none';
        return;
    }

    // Limpa o texto "Seu carrinho está vazio" para colocar os produtos
    container.innerHTML = '';
    let subtotal = 0;

    // Percorre a lista de produtos e monta o texto legível na tela
    carrinho.forEach(item => {
        subtotal += item.preco * item.qtd;
        container.innerHTML += `
            <div class="item-carrinho">
                <strong>${item.qtd}x ${item.nome}</strong> - R$ ${(item.preco * item.qtd).toFixed(2)}
            </div>
        `;
    });

    // SISTEMA DE PROMOÇÃO: Se passar de 80 reais ganha 10% de desconto
    let total = subtotal;
    if (subtotal >= 80) {
        total = subtotal * 0.9;
        promoAlert.style.display = 'block'; // Mostra aviso de desconto
    } else {
        promoAlert.style.display = 'none'; // Oculta aviso de desconto
    }

    subtotalDiv.innerText = `Subtotal: R$ ${subtotal.toFixed(2)}`;
    totalDiv.innerText = `Total: R$ ${total.toFixed(2)}`;
}

// Recurso extra solicitado: Copia os itens do último pedido de volta ao carrinho
function carregarUltimoPedido() {
    const ultimoPedido = JSON.parse(localStorage.getItem('pizzaria_ultimo_pedido'));
    if (ultimoPedido) {
        carrinho = ultimoPedido;
        atualizarCarrinho();
        alert("Último pedido recuperado! Confira seu carrinho abaixo.");
    }
}

// Envia os dados estruturados para o WhatsApp
function enviarPedido(event) {
    event.preventDefault(); // Evita que a página pisque ou recarregue

    if (carrinho.length === 0) {
        alert("Adicione pelo menos uma pizza antes de finalizar!");
        return;
    }

    const nome = document.getElementById('nome').value;
    const endereco = document.getElementById('endereco').value;
    const pagamento = document.getElementById('pagamento').value;

    // SALVA OS DADOS DO CLIENTE NO LOCALSTORAGE DO NAVEGADOR
    localStorage.setItem('pizzaria_nome', nome);
    localStorage.setItem('pizzaria_endereco', endereco);
    localStorage.setItem('pizzaria_ultimo_pedido', JSON.stringify(carrinho));

    // MONTAGEM DO TEXTO QUE VAI CAIR NO WHATSAPP DA COZINHA
    let textoPedido = `*🍕 NOVO PEDIDO RECEBIDO 🍕*\n\n`;
    textoPedido += `*Cliente:* ${nome}\n`;
    textoPedido += `*Endereço:* ${endereco}\n`;
    textoPedido += `---------------------------\n`;
    
    let subtotal = 0;
    carrinho.forEach(item => {
        textoPedido += `• ${item.qtd}x ${item.nome} (R$ ${(item.preco * item.qtd).toFixed(2)})\n`;
        subtotal += item.preco * item.qtd;
    });
    
    textoPedido += `---------------------------\n`;
    
    if (subtotal >= 80) {
        textoPedido += `*Subtotal:* R$ ${subtotal.toFixed(2)}\n`;
        textoPedido += `*Desconto (Promo 10%):* -R$ ${(subtotal * 0.1).toFixed(2)}\n`;
        textoPedido += `*👉 TOTAL A PAGAR:* R$ ${(subtotal * 0.9).toFixed(2)}\n`;
    } else {
        textoPedido += `*👉 TOTAL A PAGAR:* R$ ${subtotal.toFixed(2)}\n`;
    }
    textoPedido += `*Forma de Pagamento:* ${pagamento}`;

    // Cria o link final da API do WhatsApp com o texto codificado
    const urlLink = `https://api.whatsapp.com/send?phone=${NUMERO_WHATSAPP}&text=${encodeURIComponent(textoPedido)}`;
    
    // Abre o WhatsApp enviando as informações prontas
    window.open(urlLink, '_blank');
}