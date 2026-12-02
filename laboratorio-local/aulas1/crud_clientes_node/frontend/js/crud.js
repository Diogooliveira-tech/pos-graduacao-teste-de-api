/* global axios, $ */
// Comportamento compartilhado pelas três telas, usando as bibliotecas do curso.
function setupCrud({ endpoint, formId, tableId, fields, columns, createLabel }) {
  const form = document.getElementById(formId);
  const table = document.getElementById(tableId);
  const submit = document.getElementById('submitBtn');
  const cancel = document.getElementById('cancelEditBtn');
  const feedback = document.getElementById('feedback');
  const confirmDelete = document.getElementById('confirmDeleteBtn');
  const api = axios.create({ baseURL: window.location.origin, timeout: 10000 });
  let editingId = null;
  let deletingId = null;
  let busy = false;

  function showMessage(message, type = 'success') {
    feedback.textContent = message;
    feedback.className = `alert alert-${type}`;
    feedback.hidden = false;
  }

  function showError(error) {
    showMessage(error.response?.data?.error || 'Não foi possível acessar a API. Verifique se o servidor está em execução e tente novamente.', 'danger');
  }

  function setBusy(value) {
    busy = value;
    form.querySelectorAll('input, textarea, select, button').forEach(element => { element.disabled = value; });
    table.querySelectorAll('button').forEach(button => { button.disabled = value; });
    confirmDelete.disabled = value;
  }

  function resetForm() {
    form.reset();
    editingId = null;
    submit.textContent = createLabel;
    cancel.hidden = true;
    if (fields.senha) {
      const password = document.getElementById(fields.senha);
      password.required = true;
      password.placeholder = 'Senha';
    }
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('pt-BR');
  }

  async function refreshTable() {
    const { data } = await api.get(endpoint);
    table.replaceChildren();
    if (!data.length) {
      const cell = table.insertRow().insertCell();
      cell.colSpan = columns.length + 1;
      cell.className = 'text-center text-muted';
      cell.textContent = 'Nenhum registro cadastrado. Use o formulário para começar.';
    }
    data.forEach(record => {
      const row = table.insertRow();
      columns.forEach(key => {
        // Dados da API são texto; nunca são interpretados como HTML.
        row.insertCell().textContent = key === 'dataCadastro' ? formatDate(record[key]) : (record[key] ?? '—');
      });
      const actions = row.insertCell();
      for (const [action, label, color] of [['edit', 'Editar', 'primary'], ['delete', 'Excluir', 'danger']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `btn btn-sm btn-${color} mr-2 mb-1`;
        button.dataset.action = action;
        button.dataset.id = record.id;
        button.textContent = label;
        button.disabled = busy;
        actions.append(button);
      }
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const payload = {};
    for (const [key, id] of Object.entries(fields)) {
      const value = document.getElementById(id).value;
      if (key === 'senha' && editingId && value === '') continue;
      payload[key] = value;
    }
    const wasEditing = editingId !== null;
    setBusy(true);
    try {
      if (wasEditing) await api.put(`${endpoint}/${editingId}`, payload);
      else await api.post(endpoint, payload);
      resetForm();
      showMessage(wasEditing ? 'Registro atualizado com sucesso!' : 'Registro cadastrado com sucesso!');
      await refreshTable();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  });

  cancel.addEventListener('click', () => {
    resetForm();
    feedback.hidden = true;
  });

  table.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button || busy) return;
    const id = Number(button.dataset.id);
    if (button.dataset.action === 'delete') {
      deletingId = id;
      $('#confirmDeleteModal').modal('show');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.get(`${endpoint}/${id}`);
      for (const [key, elementId] of Object.entries(fields)) {
        const input = document.getElementById(elementId);
        const value = key === 'senha' ? '' : data[key];
        if (input.tagName === 'SELECT' && !Array.from(input.options).some(option => option.value === value)) {
          input.add(new Option(value, value));
        }
        input.value = value ?? '';
      }
      editingId = id;
      submit.textContent = 'Salvar Alterações';
      cancel.hidden = false;
      feedback.hidden = true;
      if (fields.senha) {
        const password = document.getElementById(fields.senha);
        password.required = false;
        password.placeholder = 'Deixe em branco para manter a senha atual';
      }
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  });

  $('#confirmDeleteModal').on('hidden.bs.modal', () => { deletingId = null; });
  confirmDelete.addEventListener('click', async () => {
    if (!deletingId || busy) return;
    const id = deletingId;
    setBusy(true);
    try {
      await api.delete(`${endpoint}/${id}`);
      $('#confirmDeleteModal').modal('hide');
      if (editingId === id) resetForm();
      showMessage('Registro excluído com sucesso!');
      await refreshTable();
    } catch (error) {
      $('#confirmDeleteModal').modal('hide');
      showError(error);
    } finally {
      setBusy(false);
    }
  });

  setBusy(true);
  refreshTable().catch(showError).finally(() => setBusy(false));
}
