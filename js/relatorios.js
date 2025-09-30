const miniMenu = document.getElementById('miniMenu');
const toast = document.getElementById('toast');
const modalConfirmacao = document.getElementById('modalConfirmacao');
const modalDetalhes = document.getElementById('modalDetalhes');
const modalMensagem = document.getElementById('modalMensagem');
const modalDetalhesConteudo = document.getElementById('modalDetalhesConteudo');
const btnConfirmar = document.getElementById('btnConfirmar');
const btnCancelar = document.getElementById('btnCancelar');

// ================= Toast =================
function mostrarToast(mensagem, tipo = 'sucesso') {
  const conteudo = document.getElementById('toastConteudo');
  const icone = tipo === 'sucesso' ? '✅' : '❌';
  const corClasse = tipo === 'sucesso'
    ? 'bg-green-100 border-green-300 text-green-800'
    : 'bg-red-100 border-red-300 text-red-800';

  conteudo.innerHTML = `
    <span class="mr-2">${icone}</span>
    <span>${mensagem}</span>
  `;
  toast.className = `fixed top-4 right-4 z-50 ${corClasse} border rounded-lg shadow-lg p-4 max-w-sm w-full mx-4 transition-opacity duration-300 opacity-100`;
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('opacity-0');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 4000);
}

// ================= Modal =================
function confirmarAcao(mensagem, callback) {
  modalMensagem.textContent = mensagem;
  modalConfirmacao.classList.remove('hidden');

  const confirmarHandler = () => {
    modalConfirmacao.classList.add('hidden');
    btnConfirmar.removeEventListener('click', confirmarHandler);
    btnCancelar.removeEventListener('click', cancelarHandler);
    callback(true);
  };

  const cancelarHandler = () => {
    modalConfirmacao.classList.add('hidden');
    btnConfirmar.removeEventListener('click', confirmarHandler);
    btnCancelar.removeEventListener('click', cancelarHandler);
    callback(false);
  };

  btnConfirmar.addEventListener('click', confirmarHandler);
  btnCancelar.addEventListener('click', cancelarHandler);
}

function mostrarModalDetalhes(dados) {
  let condicaoTexto = '';
  switch (dados.condicao) {
    case 'bom': condicaoTexto = 'Bom ✅'; break;
    case 'medio': condicaoTexto = 'Médio ⚠️'; break;
    case 'ruim': condicaoTexto = 'Ruim ❌'; break;
    default: condicaoTexto = 'N/A'; break;
  }

  modalDetalhesConteudo.innerHTML = `
    <p><strong>Código:</strong> ${dados.codigo}</p>
    <p><strong>Nome:</strong> ${dados.nome}</p>
    <p><strong>Descrição:</strong> ${dados.descricao}</p>
    <p><strong>Condição:</strong> ${condicaoTexto}</p>
    <p><strong>Data de Cadastro:</strong> ${dados.data_entrada ? new Date(dados.data_entrada).toLocaleDateString('pt-BR') : 'N/A'}</p>
    ${dados.data_saida ? `<p><strong>Data de Saída:</strong> ${new Date(dados.data_saida).toLocaleDateString('pt-BR')}</p>` : ''}
  `;
  modalDetalhes.classList.remove('hidden');
}

function fecharModalDetalhes() {
  modalDetalhes.classList.add('hidden');
}

document.addEventListener('click', (e) => {
  if (e.target === modalConfirmacao) modalConfirmacao.classList.add('hidden');
  if (e.target === modalDetalhes) modalDetalhes.classList.add('hidden');
});

window.onload = () => {
  atualizarRelatorioMes();
  atualizarRelatorioSaida();

  document.addEventListener('click', (e) => {
    if (!miniMenu.contains(e.target) && !e.target.classList.contains('btn-editar')) {
      miniMenu.classList.add('hidden');
    }
  });
};

