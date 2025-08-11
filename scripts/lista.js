
        // Firebase configuration
      const firebaseConfig = window.firebaseConfig;
        
        function logout() {
        firebase.auth().signOut()
        .then(() => {
            window.location.href = 'login.html'; // redirecionar após logout
        })
        .catch((error) => {
            alert('Erro ao sair: ' + error.message);
        });
}

        // Initialize Firebase
        const app = firebase.initializeApp(firebaseConfig);
        const database = firebase.database();
        
        // DOM Elements
        const domElements = {
            loading: document.getElementById('loading'),
            emptyState: document.getElementById('emptyState'),
            errorState: document.getElementById('errorState'),
            errorMessage: document.getElementById('errorMessage'),
            customersList: document.getElementById('customersList'),
            confirmationDialog: document.getElementById('confirmationDialog'),
            cancelDelete: document.getElementById('cancelDelete'),
            confirmDelete: document.getElementById('confirmDelete')
        };

        // Global variables
        let currentCustomerId = null;

        // Verificar elementos essenciais
        function checkEssentialElements() {
            for (const [key, element] of Object.entries(domElements)) {
                if (!element) {
                    throw new Error(`Elemento não encontrado: ${key}`);
                }
            }
        }

        // Format date
        function formatDate(timestamp) {
            try {
                if (!timestamp) return 'Data desconhecida';
                
                const date = new Date(timestamp);
                if (isNaN(date)) return 'Data inválida';
                
                return date.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            } catch (error) {
                console.error('Erro ao formatar data:', error);
                return 'Data desconhecida';
            }
        }

        // Format phone number
        function formatPhone(phone) {
            if (!phone) return 'Telefone não informado';
            
            try {
                // Remove all non-digit characters
                const cleaned = phone.replace(/\D/g, '');
                
                // Apply pattern (XX) XXXXX-XXXX
                const match = cleaned.match(/^(\d{2})(\d{5})(\d{4})$/);
                if (match) {
                    return `(${match[1]}) ${match[2]}-${match[3]}`;
                }
                
                return phone || 'Telefone não informado';
            } catch (error) {
                console.error('Erro ao formatar telefone:', error);
                return phone || 'Telefone não informado';
            }
        }

        // Show error state
        function showError(message) {
            domElements.loading.classList.add('hidden');
            domElements.emptyState.classList.add('hidden');
            domElements.customersList.classList.add('hidden');
            
            domElements.errorMessage.textContent = message;
            domElements.errorState.classList.remove('hidden');
        }

        // Delete customer
        async function deleteCustomer(customerId) {
            try {
                await database.ref(`clientes/${customerId}`).remove();
                return true;
            } catch (error) {
                console.error('Erro ao excluir cliente:', error);
                return false;
            }
        }


        // Show confirmation dialog
        function showConfirmationDialog(customerId) {
            currentCustomerId = customerId;
            domElements.confirmationDialog.classList.remove('hidden');
        }

        // Hide confirmation dialog
        function hideConfirmationDialog() {
            domElements.confirmationDialog.classList.add('hidden');
            currentCustomerId = null;
        }

