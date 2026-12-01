/* ================================================================
   AGENDA DEMONSTRATIVA
   Neste protótipo, os registros ficam somente no localStorage do navegador.
   Em produção, esta camada será substituída por Supabase + Row Level Security.
   ================================================================ */
const STORAGE_KEY = 'clinicaLifeAgendamentos';

// Cadastro demonstrativo dos profissionais e suas agendas semanais.
const profissionais = [
    { id: 'ana-biomed', nome: 'Dra. Ana Martins', area: 'biomedicina', areaNome: 'Biomedicina estética', dias: [1, 3, 5], horarios: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
    { id: 'carla-biomed', nome: 'Dra. Carla Ribeiro', area: 'biomedicina', areaNome: 'Biomedicina estética', dias: [2, 4], horarios: ['08:30', '09:30', '10:30', '13:30', '14:30', '15:30'] },
    { id: 'lucas-dentista', nome: 'Dr. Lucas Almeida', area: 'odontologia', areaNome: 'Odontologia', dias: [1, 2, 4], horarios: ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
    { id: 'mariana-dentista', nome: 'Dra. Mariana Costa', area: 'odontologia', areaNome: 'Odontologia', dias: [3, 5, 6], horarios: ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'] },
    { id: 'beatriz-fisio', nome: 'Dra. Beatriz Luz', area: 'fisioterapia', areaNome: 'Fisioterapia', dias: [1, 3, 5], horarios: ['08:00', '09:00', '10:00', '14:00', '15:00', '16:00', '17:00'] },
    { id: 'paula-psi', nome: 'Dra. Paula Mendes', area: 'psicologia', areaNome: 'Psicologia', dias: [2, 4, 6], horarios: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] }
];

// Serviços exibidos por área; em produção viriam de uma tabela configurável.
const servicosPorArea = {
    biomedicina: ['Avaliação biomédica', 'Limpeza de pele', 'Microagulhamento', 'Procedimento facial'],
    odontologia: ['Avaliação odontológica', 'Limpeza dental', 'Clareamento', 'Restauração'],
    fisioterapia: ['Avaliação fisioterapêutica', 'Sessão de fisioterapia', 'Reabilitação pós-operatória'],
    psicologia: ['Primeira consulta', 'Sessão de acompanhamento']
};
const CLINIC_LOCATION = 'Clínica Médica Life - Av. dos Andradas, 3000, Belo Horizonte - MG';
const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CLINIC_LOCATION);

const tabs = [...document.querySelectorAll('[role="tab"]')];
const areaSelect = document.querySelector('#especialidade');
const professionalSelect = document.querySelector('#profissional');
const serviceSelect = document.querySelector('#servico');
const dateInput = document.querySelector('#data-preferida');
const timeSelect = document.querySelector('#horario');
const timeGrid = document.querySelector('#horarios-disponiveis');
const summary = document.querySelector('#resumo-agenda span');

// Lê os registros locais com tolerância a dados corrompidos.
function readAppointments() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } }
function saveAppointments(items) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
function onlyDigits(value) { return value.replace(/\D/g, ''); }
function maskPhone(value) { return onlyDigits(value).slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2'); }
function formatDate(value) { return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`)); }
function escapeText(value) { const element = document.createElement('span'); element.textContent = value; return element.innerHTML; }

// Gera um código não sequencial para o cliente acompanhar o pedido.
function generateProtocol() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(6); crypto.getRandomValues(bytes);
    return `LIFE-${[...bytes].map((byte) => chars[byte % chars.length]).join('')}`;
}

function selectTab(tab) {
    tabs.forEach((item) => { const active = item === tab; item.setAttribute('aria-selected', String(active)); item.tabIndex = active ? 0 : -1; document.getElementById(item.getAttribute('aria-controls')).hidden = !active; });
}
tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => { if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return; event.preventDefault(); const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; selectTab(next); next.focus(); });
});

// Preenche a lista de áreas sem duplicar opções.
[...new Map(profissionais.map((item) => [item.area, item.areaNome]))].forEach(([value, label]) => areaSelect.add(new Option(label, value)));
const today = new Date(); const limit = new Date(); limit.setDate(limit.getDate() + 60);
dateInput.min = today.toISOString().split('T')[0]; dateInput.max = limit.toISOString().split('T')[0];

function updateSummary() {
    const professional = profissionais.find((item) => item.id === professionalSelect.value);
    summary.textContent = professional && serviceSelect.value && dateInput.value && timeSelect.value ? `${serviceSelect.value} com ${professional.nome}, ${formatDate(dateInput.value)}, às ${timeSelect.value}.` : 'Selecione área, serviço, profissional, data e horário.';
}

areaSelect.addEventListener('change', () => {
    professionalSelect.innerHTML = '<option value="">Selecione o profissional</option>';
    profissionais.filter((item) => item.area === areaSelect.value).forEach((item) => professionalSelect.add(new Option(item.nome, item.id)));
    professionalSelect.disabled = !areaSelect.value; dateInput.disabled = true; dateInput.value = '';
    serviceSelect.innerHTML = '<option value="">Selecione o atendimento</option>';
    (servicosPorArea[areaSelect.value] || []).forEach((service) => serviceSelect.add(new Option(service, service)));
    serviceSelect.disabled = !areaSelect.value;
    timeSelect.value = ''; timeGrid.innerHTML = '<p>Escolha primeiro a data.</p>'; updateSummary();
});
serviceSelect.addEventListener('change', updateSummary);

professionalSelect.addEventListener('change', () => {
    dateInput.disabled = !professionalSelect.value; dateInput.value = ''; timeSelect.value = '';
    timeGrid.innerHTML = '<p>Escolha primeiro a data.</p>';
    document.querySelector('#ajuda-data').textContent = professionalSelect.value ? 'Dias de atendimento serão validados automaticamente.' : 'Escolha um profissional para liberar a agenda.'; updateSummary();
});

dateInput.addEventListener('change', () => {
    const professional = profissionais.find((item) => item.id === professionalSelect.value);
    timeSelect.value = ''; timeGrid.innerHTML = '';
    if (!professional || !dateInput.value) return;
    const weekday = new Date(`${dateInput.value}T12:00:00`).getDay();
    const booked = readAppointments().filter((item) => item.profissionalId === professional.id && item.data === dateInput.value && item.status !== 'Cancelado').map((item) => item.horario);
    const available = professional.dias.includes(weekday) ? professional.horarios.filter((time) => !booked.includes(time)) : [];
    available.forEach((time) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'horario-botao'; button.textContent = time; button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => { timeGrid.querySelectorAll('.horario-botao').forEach((item) => { item.classList.remove('selecionado'); item.setAttribute('aria-pressed', 'false'); }); button.classList.add('selecionado'); button.setAttribute('aria-pressed', 'true'); timeSelect.value = time; updateSummary(); });
        timeGrid.append(button);
    });
    if (!available.length) timeGrid.innerHTML = '<p>Sem horários disponíveis nesta data. Escolha outro dia.</p>';
    updateSummary();
});
document.querySelectorAll('input[type="tel"]').forEach((input) => input.addEventListener('input', () => { input.value = maskPhone(input.value); }));

function showMessage(form, text, type) { const box = form.querySelector('.mensagem-form'); box.textContent = text; box.className = `mensagem-form ativa ${type}`; }
function validate(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach((field) => { const fieldValid = field.checkValidity(); field.setAttribute('aria-invalid', String(!fieldValid)); if (!fieldValid && valid) field.focus(); valid = valid && fieldValid; });
    return valid;
}

document.querySelector('#form-agendamento').addEventListener('submit', (event) => {
    event.preventDefault(); const form = event.currentTarget;
    if (!validate(form)) return showMessage(form, 'Revise os campos obrigatórios destacados.', 'erro');
    if (!timeSelect.value) return showMessage(form, 'Selecione um dos horários disponíveis.', 'erro');
    if (form.website.value) return;
    const professional = profissionais.find((item) => item.id === professionalSelect.value); const appointments = readAppointments();
    const occupied = appointments.some((item) => item.profissionalId === professional.id && item.data === dateInput.value && item.horario === timeSelect.value && item.status !== 'Cancelado');
    if (occupied) return showMessage(form, 'Este horário acabou de ser ocupado. Escolha outro horário.', 'erro');
    const protocol = generateProtocol();
    const newAppointment = { id: crypto.randomUUID(), protocolo: protocol, criadoEm: new Date().toISOString(), status: 'Confirmado', presenca: 'Aguardando confirmação', nome: form.nome.value.trim(), telefone: maskPhone(form.telefone.value), email: form.email.value.trim().toLowerCase(), area: professional.areaNome, servico: serviceSelect.value, profissionalId: professional.id, profissional: professional.nome, data: dateInput.value, horario: timeSelect.value, historico: [{ em: new Date().toISOString(), acao: 'Agendamento criado pelo cliente' }] };
    appointments.push(newAppointment); saveAppointments(appointments);
    form.reset(); professionalSelect.disabled = true; serviceSelect.disabled = true; dateInput.disabled = true;
    professionalSelect.innerHTML = '<option value="">Escolha primeiro a área</option>'; timeSelect.value = ''; timeGrid.innerHTML = '<p>Escolha primeiro a data.</p>'; updateSummary();
    history.replaceState(null, '', `${location.pathname}?sucesso=${encodeURIComponent(protocol)}`);
    showSuccess(newAppointment);
});

let currentAppointmentId = null;

function calendarDates(item) {
    const date = item.data.replace(/-/g, '');
    const [hour, minute] = item.horario.split(':').map(Number);
    const endHour = String((hour + 1) % 24).padStart(2, '0');
    return { start: `${date}T${String(hour).padStart(2, '0')}${String(minute).padStart(2, '0')}00`, end: `${date}T${endHour}${String(minute).padStart(2, '0')}00` };
}

function googleCalendarUrl(item) {
    const dates = calendarDates(item);
    const details = `Profissional: ${item.profissional}\nAtendimento: ${item.servico || item.area}\nProtocolo: ${item.protocolo}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(item.servico || item.area)}&dates=${dates.start}/${dates.end}&ctz=America%2FSao_Paulo&details=${encodeURIComponent(details)}&location=${encodeURIComponent(CLINIC_LOCATION)}`;
}

function downloadIcs(item) {
    const dates = calendarDates(item);
    const content = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Clinica Life//Agendamento//PT-BR','BEGIN:VEVENT',`UID:${item.id}@clinicalife.local`,`DTSTART;TZID=America/Sao_Paulo:${dates.start}`,`DTEND;TZID=America/Sao_Paulo:${dates.end}`,`SUMMARY:${item.servico || item.area}`,`DESCRIPTION:Profissional: ${item.profissional} | Protocolo: ${item.protocolo}`,`LOCATION:${CLINIC_LOCATION}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' })); link.download = `agendamento-${item.protocolo}.ics`; link.click(); URL.revokeObjectURL(link.href);
}

