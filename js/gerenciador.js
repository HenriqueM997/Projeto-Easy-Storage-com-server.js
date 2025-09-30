let editId = null; // guarda o id do item em edição

// Elementos do DOM para toast e modal
const toast = document.getElementById('toast');
const modalConfirmacao = document.getElementById('modalConfirmacao');
const modalMensagem = document.getElementById('modalMensagem');
const btnConfirmar = document.getElementById('btnConfirmar');
const btnCancelar = document.getElementById('btnCancelar');

// Função para mostrar Toast (notificação flutuante)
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

// Função para mostrar Modal de Confirmação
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

// Fecha modal ao clicar fora
document.addEventListener('click', (e) => {
  if (e.target === modalConfirmacao) modalConfirmacao.classList.add('hidden');
});

window.onload = () => {
  listarItens();

  const params = new URLSearchParams(window.location.search);
  const id = params.get("editId");

  if (id !== null) {
    editarItem(Number(id));
  }
};

// Salvar (criar ou atualizar)
async function salvarItem() {
  const codigo = document.getElementById("codigo").value.trim();
  const nome = document.getElementById("nome").value.trim();
  const descricao = document.getElementById("descricao").value.trim();
  const condicao = document.getElementById("condicao").value;

  if (!codigo || !nome) {
    mostrarToast("Preencha código e nome!", "erro");
    return;
  }

  if (!condicao) {
    mostrarToast("Selecione uma condição!", "erro");
    return;
  }

  console.log("Enviando item:", { codigo, nome, descricao, condicao });

  try {
    let res;
    if (editId === null) {
      // Criar novo item
      res = await fetch("http://localhost:3000/itens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, nome, descricao, condicao })
      });
    } else {
      // Atualizar item existente
      const id = editId; 
      res = await fetch(`http://localhost:3000/itens/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, nome, descricao, condicao })
      });
    }

    if (res.ok) {
      const itemSalvo = await res.json();
      mostrarToast(editId === null ? "Item adicionado com sucesso!" : "Item atualizado com sucesso!");
      
      // Resetar estado de edição
      editId = null;
      document.getElementById("btnSalvar").textContent = "Salvar";
      
      // Atualizar lista e limpar formulário
      listarItens();
      limparFormulario();
    } else {
      const erro = await res.text();
      console.error("Erro do servidor:", erro);
      mostrarToast("Erro ao salvar item: " + erro, "erro");
    }
  } catch (err) {
    console.error("Erro de rede:", err);
    mostrarToast("Erro de conexão com o servidor", "erro");
  }
}

async function listarItens() {
  try {
    const res = await fetch("http://localhost:3000/itens");
    if (!res.ok) {
      throw new Error(`Erro HTTP: ${res.status}`);
    }
    
    const itens = await res.json();
    console.log("Itens recebidos:", itens);

    const tbody = document.getElementById("tabelaItensBody");
    tbody.innerHTML = "";
    
    if (itens.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="py-4 px-4 text-center text-gray-500">
            Nenhum item cadastrado
          </td>
        </tr>
      `;
      return;
    }

    itens.forEach((item) => {
      const tr = document.createElement("tr");

      let condicaoTexto = "";
      let corClasse = "";
      switch (item.condicao) {
        case "bom":
          condicaoTexto = "Bom";
          corClasse = "bg-green-100 text-green-800";
          break;
        case "medio":
          condicaoTexto = "Médio";
          corClasse = "bg-yellow-100 text-yellow-800";
          break;
        case "ruim":
          condicaoTexto = "Ruim";
          corClasse = "bg-red-100 text-red-800";
          break;
        default:
          condicaoTexto = "Não definida";
          corClasse = "bg-gray-100 text-gray-800";
      }

      // Formatar data corretamente
      let dataFormatada = "Data inválida";
      try {
        if (item.data_entrada) {
          dataFormatada = new Date(item.data_entrada).toLocaleDateString("pt-BR");
        }
      } catch (e) {
        console.error("Erro ao formatar data:", e);
      }

      tr.innerHTML = `
        <td class="py-3 px-4 border-b border-gray-200">${item.codigo}</td>
        <td class="py-3 px-4 border-b border-gray-200">${item.nome}</td>
        <td class="py-3 px-4 border-b border-gray-200">${item.descricao || ''}</td>
        <td class="py-3 px-4 border-b border-gray-200 ${corClasse} font-medium">${condicaoTexto}</td>
        <td class="py-3 px-4 border-b border-gray-200">${dataFormatada}</td>
        <td class="py-3 px-4 border-b border-gray-200">
          <div class="flex justify-between items-center space-x-2">
            <button class="bg-yellow-400 text-black px-4 py-2 rounded hover:bg-yellow-500 transition"
              onclick="editarItem(${item.id_item})">Editar</button>
            <button class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
              onclick="removerItem(${item.id_item})">Remover</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Erro ao listar itens:", err);
    mostrarToast("Erro ao carregar itens!", "erro");
  }
}

async function removerItem(id) {
  confirmarAcao("⚠️ Tem certeza que deseja remover este item?", async (confirmado) => {
    if (!confirmado) return;

    try {
      const res = await fetch(`http://localhost:3000/itens/${id}`, { 
        method: "DELETE" 
      });
      
      if (res.ok) {
        mostrarToast("Item removido com sucesso!");
        listarItens();
      } else {
        const erro = await res.text();
        mostrarToast("Erro ao remover item: " + erro, "erro");
      }
    } catch (err) {
      console.error(err);
      mostrarToast("Erro ao remover item!", "erro");
    }
  });
}

// Preencher formulário para edição
async function editarItem(id) {
  try {
    const res = await fetch("http://localhost:3000/itens");
    if (!res.ok) {
      throw new Error(`Erro HTTP: ${res.status}`);
    }
    
    const itens = await res.json();
    const item = itens.find(i => i.id_item === id);

    if (!item) {
      mostrarToast("Item não encontrado!", "erro");
      return;
    }

    document.getElementById("codigo").value = item.codigo;
    document.getElementById("nome").value = item.nome;
    document.getElementById("descricao").value = item.descricao || '';
    document.getElementById("condicao").value = item.condicao;

    editId = id;
    document.getElementById("btnSalvar").textContent = "Atualizar";
    
    // Scroll para o formulário
    document.getElementById("codigo").scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    console.error(err);
    mostrarToast("Erro ao carregar item para edição!", "erro");
  }
}

// Limpar formulário
function limparFormulario() {
  document.getElementById("codigo").value = "";
  document.getElementById("nome").value = "";
  document.getElementById("descricao").value = "";
  document.getElementById("condicao").value = "bom";
  document.getElementById("codigo").focus();
}