/* ================================================================
   PAINEL ADMINISTRATIVO DEMONSTRATIVO
   Links de contato apenas abrem WhatsApp/e-mail/telefone; o envio final
   sempre depende da ação do administrador no aplicativo escolhido.
   ================================================================ */
const STORAGE_KEY = 'clinicaLifeAgendamentos';
const SESSION_KEY = 'clinicaLifeAdminDemo';
const DEMO_PASSWORD = 'admin123';

const loginScreen = document.querySelector('#tela-login');
const dashboard = document.querySelector('#painel-admin');
const list = document.querySelector('#lista-agendamentos');
const emptyState = document.querySelector('#estado-vazio');
const searchInput = document.querySelector('#busca-admin');
const statusFilter = document.querySelector('#filtro-status');
const dateFilter = document.querySelector('#filtro-data');

function readAppointments() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } }
function saveAppointments(items) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
function escapeText(value = '') { const element = document.createElement('span'); element.textContent = value; return element.innerHTML; }
function onlyDigits(value = '') { return value.replace(/\D/g, ''); }
function formatDate(value) { return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`)); }
function localDateValue(date = new Date()) { const offset = date.getTimezoneOffset(); return new Date(date.getTime() - offset * 60000).toISOString().split('T')[0]; }
function statusClass(status) {
    if (status === 'Confirmado') return 'visual-confirmado';
    if (status === 'Pendente') return 'visual-pendente';
    if (status === 'Cancelado' || status === 'Não compareceu') return 'visual-negativo';
    if (status === 'Concluído') return 'visual-concluido';
    return '';
}
function presenceClass(presence) {
    if (presence === 'Confirmada') return 'visual-confirmado';
    if (presence === 'Não irá') return 'visual-negativo';
    return 'visual-pendente';
}

function showDashboard() { loginScreen.hidden = true; dashboard.hidden = false; render(); }
if (sessionStorage.getItem(SESSION_KEY) === 'true') showDashboard();
document.querySelector('#form-login').addEventListener('submit', (event) => { event.preventDefault(); if (document.querySelector('#senha-admin').value !== DEMO_PASSWORD) { document.querySelector('.erro-login').textContent = 'Senha demonstrativa incorreta.'; return; } sessionStorage.setItem(SESSION_KEY, 'true'); showDashboard(); });
document.querySelector('#sair-admin').addEventListener('click', () => { sessionStorage.removeItem(SESSION_KEY); location.reload(); });

function updateDashboard(items) {
    const confirmed = items.filter((item) => item.status === 'Confirmado').length;
    const completed = items.filter((item) => item.status === 'Concluído').length;
    const noShow = items.filter((item) => item.status === 'Não compareceu').length;
    document.querySelector('#metrica-total').textContent = items.length;
    document.querySelector('#metrica-hoje').textContent = items.filter((item) => item.data === localDateValue()).length;
    document.querySelector('#metrica-confirmados').textContent = confirmed;
    document.querySelector('#metrica-taxa').textContent = `${completed + noShow ? Math.round((completed / (completed + noShow)) * 100) : 0}%`;

    const statuses = ['Confirmado', 'Pendente', 'Concluído', 'Cancelado'];
    const max = Math.max(1, ...statuses.map((status) => items.filter((item) => item.status === status).length));
    document.querySelector('#grafico-status').innerHTML = statuses.map((status) => { const count = items.filter((item) => item.status === status).length; return `<div class="grafico-linha"><span>${status}</span><div class="grafico-trilho"><span class="grafico-preenchimento" style="width:${(count / max) * 100}%"></span></div><strong>${count}</strong></div>`; }).join('');

    const clientCancelled = items.filter((item) => item.status === 'Cancelado' && item.canceladoPor === 'Cliente').length;
    const clinicCancelled = items.filter((item) => item.status === 'Cancelado' && item.canceladoPor === 'Clínica').length;
    const cancelTotal = Math.max(1, clientCancelled + clinicCancelled);
    document.querySelector('#cancelados-cliente').textContent = clientCancelled; document.querySelector('#cancelados-clinica').textContent = clinicCancelled;
    document.querySelector('#barra-cliente').style.width = `${(clientCancelled / cancelTotal) * 100}%`; document.querySelector('#barra-clinica').style.width = `${(clinicCancelled / cancelTotal) * 100}%`;
    renderUpcoming(items);
    renderConfirmationQueue(items);
}

// Mostra os três próximos registros ativos, como uma fila de trabalho de CRM.
function renderUpcoming(items) {
    const container = document.querySelector('#proximos-agendamentos');
    const nowKey = `${localDateValue()}00:00`;
    const upcoming = items.filter((item) => !['Cancelado', 'Concluído', 'Não compareceu'].includes(item.status) && `${item.data}${item.horario}` >= nowKey).sort((a, b) => `${a.data}${a.horario}`.localeCompare(`${b.data}${b.horario}`)).slice(0, 3);
    if (!upcoming.length) { container.innerHTML = '<div class="proximos-vazio"><strong>Nenhum atendimento futuro</strong><p>Crie um agendamento ou carregue os exemplos.</p></div>'; return; }
    container.innerHTML = upcoming.map((item) => {
        const nationalNumber = onlyDigits(item.telefone); const internationalNumber = nationalNumber.startsWith('55') ? nationalNumber : `55${nationalNumber}`;
        const message = `Olá, ${item.nome}! Confirmamos seu atendimento de ${item.servico || item.area} com ${item.profissional}, em ${formatDate(item.data)}, às ${item.horario}. Protocolo: ${item.protocolo}.`;
        return `<article class="proximo-item"><div class="proximo-horario"><strong>${item.horario}</strong><span>${formatDate(item.data)}</span></div><h3>${escapeText(item.nome)}</h3><p>${escapeText(item.servico || item.area)}</p><small>${escapeText(item.profissional)}</small><div class="proximo-acoes"><a href="https://wa.me/${internationalNumber}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">WhatsApp</a><a href="tel:+${internationalNumber}">Ligar</a></div></article>`;
    }).join('');
}

function contactLinks(item) {
    const nationalNumber = onlyDigits(item.telefone); const internationalNumber = nationalNumber.startsWith('55') ? nationalNumber : `55${nationalNumber}`;
    const message = `Olá, ${item.nome}! Aqui é da Clínica Life. Entramos em contato sobre seu agendamento de ${item.servico || item.area} com ${item.profissional}, em ${formatDate(item.data)}, às ${item.horario}. Protocolo: ${item.protocolo}.`;
    const subject = `Agendamento Clínica Life - ${item.protocolo}`;
    return `<div class="contato-acoes"><a href="https://wa.me/${internationalNumber}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener" title="Abrir conversa no WhatsApp" aria-label="WhatsApp de ${escapeText(item.nome)}">WA</a><a href="mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}" title="Enviar e-mail" aria-label="E-mail de ${escapeText(item.nome)}">E-mail</a><a href="tel:+${internationalNumber}" title="Ligar" aria-label="Ligar para ${escapeText(item.nome)}">Ligar</a></div>`;
}

function addDaysValue(days) { const date = new Date(); date.setDate(date.getDate() + days); return localDateValue(date); }

// Monta automaticamente a fila de consultas de amanhã ainda sem confirmação.
function renderConfirmationQueue(items) {
    const container = document.querySelector('#lista-confirmacoes');
    const tomorrow = addDaysValue(1);
    const pending = items.filter((item) => item.data === tomorrow && !['Cancelado', 'Concluído'].includes(item.status) && (item.presenca || 'Aguardando confirmação') === 'Aguardando confirmação');
    document.querySelector('#contador-confirmacoes').textContent = `${pending.length} ${pending.length === 1 ? 'pendente' : 'pendentes'}`;
    if (!pending.length) { container.innerHTML = '<div class="proximos-vazio"><strong>Fila de amanhã em dia</strong><p>Não há confirmações de presença pendentes.</p></div>'; return; }
    container.innerHTML = pending.map((item) => {
        const national = onlyDigits(item.telefone); const international = national.startsWith('55') ? national : `55${national}`;
        const confirmationUrl = `${location.origin}${location.pathname.replace('admin.html', 'agendamento.html')}?protocolo=${encodeURIComponent(item.protocolo)}`;
        const message = `Olá, ${item.nome}! Sua consulta de ${item.servico || item.area} com ${item.profissional} está marcada para amanhã, ${formatDate(item.data)}, às ${item.horario}. Você poderá comparecer? Confirme pelo link: ${confirmationUrl} e informe seu telefone. Protocolo: ${item.protocolo}.`;
        const sent = item.lembreteEnviadoEm ? `<small>Envio registrado em ${new Date(item.lembreteEnviadoEm).toLocaleString('pt-BR')}</small>` : '<small>Lembrete ainda não registrado</small>';
        return `<article class="confirmacao-item"><div><h3>${escapeText(item.nome)}</h3><p>${escapeText(item.servico || item.area)} · ${escapeText(item.horario)}</p></div><div>${sent}</div><div class="confirmacao-acoes"><a href="https://wa.me/${international}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener" data-reminder-id="${escapeText(item.id)}">WhatsApp</a><a href="mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent('Confirmação de consulta - Clínica Life')}&body=${encodeURIComponent(message)}" data-reminder-id="${escapeText(item.id)}">E-mail</a><button type="button" class="confirmar-presenca" data-confirm-id="${escapeText(item.id)}">Confirmar pela clínica</button></div></article>`;
    }).join('');
    container.querySelectorAll('[data-reminder-id]').forEach((link) => link.addEventListener('click', () => registerReminderSent(link.dataset.reminderId, link.textContent)));
    container.querySelectorAll('[data-confirm-id]').forEach((button) => button.addEventListener('click', () => setPresence(button.dataset.confirmId, 'Confirmada', 'Clínica')));
}

function registerReminderSent(id, channel) {
    const items = readAppointments(); const item = items.find((appointment) => appointment.id === id);
    item.lembreteEnviadoEm = new Date().toISOString(); item.lembreteCanal = channel;
    item.historico = [...(item.historico || []), { em: new Date().toISOString(), acao: `Lembrete aberto via ${channel}` }]; saveAppointments(items); render();
}

function setPresence(id, presence, source) {
    const items = readAppointments(); const item = items.find((appointment) => appointment.id === id);
    item.presenca = presence; item.presencaConfirmadaEm = new Date().toISOString(); item.presencaConfirmadaPor = source;
    item.historico = [...(item.historico || []), { em: new Date().toISOString(), acao: `Presença: ${presence} (${source})` }];
    if (presence === 'Confirmada') item.status = 'Confirmado'; saveAppointments(items); render();
}

function render() {
    const allItems = readAppointments().sort((a, b) => `${a.data}${a.horario}`.localeCompare(`${b.data}${b.horario}`));
    const term = searchInput.value.trim().toLowerCase();
    const filtered = allItems.filter((item) => { const searchable = `${item.nome} ${item.protocolo} ${item.profissional} ${item.area} ${item.servico || ''}`.toLowerCase(); return (!term || searchable.includes(term)) && (!statusFilter.value || item.status === statusFilter.value) && (!dateFilter.value || item.data === dateFilter.value); });
    updateDashboard(allItems); list.innerHTML = ''; emptyState.hidden = filtered.length > 0;
    filtered.forEach((item) => {
        const row = document.createElement('tr'); row.className = `linha-status ${statusClass(item.status)}`;
        const presence = item.presenca || 'Aguardando confirmação';
        row.innerHTML = `<td><strong>${escapeText(item.nome)}</strong><small>${escapeText(item.protocolo)}</small></td><td><strong>${escapeText(item.servico || item.area)}</strong><small>${escapeText(item.profissional)}</small></td><td><strong>${formatDate(item.data)}</strong><small>${escapeText(item.horario)}</small></td><td>${contactLinks(item)}</td><td><select class="presenca-select ${presenceClass(presence)}" data-presence-id="${escapeText(item.id)}" aria-label="Confirmação de presença de ${escapeText(item.nome)}"><option${presence === 'Aguardando confirmação' ? ' selected' : ''}>Aguardando confirmação</option><option${presence === 'Confirmada' ? ' selected' : ''}>Confirmada</option><option${presence === 'Não irá' ? ' selected' : ''}>Não irá</option></select></td><td><select class="status-select ${statusClass(item.status)}" data-id="${escapeText(item.id)}" aria-label="Status do agendamento de ${escapeText(item.nome)}"><option${item.status === 'Pendente' ? ' selected' : ''}>Pendente</option><option${item.status === 'Confirmado' ? ' selected' : ''}>Confirmado</option><option${item.status === 'Concluído' ? ' selected' : ''}>Concluído</option><option${item.status === 'Cancelado' ? ' selected' : ''}>Cancelado</option><option${item.status === 'Não compareceu' ? ' selected' : ''}>Não compareceu</option></select></td>`;
        list.append(row);
    });
    list.querySelectorAll('.status-select').forEach((select) => select.addEventListener('change', () => {
        const items = readAppointments(); const appointment = items.find((item) => item.id === select.dataset.id); const previous = appointment.status;
        appointment.status = select.value;
        if (select.value === 'Cancelado' && previous !== 'Cancelado') { appointment.canceladoPor = 'Clínica'; appointment.canceladoEm = new Date().toISOString(); }
        if (select.value !== 'Cancelado') { delete appointment.canceladoPor; delete appointment.canceladoEm; }
        appointment.historico = [...(appointment.historico || []), { em: new Date().toISOString(), acao: `Status alterado pela clínica: ${previous} → ${select.value}` }];
        saveAppointments(items); render();
    }));
    list.querySelectorAll('.presenca-select').forEach((select) => select.addEventListener('change', () => setPresence(select.dataset.presenceId, select.value, 'Clínica')));
}

[searchInput, statusFilter, dateFilter].forEach((input) => input.addEventListener('input', render));

// Exporta somente o conjunto filtrado, útil para relatórios e conferência.
document.querySelector('#exportar-csv').addEventListener('click', () => {
    const rows = [['Protocolo','Paciente','Telefone','Email','Atendimento','Profissional','Data','Horario','Status','Cancelado por'], ...readAppointments().map((item) => [item.protocolo,item.nome,item.telefone,item.email,item.servico || item.area,item.profissional,item.data,item.horario,item.status,item.canceladoPor || ''])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); link.download = `agenda-clinica-life-${localDateValue()}.csv`; link.click(); URL.revokeObjectURL(link.href);
});

// Insere dados fictícios relativos à data atual para demonstrações comerciais.
document.querySelector('#criar-dados-demo').addEventListener('click', () => {
    const items = readAppointments(); const addDays = (days) => { const date = new Date(); date.setDate(date.getDate() + days); return localDateValue(date); };
    const demos = [
        { nome:'Juliana Ferreira',telefone:'(31) 98888-1101',email:'juliana@exemplo.com',area:'Biomedicina estética',servico:'Limpeza de pele',profissional:'Dra. Ana Martins',profissionalId:'ana-biomed',data:addDays(0),horario:'14:00',status:'Confirmado',presenca:'Confirmada' },
        { nome:'Ricardo Souza',telefone:'(31) 97777-2202',email:'ricardo@exemplo.com',area:'Odontologia',servico:'Avaliação odontológica',profissional:'Dr. Lucas Almeida',profissionalId:'lucas-dentista',data:addDays(1),horario:'10:00',status:'Pendente',presenca:'Aguardando confirmação' },
        { nome:'Camila Nunes',telefone:'(31) 96666-3303',email:'camila@exemplo.com',area:'Fisioterapia',servico:'Sessão de fisioterapia',profissional:'Dra. Beatriz Luz',profissionalId:'beatriz-fisio',data:addDays(-1),horario:'15:00',status:'Concluído' },
        { nome:'Marcos Lima',telefone:'(31) 95555-4404',email:'marcos@exemplo.com',area:'Psicologia',servico:'Primeira consulta',profissional:'Dra. Paula Mendes',profissionalId:'paula-psi',data:addDays(2),horario:'09:00',status:'Cancelado',canceladoPor:'Cliente' },
        { nome:'Larissa Alves',telefone:'(31) 94444-5505',email:'larissa@exemplo.com',area:'Odontologia',servico:'Limpeza dental',profissional:'Dra. Mariana Costa',profissionalId:'mariana-dentista',data:addDays(3),horario:'11:00',status:'Cancelado',canceladoPor:'Clínica' }
    ];
    demos.forEach((demo, index) => items.push({ ...demo, id: crypto.randomUUID(), protocolo: `LIFE-DEMO${index + 1}`, criadoEm: new Date().toISOString(), historico: [{ em: new Date().toISOString(), acao: 'Registro demonstrativo criado' }] })); saveAppointments(items); render();
});