// ================= Relatório do mês =================
async function atualizarRelatorioMes() {
  try {
    let response = await fetch("http://localhost:3000/itens");
    let itens = await response.json();
    const tbody = document.querySelector("#tabelaRelatorioMes tbody");
    tbody.innerHTML = "";

    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();

    itens
      .filter(item => {
        const dataItem = new Date(item.data_entrada);
        return dataItem.getMonth() === mesAtual && dataItem.getFullYear() === anoAtual;
      })
      .forEach((item) => {
        let condicaoTexto = '';
        let corClasse = '';
        switch (item.condicao) {
          case 'bom': condicaoTexto = 'Bom'; corClasse = 'bg-green-100'; break;
          case 'medio': condicaoTexto = 'Médio'; corClasse = 'bg-yellow-100'; break;
          case 'ruim': condicaoTexto = 'Ruim'; corClasse = 'bg-red-100'; break;
        }

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="py-3 px-4 border-b border-gray-200">${item.codigo}</td>
          <td class="py-3 px-4 border-b border-gray-200">${item.nome}</td>
          <td class="py-3 px-4 border-b border-gray-200">${item.descricao}</td>
          <td class="py-3 px-4 border-b border-gray-200 ${corClasse}">${condicaoTexto}</td>
          <td class="py-3 px-4 border-b border-gray-200">${new Date(item.data_entrada).toLocaleDateString('pt-BR')}</td>
          <td class="py-3 px-4 border-b border-gray-200">
            <button class="btn-editar bg-yellow-400 text-black px-3 py-1 rounded hover:bg-yellow-500"
                    onclick='mostrarModalDetalhes(${JSON.stringify(item)})'>
              Ver
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
  } catch (err) {
    console.error("Erro ao carregar itens:", err);
    mostrarToast("Erro ao carregar dados do estoque", "erro");
  }
}

// ================= Relatório de saídas =================
async function atualizarRelatorioSaida() {
  try {
    let response = await fetch("http://localhost:3000/saida");
    let removidos = await response.json();

    const tbody = document.querySelector("#tabelaRelatorioSaida tbody");
    tbody.innerHTML = "";

    removidos.forEach((item) => {
      let condicaoTexto = '';
      let corClasse = '';
      switch (item.condicao) {
        case 'bom': condicaoTexto = 'Bom'; corClasse = 'bg-green-100'; break;
        case 'medio': condicaoTexto = 'Médio'; corClasse = 'bg-yellow-100'; break;
        case 'ruim': condicaoTexto = 'Ruim'; corClasse = 'bg-red-100'; break;
      }

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="py-3 px-4 border-b border-gray-200">${item.codigo}</td>
        <td class="py-3 px-4 border-b border-gray-200">${item.nome}</td>
        <td class="py-3 px-4 border-b border-gray-200">${item.descricao}</td>
        <td class="py-3 px-4 border-b border-gray-200 ${corClasse}">${condicaoTexto}</td>
        <td class="py-3 px-4 border-b border-gray-200">${new Date(item.data_saida).toLocaleDateString('pt-BR')}</td>
        <td class="py-3 px-4 border-b border-gray-200">
          <button class="btn-editar bg-yellow-400 text-black px-3 py-1 rounded hover:bg-yellow-500"
                  onclick='mostrarModalDetalhes(${JSON.stringify(item)})'>
            Ver
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Erro ao carregar itens removidos:", err);
    mostrarToast("Erro ao carregar itens removidos", "erro");
  }
}

// ================= Exportar PDF =================
async function exportarPDFMes() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let response = await fetch("http://localhost:3000/itens");
  let itens = await response.json();

  const mesAtual = new Date().getMonth();
  const anoAtual = new Date().getFullYear();
  const itensFiltrados = itens.filter(item => {
    const dataItem = new Date(item.data_entrada);
    return dataItem.getMonth() === mesAtual && dataItem.getFullYear() === anoAtual;
  });

  doc.setFontSize(16);
  doc.text(`Relatório: Itens Cadastrados (${new Date().toLocaleDateString('pt-BR', { month: 'long' })} ${anoAtual})`, 14, 20);

  if (itensFiltrados.length > 0) {
    const corpo = itensFiltrados.map(item => [item.codigo, item.nome, item.descricao, item.condicao, new Date(item.data_entrada).toLocaleDateString('pt-BR')]);
    doc.autoTable({ head: [['Código', 'Nome', 'Descrição', 'Condição', 'Data']], body: corpo, startY: 30 });
  } else {
    doc.text('Nenhum item encontrado.', 14, 30);
  }

  doc.save(`relatorio-mes-${new Date().toISOString().split('T')[0]}.pdf`);
}

async function exportarPDFSaida() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let response = await fetch("http://localhost:3000/saida");
  let removidos = await response.json();

  doc.setFontSize(16);
  doc.text('Relatório: Itens que Saíram do Estoque', 14, 20);

  if (removidos.length > 0) {
    const corpo = removidos.map(item => [item.codigo, item.nome, item.descricao, item.condicao, new Date(item.data_saida).toLocaleDateString('pt-BR')]);
    doc.autoTable({ head: [['Código', 'Nome', 'Descrição', 'Condição', 'Data Saída']], body: corpo, startY: 30 });
  } else {
    doc.text('Nenhum item encontrado.', 14, 30);
  }

  doc.save(`relatorio-saida-${new Date().toISOString().split('T')[0]}.pdf`);
}