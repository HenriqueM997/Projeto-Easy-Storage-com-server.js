const toast = document.getElementById('toast');
const modalDetalhes = document.getElementById('modalDetalhes');
const modalDetalhesConteudo = document.getElementById('modalDetalhesConteudo');
const listaItens = document.getElementById('listaItens');
const resumoContagem = document.getElementById('resumoContagem');

let itensCache = [];

// Toast
function mostrarToast(mensagem, tipo = 'sucesso') {
  const conteudo = document.getElementById('toastConteudo');
  const icone = tipo === 'sucesso' ? '✅' : '❌';
  const corClasse = tipo === 'sucesso'
    ? 'bg-green-100 border-green-300 text-green-800'
    : 'bg-red-100 border-red-300 text-red-800';
  
  conteudo.innerHTML = `<span class="mr-2">${icone}</span><span>${mensagem}</span>`;
  toast.className = `fixed top-4 right-4 z-50 ${corClasse} border rounded-lg shadow-lg p-4 max-w-sm w-full mx-4 transition-opacity opacity-100`;
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('opacity-0');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 4000);
}

// Modal de detalhes
function mostrarModalDetalhesPorId(id) {
  const item = itensCache.find(i => i.id_item === id);
  if (!item) return;

  let condicaoTexto = '';
  let corClasse = '';
  switch (item.condicao) {
    case 'bom': condicaoTexto = 'Bom ✅'; corClasse = 'text-green-600'; break;
    case 'medio': condicaoTexto = 'Médio ⚠️'; corClasse = 'text-yellow-600'; break;
    case 'ruim': condicaoTexto = 'Ruim ❌'; corClasse = 'text-red-600'; break;
    default: condicaoTexto = 'N/A'; corClasse = 'text-gray-600'; break;
  }

  const imagemUrl = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop';

  modalDetalhesConteudo.innerHTML = `
    <img src="${imagemUrl}" alt="${item.nome}" class="w-full h-48 object-cover rounded mb-4">
    <p><strong>Código:</strong> ${item.codigo}</p>
    <p><strong>Nome:</strong> ${item.nome}</p>
    <p><strong>Descrição:</strong> ${item.descricao}</p>
    <p><strong>Condição:</strong> <span class="${corClasse}">${condicaoTexto}</span></p>
    <p><strong>Data de Cadastro:</strong> ${new Date(item.data_entrada).toLocaleDateString('pt-BR')}</p>
  `;
  modalDetalhes.classList.remove('hidden');
}

function fecharModalDetalhes() {
  modalDetalhes.classList.add('hidden');
}

document.addEventListener('click', (e) => {
  if (e.target === modalDetalhes) fecharModalDetalhes();
});

// Buscar estoque
async function carregarEstoque() {
  try {
    const res = await fetch("http://localhost:3000/itens");
    const itens = await res.json();

    itensCache = itens;
    listaItens.innerHTML = '';

    if (!itens || itens.length === 0) {
      listaItens.innerHTML = '<p class="col-span-full text-center text-gray-500 py-8">Estoque vazio. Cadastre itens!</p>';
      resumoContagem.innerHTML = '<p class="text-gray-600">Total de itens no estoque: 0</p>';
      return;
    }

    itens.forEach(item => {
      let corBadge = '';
      let condicaoTextoBadge = '';
      switch (item.condicao) {
        case 'bom': corBadge = 'bg-green-100 text-green-800'; condicaoTextoBadge = 'Bom'; break;
        case 'medio': corBadge = 'bg-yellow-100 text-yellow-800'; condicaoTextoBadge = 'Médio'; break;
        case 'ruim': corBadge = 'bg-red-100 text-red-800'; condicaoTextoBadge = 'Ruim'; break;
        default: corBadge = 'bg-gray-100 text-gray-800'; condicaoTextoBadge = 'N/A';
      }

      const card = document.createElement('div');
      card.className = 'bg-gray-50 rounded-lg p-4 shadow-md hover:shadow-lg transition';
      card.innerHTML = `
        <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=300&h=200&fit=crop" 
             alt="${item.nome}" class="w-full h-48 object-cover rounded mb-3">
        <h3 class="font-semibold text-indigo-700 mb-2">${item.nome}</h3>
        <p class="text-gray-600 mb-2">${item.descricao ? item.descricao.substring(0, 100) + (item.descricao.length > 100 ? '...' : '') : 'Sem descrição'}</p>
        <span class="inline-block px-2 py-1 rounded-full text-xs font-medium ${corBadge} mb-3">${condicaoTextoBadge}</span>
        <button onclick="mostrarModalDetalhesPorId(${item.id_item})" 
                class="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition">
          Ver Detalhes
        </button>
      `;
      listaItens.appendChild(card);
    });

    resumoContagem.innerHTML = `<p class="text-lg font-semibold text-indigo-700">Total de itens no estoque: ${itens.length}</p>`;
  } catch (err) {
    console.error(err);
    mostrarToast("Erro ao carregar estoque", "erro");
  }
}

function atualizarEstoque() {
  carregarEstoque();
  mostrarToast("Estoque atualizado!", "sucesso");
}

window.onload = () => {
  carregarEstoque();
};