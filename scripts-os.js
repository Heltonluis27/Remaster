document.addEventListener('DOMContentLoaded', function() {
    // Dados de exemplo (substituir por dados reais do Firebase)
    let clientes = [
        { id: 1, nome: "João Silva", telefone: "(11) 9999-9999", whatsapp: "(11) 99999-9999", veiculo: "Chevrolet Onix 2020" },
        { id: 2, nome: "Maria Oliveira", telefone: "(11) 9888-8888", whatsapp: "(11) 98888-8888", veiculo: "Ford Ka 2018" }
    ];

    let estoque = [
        { id: 1, quantidade: 4, veiculo: 'Celta', posicao: 'Dianteiro', preco: 120.00 },
        { id: 2, quantidade: 3, veiculo: 'Palio', posicao: 'Dianteiro', preco: 150.00 },
        { id: 3, quantidade: 8, veiculo: 'Corolla', posicao: 'Dianteiro', preco: 200.00 },
        { id: 4, quantidade: 4, veiculo: 'Gol G5', posicao: 'Traseiro', preco: 130.00 },
        { id: 5, quantidade: 6, veiculo: 'Celta', posicao: 'Traseiro', preco: 110.00 }
    ];

    let ordensServico = [];
    let servicosAgendados = [
        {
            id: 1,
            clienteId: 1,
            clienteNome: "João Silva",
            veiculo: "Chevrolet Onix 2020",
            servico: "Troca de amortecedores",
            horario: "09:00",
            telefone: "(11) 99999-9999"
        }
    ];

    // Variáveis de controle
    let itensSelecionados = [];
    let editandoOSId = null;

    // Elementos DOM
    const btnNovaOS = document.getElementById('btn-nova-os');
    const btnFiltrar = document.getElementById('btn-filtrar');
    const btnAdicionarItem = document.getElementById('btn-adicionar-item');
    const btnAdicionarItens = document.getElementById('btn-adicionar-itens');
    const btnFiltrarItens = document.getElementById('btn-filtrar-itens');
    const fecharModalNovaBtn = document.getElementById('fechar-modal-nova');
    const fecharModalItensBtn = document.getElementById('fechar-modal-itens');
    const modalNovaOS = document.getElementById('modal-nova-os');
    const modalItens = document.getElementById('modal-itens');
    const formOS = document.getElementById('form-os');

    // Event Listeners
    btnNovaOS.addEventListener('click', abrirModalNovaOS);
    btnFiltrar.addEventListener('click', filtrarOS);
    btnAdicionarItem.addEventListener('click', abrirModalItens);
    btnAdicionarItens.addEventListener('click', adicionarItensSelecionados);
    btnFiltrarItens.addEventListener('click', filtrarItens);
    fecharModalNovaBtn.addEventListener('click', () => fecharModal('modal-nova-os'));
    fecharModalItensBtn.addEventListener('click', () => fecharModal('modal-itens'));
    formOS.addEventListener('submit', salvarOS);

    // Fechar modal ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            fecharModal(event.target.id);
        }
    });

    // Inicialização
    carregarServicosAgendados();
    carregarOrdensServico();
    document.getElementById('filtro-data').value = new Date().toISOString().split('T')[0];

    // ========== FUNÇÕES PRINCIPAIS ========== //

    function carregarServicosAgendados() {
        const container = document.getElementById('cards-agendados');
        container.innerHTML = '';
        
        if (servicosAgendados.length === 0) {
            container.innerHTML = '<p>Nenhum serviço agendado para hoje</p>';
            return;
        }
        
        servicosAgendados.forEach(servico => {
            const card = document.createElement('div');
            card.className = 'card-agendado';
            card.innerHTML = `
                <h4>${servico.clienteNome} <span class="horario">${servico.horario}</span></h4>
                <p><strong>Veículo:</strong> ${servico.veiculo}</p>
                <p><strong>Serviço:</strong> ${servico.servico}</p>
                <button class="btn btn-iniciar-os" data-cliente-id="${servico.clienteId}" data-veiculo="${servico.veiculo}">
                    <i class="fas fa-play"></i> Iniciar OS
                </button>
            `;
            container.appendChild(card);
        });

        // Adicionar event listeners aos botões dinâmicos
        document.querySelectorAll('.btn-iniciar-os').forEach(btn => {
            btn.addEventListener('click', function() {
                const clienteId = parseInt(this.getAttribute('data-cliente-id'));
                const veiculo = this.getAttribute('data-veiculo');
                abrirModalNovaOS(clienteId, veiculo);
            });
        });
    }

    function carregarOrdensServico(filtroStatus = 'todos') {
        const tbody = document.getElementById('corpo-tabela-os');
        tbody.innerHTML = '';
        
        if (ordensServico.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8">Nenhuma ordem de serviço cadastrada</td></tr>';
            return;
        }
        
        ordensServico.forEach(os => {
            if (filtroStatus !== 'todos' && os.status !== filtroStatus) return;
            
            const cliente = clientes.find(c => c.id === os.clienteId) || {};
            const itensDescricao = os.itens.map(item => {
                const itemEstoque = estoque.find(e => e.id === item.id);
                return itemEstoque ? `${item.quantidade}x ${itemEstoque.veiculo}` : '';
            }).join(', ');
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${os.id}</td>
                <td>${cliente.nome || 'Cliente não encontrado'}</td>
                <td>${os.veiculo}</td>
                <td>${os.servico}</td>
                <td>${itensDescricao}</td>
                <td><span class="status-os status-${os.status}">${getStatusText(os.status)}</span></td>
                <td>${formatarData(os.data)}</td>
                <td>
                    <button class="btn btn-editar-os" data-os-id="${os.id}">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    ${os.status !== 'concluido' ? `
                    <button class="btn btn-concluir-os" data-os-id="${os.id}">
                        <i class="fas fa-check"></i> Concluir
                    </button>
                    ` : ''}
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Adicionar event listeners aos botões dinâmicos
        document.querySelectorAll('.btn-editar-os').forEach(btn => {
            btn.addEventListener('click', function() {
                const osId = parseInt(this.getAttribute('data-os-id'));
                editarOS(osId);
            });
        });

        document.querySelectorAll('.btn-concluir-os').forEach(btn => {
            btn.addEventListener('click', function() {
                const osId = parseInt(this.getAttribute('data-os-id'));
                concluirOS(osId);
            });
        });
    }

    function abrirModalNovaOS(clienteId = null, veiculo = '') {
        try {
            editandoOSId = null;
            itensSelecionados = [];
            
            document.getElementById('titulo-modal').textContent = 'Nova Ordem de Serviço';
            document.getElementById('form-os').reset();
            document.getElementById('itens-os').innerHTML = '';
            document.getElementById('os-valor').value = 'R$ 0,00';
            document.getElementById('os-data').value = new Date().toISOString().split('T')[0];
            
            // Carregar clientes no select
            const selectCliente = document.getElementById('os-cliente');
            selectCliente.innerHTML = '<option value="">Selecione um cliente</option>';
            
            clientes.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.id;
                option.textContent = `${cliente.nome} - ${cliente.veiculo}`;
                if (clienteId && cliente.id === clienteId) {
                    option.selected = true;
                }
                selectCliente.appendChild(option);
            });
            
            if (veiculo) {
                document.getElementById('os-veiculo').value = veiculo;
            }
            
            modalNovaOS.style.display = 'block';
        } catch (error) {
            console.error('Erro ao abrir modal de nova OS:', error);
            alert('Não foi possível abrir o formulário de nova OS');
        }
    }

    function abrirModalItens() {
        try {
            if (estoque.length === 0) {
                alert('Nenhum item disponível no estoque');
                return;
            }
            
            const tbody = document.getElementById('corpo-tabela-itens');
            tbody.innerHTML = '';
            
            estoque.forEach(item => {
                if (item.quantidade > 0) {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><input type="checkbox" class="item-checkbox" data-id="${item.id}"></td>
                        <td>${item.veiculo}</td>
                        <td>${item.posicao}</td>
                        <td>${item.quantidade}</td>
                        <td>R$ ${item.preco.toFixed(2)}</td>
                        <td><input type="number" min="1" max="${item.quantidade}" value="1" class="item-quantidade"></td>
                    `;
                    tbody.appendChild(tr);
                }
            });
            
            modalItens.style.display = 'block';
        } catch (error) {
            console.error('Erro ao abrir modal de itens:', error);
            alert('Não foi possível carregar os itens do estoque');
        }
    }

    function adicionarItensSelecionados(event) {
        event.preventDefault();
        event.stopPropagation();
        
        try {
            const checkboxes = document.querySelectorAll('.item-checkbox:checked');
            
            if (checkboxes.length === 0) {
                alert('Selecione pelo menos um item para adicionar');
                return;
            }

            checkboxes.forEach(checkbox => {
                const itemId = parseInt(checkbox.dataset.id);
                const quantidadeInput = checkbox.closest('tr').querySelector('.item-quantidade');
                const quantidade = parseInt(quantidadeInput.value) || 1;
                
                const itemEstoque = estoque.find(item => item.id === itemId);
                if (!itemEstoque) return;

                const itemExistenteIndex = itensSelecionados.findIndex(item => item.id === itemId);
                
                if (itemExistenteIndex !== -1) {
                    itensSelecionados[itemExistenteIndex].quantidade += quantidade;
                } else {
                    itensSelecionados.push({
                        id: itemId,
                        quantidade: quantidade,
                        preco: itemEstoque.preco,
                        veiculo: itemEstoque.veiculo,
                        posicao: itemEstoque.posicao
                    });
                }
            });

            atualizarListaItensOS();
            fecharModal('modal-itens');
        } catch (error) {
            console.error('Erro ao adicionar itens:', error);
            alert('Ocorreu um erro ao adicionar os itens');
        }
    }

    function atualizarListaItensOS() {
        const tbody = document.getElementById('itens-os');
        tbody.innerHTML = '';
        
        itensSelecionados.forEach((item, index) => {
            const total = item.quantidade * item.preco;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.veiculo}</td>
                <td>${item.posicao}</td>
                <td>${item.quantidade}</td>
                <td>R$ ${item.preco.toFixed(2)}</td>
                <td>R$ ${total.toFixed(2)}</td>
                <td>
                    <button class="btn btn-excluir-item" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Adicionar event listeners aos botões de excluir
        document.querySelectorAll('.btn-excluir-item').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                removerItemOS(index);
            });
        });
        
        atualizarTotalOS();
    }

    function removerItemOS(index) {
        itensSelecionados.splice(index, 1);
        atualizarListaItensOS();
    }

    function atualizarTotalOS() {
        const total = itensSelecionados.reduce((sum, item) => sum + (item.quantidade * item.preco), 0);
        document.getElementById('os-valor').value = `R$ ${total.toFixed(2)}`;
    }

    function editarOS(id) {
        try {
            const os = ordensServico.find(os => os.id === id);
            if (!os) {
                alert('Ordem de serviço não encontrada');
                return;
            }
            
            editandoOSId = id;
            document.getElementById('titulo-modal').textContent = 'Editar Ordem de Serviço';
            document.getElementById('os-id').value = os.id;
            document.getElementById('os-cliente').value = os.clienteId;
            document.getElementById('os-veiculo').value = os.veiculo;
            document.getElementById('os-placa').value = os.placa;
            document.getElementById('os-servico').value = os.servico;
            document.getElementById('os-data').value = new Date(os.data).toISOString().split('T')[0];
            
            itensSelecionados = [...os.itens];
            atualizarListaItensOS();
            
            modalNovaOS.style.display = 'block';
        } catch (error) {
            console.error('Erro ao editar OS:', error);
            alert('Não foi possível carregar a ordem de serviço para edição');
        }
    }

    function concluirOS(id) {
        if (confirm('Deseja marcar esta ordem de serviço como concluída?')) {
            const osIndex = ordensServico.findIndex(os => os.id === id);
            if (osIndex !== -1) {
                ordensServico[osIndex].status = 'concluido';
                carregarOrdensServico();
            }
        }
    }

    function salvarOS(event) {
        event.preventDefault();
        
        try {
            const osId = editandoOSId || Math.max(...ordensServico.map(os => os.id), 0) + 1;
            const clienteId = parseInt(document.getElementById('os-cliente').value);
            const veiculo = document.getElementById('os-veiculo').value;
            const placa = document.getElementById('os-placa').value;
            const servico = document.getElementById('os-servico').value;
            const data = document.getElementById('os-data').value;
            
            if (!clienteId || !veiculo || !servico || !data) {
                alert('Preencha todos os campos obrigatórios');
                return;
            }
            
            if (itensSelecionados.length === 0) {
                alert('Adicione pelo menos um item à ordem de serviço');
                return;
            }
            
            const valorTotal = itensSelecionados.reduce((sum, item) => sum + (item.quantidade * item.preco), 0);
            
            const osData = {
                id: osId,
                clienteId,
                veiculo,
                placa,
                servico,
                itens: [...itensSelecionados],
                status: editandoOSId ? ordensServico.find(os => os.id === osId).status : 'aberto',
                data: new Date(data),
                valorTotal
            };
            
            if (editandoOSId) {
                const osIndex = ordensServico.findIndex(os => os.id === osId);
                ordensServico[osIndex] = osData;
            } else {
                ordensServico.push(osData);
            }
            
            fecharModal('modal-nova-os');
            carregarOrdensServico();
            alert('Ordem de serviço salva com sucesso!');
        } catch (error) {
            console.error('Erro ao salvar OS:', error);
            alert('Ocorreu um erro ao salvar a ordem de serviço');
        }
    }

    function filtrarOS() {
        const status = document.getElementById('filtro-status').value;
        carregarOrdensServico(status);
    }

    function filtrarItens() {
        const termo = document.getElementById('pesquisa-item').value.toLowerCase();
        const linhas = document.querySelectorAll('#corpo-tabela-itens tr');
        
        linhas.forEach(linha => {
            const texto = linha.textContent.toLowerCase();
            linha.style.display = texto.includes(termo) ? '' : 'none';
        });
    }

    function fecharModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    function getStatusText(status) {
        const statusMap = {
            'aberto': 'Aberto',
            'atendimento': 'Em Atendimento',
            'aguardando': 'Aguardando Peças',
            'concluido': 'Concluído'
        };
        return statusMap[status] || status;
    }

    function formatarData(data) {
        if (!(data instanceof Date)) {
            data = new Date(data);
        }
        return data.toLocaleDateString('pt-BR');
    }
});