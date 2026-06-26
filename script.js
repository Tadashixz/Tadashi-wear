let cart = [];
let chatHistory = [];

// ==================== ELEMENTOS DOM ====================
const notificationEl = document.getElementById('notification');

const tabButtons = document.querySelectorAll('.tab-link');
const tabContents = document.querySelectorAll('.tab-pane');

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const loadingIndicator = document.getElementById('loadingIndicator');

// Search
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

// Cart
const cartIcon = document.getElementById('cartIcon');
const cartCountEl = document.getElementById('cartCount');

// Modals
const cartModal = document.getElementById('cartModal');
const checkoutModal = document.getElementById('checkoutModal');

// ==================== SCROLL AUTOMÁTICO DO CHAT (VERSÃO SUPER CONFIÁVEL) ====================
function scrollChatToBottom() {
    if (!chatMessages) return;

    const lastBubble = chatMessages.lastElementChild;
    
    if (lastBubble) {
        // Método mais confiável para chats dinâmicos
        lastBubble.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'end',
            inline: 'nearest'
        });
    } else {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// ==================== NOTIFICAÇÕES ====================
function showNotification(text) {
    notificationEl.innerText = text;
    notificationEl.classList.add('show');
    setTimeout(() => {
        notificationEl.classList.remove('show');
    }, 3200);
}

// ==================== SISTEMA DE BUSCA ====================
function filterProducts(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    const allCards = document.querySelectorAll('.catalog-card');

    allCards.forEach(card => {
        const title = card.querySelector('.product-title').innerText.toLowerCase();
        if (title.includes(term)) {
            card.style.display = '';
        } else {
            card.style.display = 'none';
        }
    });
}

searchInput.addEventListener('input', () => {
    filterProducts(searchInput.value);
});

searchBtn.addEventListener('click', () => {
    filterProducts(searchInput.value);
});

// ==================== SISTEMA DE CARRINHO ====================
function updateCartCount() {
    cartCountEl.innerText = cart.length;
}

function calculateCartTotal() {
    return cart.reduce((total, item) => total + item.price, 0);
}

function renderCart() {
    const container = document.getElementById('cartItems');
    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#767676; padding:20px 0;">Seu carrinho está vazio.</p>';
        document.getElementById('cartTotal').innerText = '0,00';
        return;
    }

    cart.forEach((item, index) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <div class="price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
            </div>
            <button class="remove-item-btn" data-index="${index}">Remover</button>
        `;
        container.appendChild(itemEl);
    });

    // Total
    const total = calculateCartTotal();
    document.getElementById('cartTotal').innerText = total.toFixed(2).replace('.', ',');

    // Listeners de remover
    container.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.target.dataset.index);
            cart.splice(idx, 1);
            renderCart();
            updateCartCount();
        });
    });
}

function addToCart(cardElement) {
    const id = cardElement.dataset.id;
    const name = cardElement.querySelector('.product-title').innerText;
    const priceText = cardElement.querySelector('.product-price').innerText;
    const price = parseFloat(priceText.replace('R$', '').replace('.', '').replace(',', '.').trim());

    cart.push({ id, name, price });

    updateCartCount();
    showNotification(`🛍️ ${name} adicionado ao carrinho!`);
}

// Abrir modal do carrinho
function openCartModal() {
    renderCart();
    cartModal.style.display = 'flex';
}

// Fechar modais
document.getElementById('closeCartBtn').addEventListener('click', () => {
    cartModal.style.display = 'none';
});
document.getElementById('closeCheckoutBtn').addEventListener('click', () => {
    checkoutModal.style.display = 'none';
});

// Clique no ícone do carrinho
cartIcon.addEventListener('click', openCartModal);

// Limpar carrinho
document.getElementById('clearCartBtn').addEventListener('click', () => {
    cart = [];
    renderCart();
    updateCartCount();
    showNotification('Carrinho limpo.');
});

// Ir para checkout
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) return;
    cartModal.style.display = 'none';
    checkoutModal.style.display = 'flex';
});

// ==================== CHECKOUT + API CEP + PAGAMENTO ====================
const checkoutForm = document.getElementById('checkoutForm');
const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
const creditFields = document.getElementById('creditCardFields');
const pixFields = document.getElementById('pixFields');
const payBtn = document.getElementById('payBtn');

// Alternar entre Cartão e PIX
paymentRadios.forEach(radio => {
    radio.addEventListener('change', () => {
        if (radio.value === 'credit') {
            creditFields.style.display = 'block';
            pixFields.style.display = 'none';
        } else {
            creditFields.style.display = 'none';
            pixFields.style.display = 'block';
        }
    });
});

// Buscar CEP via ViaCEP
document.getElementById('buscarCepBtn').addEventListener('click', async () => {
    const cepInput = document.getElementById('cep');
    let cep = cepInput.value.replace(/\D/g, '');

    if (cep.length !== 8) {
        showNotification('CEP inválido. Digite 8 números.');
        return;
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) {
            showNotification('CEP não encontrado.');
            return;
        }

        document.getElementById('street').value = data.logradouro || '';
        document.getElementById('neighborhood').value = data.bairro || '';
        document.getElementById('city').value = data.localidade || '';
        document.getElementById('state').value = data.uf || '';

        showNotification('Endereço preenchido automaticamente!');
        cepInput.style.borderColor = '#218838';
    } catch (err) {
        console.error(err);
        showNotification('Erro ao buscar CEP. Tente novamente.');
    }
});

// Formatação do CEP
document.getElementById('cep').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 5) {
        value = value.slice(0,5) + '-' + value.slice(5,8);
    }
    e.target.value = value;
});

// Formatação do número do cartão
document.getElementById('cardNumber').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += value[i];
    }
    e.target.value = formatted;
});

// Submit do Checkout
checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    if (paymentMethod === 'credit') {
        const cardNum = document.getElementById('cardNumber').value.replace(/\s/g, '');
        if (cardNum.length < 15) {
            showNotification('Número do cartão inválido.');
            return;
        }
    }

    payBtn.disabled = true;
    payBtn.innerHTML = 'Processando pagamento...';

    setTimeout(() => {
        checkoutModal.style.display = 'none';

        const total = calculateCartTotal();

        showNotification(`🎉 Compra realizada com sucesso! Total: R$ ${total.toFixed(2).replace('.', ',')}`);

        cart = [];
        updateCartCount();

        cartModal.style.display = 'none';

        checkoutForm.reset();
        creditFields.style.display = 'block';
        pixFields.style.display = 'none';
        payBtn.disabled = false;
        payBtn.innerHTML = 'Confirmar Pagamento';

        setTimeout(() => {
            showNotification('Obrigado por comprar na Tadashi Wear! Seu pedido foi confirmado.');
        }, 1800);

    }, 1450);
});

// ==================== LISTENERS DOS BOTÕES DE COMPRA ====================
document.querySelectorAll('.buy-btn').forEach(button => {
    button.addEventListener('click', (e) => {
        const card = e.target.closest('.catalog-card');
        addToCart(card);
    });
});

// ==================== NAVEGAÇÃO POR ABAS ====================
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active-pane'));

        button.classList.add('active');
        const tabId = `tab-${button.getAttribute('data-tab')}`;
        document.getElementById(tabId).classList.add('active-pane');

        if (searchInput.value) {
            searchInput.value = '';
            document.querySelectorAll('.catalog-card').forEach(c => c.style.display = '');
        }
    });
});

// ==================== CHAT ASSISTENTE IA (GROQ) ====================

function appendChatBubble(sender, text) {
    const bubbleContainer = document.createElement('div');
    bubbleContainer.classList.add('chat-bubble-container', sender);

    let avatar;

    if (sender === 'user') {
        // Avatar do usuário (anônimo)
        avatar = document.createElement('div');
        avatar.classList.add('chat-avatar');
        avatar.innerHTML = `
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="18" cy="18" r="17" fill="#e0e7f0" stroke="#0b5bd6" stroke-width="2"/>
                <circle cx="18" cy="14" r="6" fill="#0b5bd6"/>
                <path d="M8 30C8 24.477 12.477 20 18 20C23.523 20 28 24.477 28 30" fill="#0b5bd6"/>
            </svg>
        `;
    } else {
        const avatarWrapper = document.createElement('div');
        avatarWrapper.classList.add('ia-avatar-wrapper');

        const avatarImg = document.createElement('gif');
        avatarImg.src = 'ezgif.com-animated-gif-maker.gif'; 
        avatarImg.alt = 'Assistente de Estilo';
        avatarImg.onerror = () => {
            avatarImg.src = 'ezgif.com-animated-gif-maker.gif';
        };

        avatarWrapper.appendChild(avatarImg);
        avatar = avatarWrapper;
    }

    const bubble = document.createElement('div');
    bubble.classList.add('bubble', sender);
    bubble.innerText = text;

    if (sender === 'user') {
        bubbleContainer.appendChild(bubble);
        bubbleContainer.appendChild(avatar);
    } else {
        bubbleContainer.appendChild(avatar);
        bubbleContainer.appendChild(bubble);
    }

    chatMessages.appendChild(bubbleContainer);
    scrollChatToBottom();
}

async function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = '';
    appendChatBubble('user', text);
    chatHistory.push({ role: 'user', content: text });

    loadingIndicator.style.display = 'flex';
    scrollChatToBottom();

    const apiKey = localStorage.getItem('groq_api_key') || localStorage.getItem('openai_api_key');

    if (!apiKey) {
        appendChatBubble('assistant', 'Por favor, configure sua chave do Groq primeiro (botão ⚙️ no canto superior direito do chat).');
        loadingIndicator.style.display = 'none';
        return;
    }

    const systemPrompt = `Você é o "Assistente de Estilo" da Tadashi Wear.
REGRAS OBRIGATÓRIAS:
- Responda SOMENTE perguntas relacionadas a moda, roupas, estilo, tendências, combinações de cores, peças, tamanhos, looks e acessórios.
- Se o usuário perguntar qualquer coisa que NÃO seja sobre moda, responda exatamente:
"Desculpe, sou um assistente especializado em moda e só posso responder perguntas relacionadas a roupas, estilos, tendências e dicas de moda."
- Responda sempre em português brasileiro, de forma amigável, clara e útil.`;

    const messages = [
        { role: "system", content: systemPrompt },
        ...chatHistory.slice(-8)
    ];

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: messages,
                temperature: 0.7,
                max_tokens: 320
            })
        });

        const data = await response.json();

        if (response.ok && data.choices && data.choices[0]) {
            const reply = data.choices[0].message.content;
            appendChatBubble('assistant', reply);
            chatHistory.push({ role: 'assistant', content: reply });
            scrollChatToBottom();
        } else {
            appendChatBubble('assistant', 'Erro ao consultar a IA. Verifique sua chave do Groq.');
            scrollChatToBottom();
        }
    } catch (error) {
        console.error(error);
        appendChatBubble('assistant', 'Erro na comunicação. Tente novamente em instantes.');
        scrollChatToBottom();
    } finally {
        loadingIndicator.style.display = 'none';
        scrollChatToBottom();
    }
}

sendChatBtn.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
});

// ==================== CONFIGURAÇÃO DA CHAVE GROQ (MODAL) ====================
function openApiKeyModal() {
    const modal = document.createElement('div');
    modal.className = 'api-key-modal';
    modal.innerHTML = `
        <div class="api-key-content">
            <h3>Configurar Chave do Assistente IA</h3>
            <p>Cole sua chave do <strong>Groq</strong> (começa com gsk_)</p>
            <input type="text" id="apiKeyInput" placeholder="gsk_..." />
            <div class="api-key-buttons">
                <button id="saveApiKeyBtn">Salvar Chave</button>
                <button id="closeApiKeyBtn">Fechar</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('saveApiKeyBtn').onclick = () => {
        const input = document.getElementById('apiKeyInput').value.trim();
        if (input && (input.startsWith('gsk_') || input.startsWith('sk-'))) {
            localStorage.setItem('groq_api_key', input);
            modal.remove();
            showNotification('Chave salva com sucesso! O Assistente IA está pronto.');
        } else {
            alert('Chave inválida. Use uma chave válida do Groq (gsk_...)');
        }
    };

    document.getElementById('closeApiKeyBtn').onclick = () => modal.remove();
    modal.onclick = (ev) => { if (ev.target === modal) modal.remove(); };
}

function addApiKeyButton() {
    const chatBox = document.querySelector('.concierge-chat-box');
    if (!chatBox || document.getElementById('apiKeyConfigBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'apiKeyConfigBtn';
    btn.innerHTML = '⚙️ Chave IA';
    btn.style.cssText = 'position:absolute; top:12px; right:12px; font-size:11px; padding:5px 11px; background:#f0f4f8; border:1px solid #ccc; border-radius:6px; cursor:pointer; z-index:10;';
    
    btn.onclick = openApiKeyModal;
    chatBox.style.position = 'relative';
    chatBox.appendChild(btn);
}

// ==================== INICIALIZAÇÃO ====================
function init() {
    updateCartCount();
    addApiKeyButton();

    // Botão flutuante do Assistente (canto inferior direito)
    const floatingBtn = document.getElementById('floatingAssistant');
    if (floatingBtn) {
        floatingBtn.addEventListener('click', () => {
            // Ativa a aba do chat (mesmo sem botão no topo)
            document.querySelectorAll('.tab-link').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active-pane'));

            const iaTab = document.getElementById('tab-moda-ia');
            if (iaTab) iaTab.classList.add('active-pane');

            // Scroll suave até o chat
            setTimeout(() => {
                iaTab.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        });
    }

    // Botão de fechar o chat (volta para a aba Início)
    const closeChatBtn = document.getElementById('closeChatBtn');
    if (closeChatBtn) {
        closeChatBtn.addEventListener('click', () => {
            document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active-pane'));
            const inicioTab = document.getElementById('tab-inicio');
            if (inicioTab) inicioTab.classList.add('active-pane');
        });
    }
    
    // Scroll inicial
    setTimeout(() => {
        if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 300);

    // Atalho "?" abre o modal de chave
    document.addEventListener('keydown', (e) => {
        if (e.key === '?' && document.activeElement.tagName === 'BODY') {
            e.preventDefault();
            openApiKeyModal();
        }
    });

    console.log('%c[Tadashi Wear] Loja inicializada com sucesso. Botão flutuante + scroll melhorado.', 'color:#888');
}

init();