// Load customers from Firebase
function loadCustomers() {
    try {
        checkEssentialElements();
        
        // Mostrar estado de carregamento
        domElements.loading.classList.remove('hidden');
        domElements.emptyState.classList.add('hidden');
        domElements.errorState.classList.add('hidden');
        domElements.customersList.classList.add('hidden');

        // Referência para 'clientes'
        database.ref('clientes').on('value', (snapshot) => {
            try {
                domElements.loading.classList.add('hidden');
                
                const customers = snapshot.val();
                
                if (!customers || Object.keys(customers).length === 0) {
                    domElements.emptyState.classList.remove('hidden');
                    return;
                }
                
                // Limpar lista (exceto o template)
                const existingCustomers = domElements.customersList.querySelectorAll('.customer-item');
                existingCustomers.forEach(customer => customer.remove());
                
                // Adicionar cada cliente
                Object.entries(customers).forEach(([key, customer]) => {
                    const template = document.querySelector('.customer-template').cloneNode(true);
                    template.classList.remove('customer-template', 'hidden');
                    template.classList.add('customer-item');
                    template.dataset.customerId = key;
                    
                    // Preencher dados
                    const nameElement = template.querySelector('.customer-name');
                    const phoneElement = template.querySelector('.customer-phone');
                    const dateElement = template.querySelector('.customer-date-value');
                    const deleteBtn = template.querySelector('.delete-btn');
                    const whatsappBtn = template.querySelector('.whatsapp-btn');
                    const whatsappLink = formatWhatsAppLink(customer.telefone);
                    
                    // Nome completo
                    const fullName = `${customer.nome || ''} ${customer.sobrenome || ''}`.trim();
                    nameElement.textContent = fullName || 'Nome não informado';
                    
                    // Telefone formatado
                    phoneElement.textContent = formatPhone(customer.telefone);
                    
                    // Data formatada
                    dateElement.textContent = formatDate(customer.dataCadastro);
                    
                    // Configurar botão do WhatsApp
                    if (whatsappLink) {
                        whatsappBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            window.open(whatsappLink, '_blank');
                        });
                    } else {
                        whatsappBtn.style.display = 'none';
                    }
                    
                    // Evento para deletar
                    deleteBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        showConfirmationDialog(key);
                    });
                    
                    domElements.customersList.appendChild(template);
                });
                
                domElements.customersList.classList.remove('hidden');
            } catch (error) {
                console.error('Erro ao processar clientes:', error);
                showError('Erro ao processar os dados dos clientes.');
            }
        }, (error) => {
            console.error('Erro ao carregar clientes:', error);
            showError('Não foi possível conectar ao banco de dados.');
        });
    } catch (error) {
        console.error('Erro inicial:', error);
        showError('Erro ao inicializar a aplicação.');
    }
}
        // Função para formatar número para link do WhatsApp
function formatWhatsAppLink(phone) {
    if (!phone) return null;
    
    try {
        // Remove tudo que não é dígito
        const cleaned = phone.replace(/\D/g, '');
        
        // Verifica se tem o DDI (55 para Brasil)
        let number = cleaned;
        if (!number.startsWith('55')) {
            number = '55' + number;
        }
        
        return `https://wa.me/${number}`;
    } catch (error) {
        console.error('Erro ao formatar para WhatsApp:', error);
        return null;
    }
}

        // Initialize when page loads
        document.addEventListener('DOMContentLoaded', () => {
            try {
                // Event listeners for confirmation dialog
                domElements.cancelDelete.addEventListener('click', hideConfirmationDialog);
                
                domElements.confirmDelete.addEventListener('click', async () => {
                    if (!currentCustomerId) return;
                    
                    domElements.confirmDelete.disabled = true;
                    domElements.confirmDelete.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Excluindo...';
                    
                    const success = await deleteCustomer(currentCustomerId);
                    
                    if (success) {
                        hideConfirmationDialog();
                        // Atualiza a lista automaticamente pelo listener do Firebase
                    } else {
                        alert('Erro ao excluir cliente. Tente novamente.');
                        hideConfirmationDialog();
                    }
                    
                    domElements.confirmDelete.disabled = false;
                    domElements.confirmDelete.textContent = 'Excluir';
                });
                
                loadCustomers();
            } catch (error) {
                console.error('Erro fatal:', error);
                showError('Erro crítico ao carregar a página.');
            }
        });



async function enviarPromocao() {
  const mensagem = document.getElementById('mensagemPromocao').value;
  
  // Chamar sua Cloud Function ou API
  const response = await fetch('https://sua-cloud-function-url/enviarPromocoes', {
    method: 'POST',
    body: JSON.stringify({ mensagem }),
    headers: { 'Content-Type': 'application/json' }
  });
  
  const result = await response.json();
  alert(result);
}
    function openPromoModal() {
    document.getElementById('promoModal').classList.remove('hidden');
    document.getElementById('mensagemPromocao').value = '';
    document.getElementById('promoProgress').classList.add('hidden');
}

