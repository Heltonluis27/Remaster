// Dados iniciais do estoque
let estoque = [
    { id: 1, quantidade: 1, veiculo: 'T-Cross', posicao: 'Dianteiro', preco: 0 },
    { id: 2, quantidade: 4, veiculo: 'Celta', posicao: 'Dianteiro', preco: 0 },
    { id: 3, quantidade: 3, veiculo: 'Palio', posicao: 'Dianteiro', preco: 0 },
    { id: 4, quantidade: 3, veiculo: 'Corolla', posicao: 'Dianteiro', preco: 0 },
    { id: 5, quantidade: 2, veiculo: 'Strada Adventure', posicao: 'Dianteiro', preco: 0 },
    { id: 6, quantidade: 5, veiculo: 'Jeep', posicao: 'Dianteiro', preco: 0 },
    { id: 7, quantidade: 1, veiculo: 'Onix', posicao: 'Dianteiro', preco: 0 },
    { id: 8, quantidade: 3, veiculo: 'Gran Siena', posicao: 'Dianteiro', preco: 0 },
    { id: 9, quantidade: 1, veiculo: 'Gol (Comum)', posicao: 'Dianteiro', preco: 0 },
    { id: 10, quantidade: 1, veiculo: 'Wolks G5', posicao: 'Dianteiro', preco: 0 },
    { id: 11, quantidade: 2, veiculo: 'Civic', posicao: 'Dianteiro', preco: 0 },
    { id: 12, quantidade: 8, veiculo: 'Corolla', posicao: 'Dianteiro', preco: 0 },
    { id: 13, quantidade: 4, veiculo: 'Gol G5', posicao: 'Traseiro', preco: 0 },
    { id: 14, quantidade: 3, veiculo: 'Gol (Comum)', posicao: 'Traseiro', preco: 0 },
    { id: 15, quantidade: 2, veiculo: 'Palio', posicao: 'Traseiro', preco: 0 },
    { id: 16, quantidade: 2, veiculo: 'Uno', posicao: 'Traseiro', preco: 0 },
    { id: 17, quantidade: 1, veiculo: 'Space Fox', posicao: 'Traseiro', preco: 0 },
    { id: 18, quantidade: 6, veiculo: 'Celta', posicao: 'Traseiro', preco: 0 },
    { id: 19, quantidade: 1, veiculo: 'Cobalt', posicao: 'Traseiro', preco: 0 },
    { id: 20, quantidade: 1, veiculo: 'HB20', posicao: 'Traseiro', preco: 0 },
    { id: 21, quantidade: 1, veiculo: 'Linea', posicao: 'Traseiro', preco: 0 },
    { id: 22, quantidade: 1, veiculo: 'Onix', posicao: 'Traseiro', preco: 0 },
    { id: 23, quantidade: 7, veiculo: 'Palio', posicao: 'Traseiro', preco: 0 },
    { id: 24, quantidade: 2, veiculo: 'Uno Novo', posicao: 'Traseiro', preco: 0 },
    { id: 25, quantidade: 2, veiculo: 'EcoSport', posicao: 'Traseiro', preco: 0 },
    { id: 26, quantidade: 2, veiculo: 'Corolla', posicao: 'Traseiro', preco: 0 },
    { id: 27, quantidade: 1, veiculo: 'Amortecedor Corolla 98/02', posicao: 'Outros', preco: 0 }
];

let editandoItemId = null;

// Função para carregar os itens na tabela
function carregarEstoque(filtroPosicao = '', filtroVeiculo = '') {
    const tbody = document.getElementById('corpo-tabela');
    tbody.innerHTML = '';

    estoque.forEach(item => {
        // Aplicar filtros
        if (filtroPosicao && item.posicao !== filtroPosicao) return;
        if (filtroVeiculo && !item.veiculo.toLowerCase().includes(filtroVeiculo.toLowerCase())) return;

        const tr = document.createElement('tr');
        
        // Destacar itens com baixo estoque
        const classeQuantidade = item.quantidade <= 2 ? 'baixo-estoque' : '';
        
        tr.innerHTML = `
            <td class="${classeQuantidade}">${item.quantidade}</td>
            <td>${item.veiculo}</td>
            <td>${item.posicao}</td>
            <td>${item.preco.toFixed(2).replace('.', ',')}</td>
            <td>
                <button class="btn btn-editar-estoque" onclick="editarItem(${item.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-excluir-estoque" onclick="excluirItem(${item.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

// Função para filtrar o estoque
function filtrarEstoque() {
    const posicao = document.getElementById('filtro-posicao').value;
    const veiculo = document.getElementById('pesquisa-estoque').value;
    carregarEstoque(posicao, veiculo);
}

// Função para abrir o modal para adicionar item
function abrirModalItem() {
    editandoItemId = null;
    document.getElementById('titulo-modal').textContent = 'Adicionar Novo Item';
    document.getElementById('form-item').reset();
    document.getElementById('modal-item').style.display = 'block';
}

// Função para editar um item
function editarItem(id) {
    const item = estoque.find(item => item.id === id);
    if (!item) return;

    editandoItemId = id;
    document.getElementById('titulo-modal').textContent = 'Editar Item';
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-veiculo').value = item.veiculo;
    document.getElementById('item-posicao').value = item.posicao;
    document.getElementById('item-quantidade').value = item.quantidade;
    document.getElementById('item-preco').value = item.preco;
    document.getElementById('modal-item').style.display = 'block';
}

// Função para excluir um item
function excluirItem(id) {
    if (confirm('Tem certeza que deseja excluir este item do estoque?')) {
        estoque = estoque.filter(item => item.id !== id);
        carregarEstoque();
    }
}

// Função para fechar o modal
function fecharModal() {
    document.getElementById('modal-item').style.display = 'none';
}

// Salvar item (adicionar ou editar)
document.getElementById('form-item').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const veiculo = document.getElementById('item-veiculo').value;
    const posicao = document.getElementById('item-posicao').value;
    const quantidade = parseInt(document.getElementById('item-quantidade').value);
    const preco = parseFloat(document.getElementById('item-preco').value);
    
    if (editandoItemId) {
        // Editar item existente
        const index = estoque.findIndex(item => item.id === editandoItemId);
        if (index !== -1) {
            estoque[index] = { ...estoque[index], veiculo, posicao, quantidade, preco };
        }
    } else {
        // Adicionar novo item
        const novoId = estoque.length > 0 ? Math.max(...estoque.map(item => item.id)) + 1 : 1;
        estoque.push({
            id: novoId,
            veiculo,
            posicao,
            quantidade,
            preco
        });
    }
    
    fecharModal();
    carregarEstoque();
    this.reset();
});

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('modal-item');
    if (event.target === modal) {
        fecharModal();
    }
};

// Carregar estoque quando a página for carregada
document.addEventListener('DOMContentLoaded', function() {
    carregarEstoque();
});