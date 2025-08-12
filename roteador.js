// js/roteador.js

const caminho = window.location.pathname;
const nomePagina = caminho.substring(caminho.lastIndexOf('/') + 1);
let pagina = 'amortecedores.html'; // padrão
let titulo = 'Gestão de Amortecedores';

if (nomePagina.includes('clientes')) {
    pagina = 'clientes.html';
    titulo = 'Cadastro de Clientes';
} else if (nomePagina.includes('ordem-servico')) {
    pagina = 'ordem-servico.html';
    titulo = 'Ordem de Serviço';
}

fetch(pagina)
  .then(resp => resp.text())
  .then(html => {
    document.getElementById('titulo-pagina').textContent = titulo;
    document.getElementById('conteudo-pagina').innerHTML = html;
  })
  .catch(erro => {
    document.getElementById('conteudo-pagina').innerHTML = '<p>Erro ao carregar o conteúdo.</p>';
    console.error(erro);
  });
