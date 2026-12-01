# Contexto do produto — Clínica Life SaaS

## Objetivo deste arquivo

Este documento registra o plano para transformar o protótipo atual em um produto real de agendamento e CRM para clínicas. Ele deve ser consultado quando houver um cliente contratado e o desenvolvimento da versão de produção for iniciado.

O site atual deve permanecer como demonstração em HTML, CSS e JavaScript puro. Não utilizar dados reais de pacientes no protótipo, pois ele armazena informações somente no navegador por meio de `localStorage` e possui autenticação apenas demonstrativa.

---

## Estado atual do protótipo

- HTML5, CSS3 e JavaScript puro.
- Site público responsivo e multipágina.
- Agendamento com profissionais, serviços, datas e horários.
- Horários apresentados em cartões selecionáveis.
- Protocolo de acompanhamento.
- Consulta, remarcação e cancelamento pelo cliente.
- Confirmação de presença.
- Tela final com protocolo, calendário, mapa e WhatsApp.
- Painel administrativo demonstrativo.
- Dashboard, filtros, CRM básico e indicadores.
- Links para WhatsApp, e-mail e ligação.
- Exportação CSV.
- Dados armazenados no `localStorage`.
- Login administrativo demonstrativo com senha no frontend.

### Limitações conhecidas

- Os dados existem somente no navegador utilizado.
- Não existe banco de dados compartilhado.
- Não existe autenticação segura.
- Não existe bloqueio transacional de horários.
- Mensagens não são enviadas automaticamente.
- Não existe isolamento entre empresas.
- O protótipo não deve ser considerado adequado para produção ou para dados médicos reais.

---

## Arquitetura recomendada para produção

### Tecnologias

- Next.js com App Router.
- React.
- TypeScript com modo estrito.
- Supabase PostgreSQL.
- Supabase Auth.
- Supabase Row Level Security.
- Supabase Edge Functions.
- Supabase Cron para tarefas agendadas.
- Zod para validação compartilhada.
- React Hook Form para formulários.
- CSS Modules, Tailwind CSS ou outra solução definida no início do projeto.
- Testes unitários, integração, banco e ponta a ponta.

### Estratégia de repositório

- Manter o protótipo atual disponível para demonstrações.
- Criar a aplicação real em uma pasta ou repositório separado.
- Não transformar gradualmente o código demonstrativo em produção.
- Reaproveitar identidade visual, conteúdos e regras validadas, mas reconstruir autenticação, banco e agenda com segurança.

---

## Multi-tenancy

O produto deve atender várias empresas sem criar uma cópia diferente do código para cada cliente.

### Modelo recomendado

- Banco compartilhado.
- Toda tabela pertencente a uma empresa deve conter `tenant_id`.
- Usuários devem se relacionar com empresas por uma tabela de membros.
- RLS deve impedir leitura, criação, alteração ou exclusão de dados de outro tenant.
- Não confiar apenas em filtros do frontend.
- Toda consulta e toda gravação devem ser protegidas no banco.
- Índices devem começar por `tenant_id` quando apropriado.

### Perfis iniciais

- Proprietário da empresa.
- Administrador.
- Recepcionista.
- Profissional de saúde.
- Auditor ou suporte, se contratado.

### Tabelas sugeridas

- `tenants`
- `tenant_settings`
- `tenant_members`
- `units`
- `professionals`
- `professional_units`
- `specialties`
- `services`
- `professional_services`
- `availability_rules`
- `schedule_blocks`
- `holidays`
- `patients`
- `appointments`
- `appointment_history`
- `attendance_confirmations`
- `waitlist`
- `reminders`
- `message_templates`
- `message_logs`
- `integration_credentials`
- `audit_logs`

---

## Autenticação e autorização

- Utilizar Supabase Auth.
- Login individual para cada funcionário.
- Convite de novos membros por e-mail.
- Recuperação segura de senha.
- Sessões com expiração.
- MFA obrigatório para proprietários e administradores.
- Permissões por perfil e, quando necessário, por unidade.
- Revogação imediata de acesso ao remover um funcionário.
- Nunca colocar `service_role`, tokens privados ou segredos no navegador.
- Segredos de integrações somente em ambiente seguro ou Supabase Vault.

---

## Agenda e disponibilidade

- Duração configurável por serviço.
- Intervalo antes e depois do atendimento.
- Horário de almoço e pausas.
- Disponibilidade semanal por profissional.
- Atendimento em unidades diferentes.
- Férias, afastamentos, bloqueios e feriados.
- Limite mínimo e máximo de antecedência.
- Regras diferentes para remarcação e cancelamento.
- Agenda diária, semanal e mensal.
- Detecção de conflito.
- Restrição única no banco para impedir dois agendamentos ativos no mesmo horário.
- Transação ou função no banco para reservar horários com segurança.
- Lista de espera e oferta automática de vagas canceladas.
- Controle de encaixes feito por usuário autorizado.
- Sincronização opcional com Google Calendar e Microsoft Outlook.

