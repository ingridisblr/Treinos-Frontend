// URL da sua API no Render — troque se necessário
const API = 'https://treinos-app-q88o.onrender.com/api/treinos';

// ─── ELEMENTOS ───────────────────────────────
const form        = document.getElementById('form-treino');
const formTitulo  = document.getElementById('form-titulo');
const treinoId    = document.getElementById('treino-id');
const btnCancelar = document.getElementById('btn-cancelar');
const lista       = document.getElementById('lista-treinos');

async function carregarTreinos() {
  try {
    const res  = await fetch(API);
    const json = await res.json();

    if (!json.data.length) {
      lista.innerHTML = '<p class="vazio">Nenhum treino registrado ainda.</p>';
      return;
    }

    lista.innerHTML = json.data.map(t => `
      <div class="card">
        <h3>${t.tipo}</h3>
        <p>⏱ ${t.duracao} minutos</p>
        <p>🔥 ${t.calorias} calorias</p>
        <p>📅 ${new Date(t.data).toLocaleDateString('pt-BR')}</p>
        ${t.observacoes ? `<p>📝 ${t.observacoes}</p>` : ''}
        <div class="card-buttons">
          <button class="btn-editar" onclick="editarTreino('${t._id}')">Editar</button>
          <button class="btn-deletar" onclick="deletarTreino('${t._id}')">Deletar</button>
        </div>
      </div>
    `).join('');

  } catch (err) {
    lista.innerHTML = '<p class="vazio">Erro ao carregar treinos.</p>';
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const dados = {
    tipo:        document.getElementById('tipo').value,
    duracao:     document.getElementById('duracao').value,
    calorias:    document.getElementById('calorias').value || 0,
    data:        document.getElementById('data').value || new Date(),
    observacoes: document.getElementById('observacoes').value,
  };

  const id     = treinoId.value;
  const url    = id ? `${API}/${id}` : API;
  const method = id ? 'PUT' : 'POST';

  try {
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });

    limparForm();
    carregarTreinos();
  } catch (err) {
    alert('Erro ao salvar treino.');
  }
});

async function editarTreino(id) {
  try {
    const res  = await fetch(`${API}/${id}`);
    const json = await res.json();
    const t    = json.data;

    treinoId.value = t._id;
    document.getElementById('tipo').value        = t.tipo;
    document.getElementById('duracao').value     = t.duracao;
    document.getElementById('calorias').value    = t.calorias;
    document.getElementById('data').value        = t.data?.split('T')[0];
    document.getElementById('observacoes').value = t.observacoes;

    formTitulo.textContent = 'Editar Treino';
    btnCancelar.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    alert('Erro ao carregar treino.');
  }
}

async function deletarTreino(id) {
  if (!confirm('Tem certeza que quer deletar este treino?')) return;

  try {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    carregarTreinos();
  } catch (err) {
    alert('Erro ao deletar treino.');
  }
}

btnCancelar.addEventListener('click', limparForm);

function limparForm() {
  form.reset();
  treinoId.value         = '';
  formTitulo.textContent = 'Novo Treino';
  btnCancelar.classList.add('hidden');
}

carregarTreinos();