function closePromoModal() {
    document.getElementById('promoModal').classList.add('hidden');
}
async function enviarPromocao() {
    const mensagem = document.getElementById('mensagemPromocao').value.trim();
    const sendBtn = document.getElementById('sendPromoBtn');
    const progressDiv = document.getElementById('promoProgress');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const promoStatus = document.getElementById('promoStatus');
    
    if (!mensagem) {
        alert('Por favor, digite a mensagem de promoção');
        return;
    }
    
    try {
        // Desabilitar botão e mostrar progresso
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Enviando...';
        progressDiv.classList.remove('hidden');
        
        // Obter todos os clientes
        const snapshot = await database.ref('clientes').once('value');
        const clientes = snapshot.val();
        
        if (!clientes || Object.keys(clientes).length === 0) {
            promoStatus.textContent = 'Nenhum cliente cadastrado para enviar promoção.';
            return;
        }
        
        const clientesArray = Object.entries(clientes);
        const totalClientes = clientesArray.length;
        let enviados = 0;
        let erros = 0;
        
        // Atualizar progresso
        progressText.textContent = `0/${totalClientes}`;
        progressBar.style.width = '0%';
        promoStatus.textContent = 'Preparando envio...';
        
        // Enviar para cada cliente
        for (const [id, cliente] of clientesArray) {
            try {
                const telefone = cliente.telefone?.replace(/\D/g, '');
                
                if (telefone && telefone.length >= 10) {

                    const now = new Date();
                    const day = String(now.getDate()).padStart(2, '0');     // Dia (2 dígitos)
                    const month = String(now.getMonth() + 1).padStart(2, '0'); // Mês (2 dígitos)
                    const year = now.getFullYear();                         // Ano (4 dígitos)  

                    // Registrar no Firebase que foi enviado
                        await database.ref(`promocoes_pendentes/ ||${mensagem} || Mandado_DIA: ${year} ${month} ${day}`).push({
                         mensagem: mensagem,
                         dataEnvio: Date.now()
                            });
                    
                    enviados++;
                } else {
                    erros++;
                }
            } catch (error) {
                console.error(`Erro ao enviar para ${cliente.nome}:`, error);
                erros++;
            }
            
            // Atualizar progresso
            const progresso = Math.round((enviados + erros) / totalClientes * 100);
            progressBar.style.width = `${progresso}%`;
            progressText.textContent = `${enviados + erros}/${totalClientes}`;
            promoStatus.textContent = `Enviados: ${enviados} | Erros: ${erros}`;
            
            // Pequeno delay entre envios para evitar bloqueio
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Resultado final
        promoStatus.textContent = `Concluído! Enviados: ${enviados} | Erros: ${erros}`;
        alert(`Promoção enviada para ${enviados} clientes com ${erros} erros.`);
        
    } catch (error) {
        console.error('Erro ao enviar promoções:', error);
        promoStatus.textContent = 'Erro ao enviar promoções: ' + error.message;
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Enviar';
    }
}
    document.addEventListener('DOMContentLoaded', () => {
    const emojiButton = document.getElementById('emojiButton');
    const emojiPicker = document.getElementById('emojiPicker');
    const textArea = document.getElementById('mensagemPromocao');

    // Mostrar/ocultar o emoji picker
    emojiButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation(); // Impede a propagação do evento
        emojiPicker.classList.toggle('hidden');
    });

    // Inserir emoji no textarea quando selecionado
    emojiPicker.addEventListener('emoji-click', (event) => {
        const emoji = event.detail.unicode;
        const startPos = textArea.selectionStart;
        const endPos = textArea.selectionEnd;
        
        textArea.value = textArea.value.substring(0, startPos) + 
                       emoji + 
                       textArea.value.substring(endPos);
        
        textArea.selectionStart = textArea.selectionEnd = startPos + emoji.length;
        textArea.focus();
        
        // Não fechamos o picker automaticamente após seleção
    });

    // Fechar o emoji picker apenas quando clicar fora
    document.addEventListener('click', (e) => {
        // Verifica se o clique foi fora do botão e do picker
        if (!emojiButton.contains(e.target) && !emojiPicker.contains(e.target)) {
            emojiPicker.classList.add('hidden');
        }
    });

    // Adiciona um evento específico para o picker para evitar fechamento acidental
    emojiPicker.addEventListener('click', (e) => {
        e.stopPropagation(); // Impede que o evento chegue ao document
    });
});

    