---

## Jornada do cliente

- Escolher unidade, especialidade, serviço e profissional.
- Visualizar apenas datas e horários realmente disponíveis.
- Cadastrar somente dados necessários.
- Receber protocolo seguro e não sequencial.
- Receber confirmação por e-mail ou WhatsApp.
- Adicionar evento ao Google Calendar, Outlook ou Apple Calendar.
- Visualizar endereço e rota da unidade.
- Consultar situação do agendamento.
- Confirmar presença.
- Remarcar dentro das regras da clínica.
- Cancelar dentro das regras da clínica.
- Entrar em lista de espera.
- Receber comprovante das alterações.
- Nunca exibir dados clínicos sensíveis em links públicos.

---

## CRM administrativo

- Dashboard por período, unidade, profissional e serviço.
- Próximos atendimentos.
- Confirmações pendentes.
- Pacientes confirmados.
- Cancelamentos pelo cliente e pela clínica.
- Faltas e taxa de comparecimento.
- Taxa de conversão de lead para agendamento.
- Origem do lead.
- Histórico administrativo do paciente.
- Último e próximo atendimento.
- Preferência e consentimento de contato.
- Etiquetas e observações não clínicas.
- Busca, filtros e exportação autorizada.
- Controle de permissões para exportações.
- Histórico de mudanças de status.
- Identificação do usuário que realizou cada alteração.
- Relatórios financeiros somente se fizerem parte do contrato.

Não adicionar prontuário ou informações clínicas ao CRM sem um projeto específico de segurança, permissões, retenção e conformidade.

---

## Mensagens e automações

### Canais possíveis

- WhatsApp Business Cloud API ou provedor homologado.
- E-mail transacional, como Resend.
- SMS, se contratado.

### Fluxos recomendados

- Confirmação imediata do agendamento.
- Lembrete configurável, por exemplo 48 e 24 horas antes.
- Pedido de confirmação de presença.
- Confirmação ou recusa recebida por webhook.
- Aviso de remarcação.
- Aviso de cancelamento.
- Oferta de horário para lista de espera.
- Pesquisa de satisfação após atendimento, se houver consentimento.

### Implementação

- Supabase Cron identifica tarefas pendentes.
- Edge Function prepara e envia mensagens.
- Templates pertencem ao tenant.
- Webhooks registram envio, entrega, leitura, falha e resposta quando o provedor oferecer esses eventos.
- Repetições devem ser idempotentes para evitar mensagens duplicadas.
- Aplicar limite de tentativas e fila de erros.
- Registrar canal, data, conteúdo do template e resultado.
- Não enviar diagnóstico ou informação médica sensível por mensagem.

---

## Personalização por cliente

As diferenças entre clientes devem ser configurações, não ramificações manuais do código.

- Nome comercial.
- Logo e favicon.
- Cores e tipografia.
- Domínio personalizado.
- Unidades e endereços.
- Mapa e instruções de chegada.
- Telefone e WhatsApp.
- Especialidades, profissionais e serviços.
- Preços, quando aplicável.
- Duração e intervalos.
- Horários e feriados.
- Política de cancelamento.
- Textos legais.
- Templates de mensagens.
- Integrações contratadas.
- Recursos ativos por plano.

Utilizar feature flags para habilitar módulos como CRM, lista de espera, WhatsApp, relatórios, múltiplas unidades e sincronização de calendário.

---

## Segurança e privacidade

- Aplicar LGPD e validar requisitos com profissional qualificado.
- Definir papéis de controlador e operadores.
- Registrar base legal e consentimentos quando necessários.
- Coletar o mínimo de dados possível.
- Definir retenção e descarte.
- Implementar solicitações de acesso, correção e eliminação quando aplicável.
- HTTPS obrigatório.
- RLS em todas as tabelas expostas.
- Grants mínimos no banco.
- MFA para perfis privilegiados.
- Rate limiting.
- CAPTCHA ou Cloudflare Turnstile nos formulários públicos.
- Proteção contra enumeração de protocolos.
- Tokens de confirmação com validade, uso único e armazenamento seguro.
- Content Security Policy e demais cabeçalhos de segurança.
- Logs sem senhas, tokens ou dados sensíveis.
- Auditoria de acesso e alterações.
- Backup, restauração e plano de incidentes.
- Revisão de fornecedores e contratos de tratamento de dados.