// Substitui os formulários por uma confirmação completa na própria página.
function showSuccess(item) {
    document.querySelector('.abas').hidden = true;
    document.querySelector('#painel-solicitar').hidden = true;
    document.querySelector('#painel-consultar').hidden = true;
    const screen = document.querySelector('#tela-sucesso'); screen.hidden = false;
    document.querySelector('#sucesso-protocolo').textContent = item.protocolo;
    document.querySelector('#sucesso-resumo').innerHTML = `<div><span>Atendimento</span><strong>${escapeText(item.servico || item.area)}</strong></div><div><span>Profissional</span><strong>${escapeText(item.profissional)}</strong></div><div><span>Data e horário</span><strong>${formatDate(item.data)}, ${escapeText(item.horario)}</strong></div><div><span>Local</span><strong>${escapeText(CLINIC_LOCATION)}</strong></div>`;
    document.querySelector('#sucesso-google').href = googleCalendarUrl(item);
    document.querySelector('#sucesso-mapa').href = MAP_URL;
    const clinicMessage = `Olá! Acabei de agendar ${item.servico || item.area} com ${item.profissional}, em ${formatDate(item.data)}, às ${item.horario}. Meu protocolo é ${item.protocolo}.`;
    document.querySelector('#sucesso-whatsapp').href = `https://wa.me/5531999999999?text=${encodeURIComponent(clinicMessage)}`;
    document.querySelector('#sucesso-ics').onclick = () => downloadIcs(item);
    document.querySelector('#copiar-protocolo').onclick = () => copyProtocol(item.protocolo);
    screen.focus(); screen.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function copyProtocol(protocol) {
    const feedback = document.querySelector('#retorno-copia');
    try { await navigator.clipboard.writeText(protocol); feedback.textContent = 'Protocolo copiado!'; }
    catch {
        const temporary = document.createElement('textarea'); temporary.value = protocol; document.body.append(temporary); temporary.select(); document.execCommand('copy'); temporary.remove(); feedback.textContent = 'Protocolo copiado!';
    }
}

document.querySelector('#novo-agendamento').addEventListener('click', () => {
    history.replaceState(null, '', location.pathname);
    document.querySelector('#tela-sucesso').hidden = true; document.querySelector('.abas').hidden = false; document.querySelector('#painel-solicitar').hidden = false;
    document.querySelector('#aba-solicitar').setAttribute('aria-selected', 'true'); document.querySelector('#aba-consultar').setAttribute('aria-selected', 'false');
    document.querySelector('#painel-solicitar').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

function renderClientActions(item) {
    const actions = document.querySelector('#acoes-cliente');
    const canChange = !['Cancelado', 'Concluído'].includes(item.status);
    const presence = item.presenca || 'Aguardando confirmação';
    actions.innerHTML = `${canChange ? `<div class="confirmacao-presenca"><strong>Você irá comparecer?</strong><span>Sua resposta atual: ${escapeText(presence)}</span><div class="grupo-acoes"><button type="button" data-action="presence-yes">Sim, vou comparecer</button><button type="button" data-action="presence-no">Não poderei ir</button></div></div>` : ''}<a href="${googleCalendarUrl(item)}" target="_blank" rel="noopener">Adicionar ao Google Agenda</a><button type="button" data-action="ics">Adicionar a outro calendário</button><a href="${MAP_URL}" target="_blank" rel="noopener">Ver local no mapa</a>${canChange ? '<button type="button" data-action="reschedule">Alterar data</button><button type="button" class="acao-cancelar" data-action="cancel">Cancelar agendamento</button>' : ''}`;
    actions.hidden = false;
    actions.querySelector('[data-action="ics"]')?.addEventListener('click', () => downloadIcs(item));
    actions.querySelector('[data-action="reschedule"]')?.addEventListener('click', () => openReschedule(item));
    actions.querySelector('[data-action="cancel"]')?.addEventListener('click', () => cancelByClient(item));
    actions.querySelector('[data-action="presence-yes"]')?.addEventListener('click', () => updatePresence(item, 'Confirmada'));
    actions.querySelector('[data-action="presence-no"]')?.addEventListener('click', () => updatePresence(item, 'Não irá'));
}

function showAppointment(item) {
    const result = document.querySelector('#resultado-consulta');
    result.innerHTML = `<span class="status status-${item.status.toLowerCase()}">${escapeText(item.status)}</span><h3>${escapeText(item.servico || item.area)}</h3><p><strong>${escapeText(item.profissional)}</strong></p><p>${formatDate(item.data)}, às ${escapeText(item.horario)}</p><p><strong>Presença:</strong> ${escapeText(item.presenca || 'Aguardando confirmação')}</p><p><a href="${MAP_URL}" target="_blank" rel="noopener">${escapeText(CLINIC_LOCATION)}</a></p><small>Protocolo ${escapeText(item.protocolo)}</small>`;
    result.hidden = false; currentAppointmentId = item.id; renderClientActions(item);
}

function updatePresence(item, presence) {
    const items = readAppointments(); const saved = items.find((appointment) => appointment.id === item.id);
    saved.presenca = presence; saved.presencaConfirmadaEm = new Date().toISOString(); saved.presencaConfirmadaPor = 'Cliente';
    saved.historico = [...(saved.historico || []), { em: new Date().toISOString(), acao: presence === 'Confirmada' ? 'Presença confirmada pelo cliente' : 'Cliente informou que não irá comparecer' }];
    if (presence === 'Confirmada') saved.status = 'Confirmado';
    saveAppointments(items); showAppointment(saved);
}

document.querySelector('#form-consulta').addEventListener('submit', (event) => {
    event.preventDefault(); const form = event.currentTarget; const result = document.querySelector('#resultado-consulta');
    if (!validate(form)) return showMessage(form, 'Informe o protocolo e o telefone.', 'erro');
    const appointment = readAppointments().find((item) => item.protocolo.toUpperCase() === form.protocolo.value.trim().toUpperCase() && onlyDigits(item.telefone) === onlyDigits(form.telefone.value));
    if (!appointment) { result.hidden = true; return showMessage(form, 'Não encontramos um agendamento com esses dados.', 'erro'); }
    form.querySelector('.mensagem-form').className = 'mensagem-form';
    showAppointment(appointment);
});

function cancelByClient(item) {
    if (!confirm('Deseja realmente cancelar este agendamento?')) return;
    const items = readAppointments(); const saved = items.find((appointment) => appointment.id === item.id);
    saved.status = 'Cancelado'; saved.canceladoPor = 'Cliente'; saved.canceladoEm = new Date().toISOString();
    saved.historico = [...(saved.historico || []), { em: new Date().toISOString(), acao: 'Cancelado pelo cliente' }];
    saveAppointments(items); showAppointment(saved);
}

function openReschedule(item) {
    const panel = document.querySelector('#painel-remarcar'); const newDate = document.querySelector('#nova-data');
    newDate.min = dateInput.min; newDate.max = dateInput.max; newDate.value = ''; document.querySelector('#novo-horario').value = '';
    document.querySelector('#novos-horarios').innerHTML = '<p>Escolha primeiro a data.</p>'; panel.hidden = false;
}

document.querySelector('#nova-data').addEventListener('change', (event) => {
    const item = readAppointments().find((appointment) => appointment.id === currentAppointmentId);
    const professional = profissionais.find((entry) => entry.id === item.profissionalId); const selectedInput = document.querySelector('#novo-horario'); const grid = document.querySelector('#novos-horarios');
    selectedInput.value = ''; grid.innerHTML = '';
    const weekday = new Date(`${event.target.value}T12:00:00`).getDay();
    const booked = readAppointments().filter((entry) => entry.id !== item.id && entry.profissionalId === item.profissionalId && entry.data === event.target.value && entry.status !== 'Cancelado').map((entry) => entry.horario);
    const available = professional.dias.includes(weekday) ? professional.horarios.filter((time) => !booked.includes(time)) : [];
    available.forEach((time) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'horario-botao'; button.textContent = time; button.setAttribute('aria-pressed', 'false'); button.addEventListener('click', () => { grid.querySelectorAll('.horario-botao').forEach((entry) => { entry.classList.remove('selecionado'); entry.setAttribute('aria-pressed', 'false'); }); button.classList.add('selecionado'); button.setAttribute('aria-pressed', 'true'); selectedInput.value = time; }); grid.append(button); });
    if (!available.length) grid.innerHTML = '<p>Sem horários disponíveis nesta data.</p>';
});

document.querySelector('#confirmar-remarcacao').addEventListener('click', () => {
    const newDate = document.querySelector('#nova-data').value; const newTime = document.querySelector('#novo-horario').value;
    if (!newDate || !newTime) return;
    const items = readAppointments(); const item = items.find((appointment) => appointment.id === currentAppointmentId);
    item.historico = [...(item.historico || []), { em: new Date().toISOString(), acao: `Remarcado pelo cliente de ${item.data} ${item.horario}` }]; item.data = newDate; item.horario = newTime; item.status = 'Pendente';
    saveAppointments(items); document.querySelector('#painel-remarcar').hidden = true; showAppointment(item);
});
document.querySelector('#fechar-remarcacao').addEventListener('click', () => { document.querySelector('#painel-remarcar').hidden = true; });

// Permite que links externos abram a página com uma área pré-selecionada.
const requestedArea = new URLSearchParams(location.search).get('especialidade');
if (requestedArea && [...areaSelect.options].some((option) => option.value === requestedArea)) { areaSelect.value = requestedArea; areaSelect.dispatchEvent(new Event('change')); }
const requestedProtocol = new URLSearchParams(location.search).get('protocolo');
if (requestedProtocol) { document.querySelector('#protocolo').value = requestedProtocol; selectTab(document.querySelector('#aba-consultar')); }
const successProtocol = new URLSearchParams(location.search).get('sucesso');
if (successProtocol) { const savedAppointment = readAppointments().find((item) => item.protocolo === successProtocol); if (savedAppointment) showSuccess(savedAppointment); }
