// Elementos do DOM para toast
const toast = document.getElementById('toast');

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

async function fazerLogin() {
  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;

  if (!email || !senha) {
    mostrarToast("Preencha todos os campos!", 'erro');
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.sucesso) {
        mostrarToast(`Login bem-sucedido! Bem-vindo, ${data.usuario.nome} ✅`);

        // Redireciona após 2 segundos
        setTimeout(() => {
          window.location.href = "menu.html";
        }, 2000);
      } else {
        mostrarToast(data.mensagem || "Credenciais inválidas!", 'erro');
      }
    } else {
      mostrarToast("Erro ao tentar logar!", "erro");
    }
  } catch (err) {
    console.error(err);
    mostrarToast("Erro de conexão com o servidor", "erro");
  }
}