---

## Testes obrigatórios

### Banco e multi-tenancy

- Um tenant nunca lê dados de outro.
- Um tenant nunca grava dados em outro.
- Cada operação de RLS possui teste de permissão e negação.
- Usuários removidos perdem acesso.
- Perfis possuem apenas as permissões necessárias.

### Agenda

- Duas pessoas não reservam o mesmo horário.
- Cancelamento libera a vaga corretamente.
- Remarcação preserva histórico e evita conflito.
- Férias, bloqueios e feriados removem horários.
- Fuso horário funciona corretamente.
- Serviços com durações diferentes ocupam o período correto.

### Interface

- Testes unitários das regras.
- Testes de integração dos formulários.
- Testes ponta a ponta das jornadas principais.
- Responsividade em celular, tablet e desktop.
- Navegação por teclado.
- Leitores de tela.
- Contraste e tamanho dos alvos de toque.
- Estados de carregamento, vazio, sucesso e erro.

### Integrações

- Webhooks válidos, inválidos e repetidos.
- Falhas e novas tentativas.
- Mensagens duplicadas.
- Expiração de tokens.
- Calendarização e fusos horários.

### Operação

- Monitoramento de erros.
- Logs estruturados.
- Alertas de falhas de mensagens e tarefas agendadas.
- Teste de restauração de backup.
- Ambiente separado para desenvolvimento, homologação e produção.

---

## Documentação a criar na versão de produção

- `README.md`
- `AGENTS.md` apenas com regras técnicas para agentes e desenvolvedores.
- `docs/product.md`
- `docs/architecture.md`
- `docs/database.md`
- `docs/multi-tenancy.md`
- `docs/security.md`
- `docs/integrations.md`
- `docs/client-onboarding.md`
- `docs/customization.md`
- `docs/testing.md`
- `docs/deployment.md`
- `.env.example` sem valores secretos.
- Migrações versionadas.
- Seed de tenant demonstrativo.
- Testes de RLS em `supabase/tests`.

---

## Processo de implantação de um cliente

1. Levantar requisitos e plano contratado.
2. Formalizar escopo, responsabilidades e integrações.
3. Criar tenant.
4. Cadastrar proprietário e administradores.
5. Configurar identidade visual e domínio.
6. Cadastrar unidades, profissionais, serviços e regras de agenda.
7. Configurar políticas, consentimentos e textos legais.
8. Conectar e validar WhatsApp, e-mail e calendários.
9. Importar dados somente com base legal e procedimento seguro.
10. Executar testes de isolamento, agenda, mensagens e permissões.
11. Realizar homologação com o cliente.
12. Treinar usuários administrativos.
13. Ativar produção.
14. Monitorar os primeiros agendamentos e mensagens.
15. Registrar aceite e plano de suporte.

---

## Fases sugeridas de desenvolvimento

### Fase 1 — Fundação

- Next.js, TypeScript e ambientes.
- Supabase local e hospedado.
- Migrações, tenants, membros e RLS.
- Auth, perfis e MFA.
- Tema e configurações por tenant.

### Fase 2 — Agenda

- Profissionais, serviços e disponibilidade.
- Bloqueios, feriados e unidades.
- Reserva transacional.
- Jornada pública e protocolo.
- Consulta, confirmação, cancelamento e remarcação.

### Fase 3 — CRM

- Dashboard.
- Agenda administrativa.
- Histórico de pacientes.
- Filtros, relatórios e auditoria.
- Permissões por perfil.

### Fase 4 — Comunicação

- Templates.
- E-mail transacional.
- WhatsApp Business.
- Cron, filas, webhooks e observabilidade.

### Fase 5 — Qualidade e lançamento

- Testes automatizados.
- Testes de RLS e concorrência.
- Acessibilidade e desempenho.
- Segurança e LGPD.
- Homologação, treinamento e publicação.

---

## Critérios mínimos para produção

- Nenhuma senha demonstrativa no código.
- Nenhum segredo no frontend ou repositório.
- RLS e grants testados.
- Isolamento entre tenants comprovado.
- Bloqueio de agendamento duplicado no banco.
- Autenticação real e MFA administrativo.
- Auditoria de alterações.
- Backups e restauração testados.
- Mensagens com logs e prevenção de duplicidade.
- Política de privacidade personalizada e revisada.
- Monitoramento de erros ativo.
- Homologação concluída pelo cliente.

---

## Decisão registrada

Enquanto não houver cliente contratado, manter o protótipo atual como ferramenta de demonstração. Quando houver contrato, iniciar a versão de produção seguindo este documento, priorizando multi-tenancy, segurança e regras de agenda antes de personalizações visuais e integrações específicas.
