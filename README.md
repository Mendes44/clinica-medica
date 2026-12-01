# Clínica Médica Life — frontend demonstrativo

Site estático multipágina, responsivo e preparado para demonstrar captação de leads e agendamentos para clientes.

## Páginas

- `index.html`: apresentação, diferenciais, especialidades e contato.
- `especialidades.html`: serviços, horários e chamadas para agendamento.
- `agendamento.html`: solicitação e consulta de protocolo.
- `admin.html`: painel administrativo demonstrativo para leitura e atualização da agenda.
- `privacidade.html`: modelo inicial de transparência e LGPD.

## Integração futura com Supabase

Os formulários possuem o atributo `data-endpoint`. Quando as Edge Functions estiverem publicadas, informe nele as URLs dos endpoints de criação e consulta. O arquivo `js/agendamento.js` já envia JSON quando um endpoint estiver configurado.

Nunca coloque a chave `service_role` no HTML ou JavaScript público. Valide novamente todos os campos no servidor, use Row Level Security, CAPTCHA/Turnstile, limite de requisições e respostas genéricas na consulta de protocolos.

## Como testar o protótipo

1. Abra `agendamento.html`, escolha área, profissional, data e horário e confirme.
2. Guarde o protocolo exibido e consulte-o na segunda aba usando o mesmo telefone.
3. Abra `admin.html` e use a senha demonstrativa `admin123`.
4. No painel, filtre os registros e altere o status; a mudança aparecerá na consulta do cliente.

O painel também oferece atalhos para WhatsApp, e-mail e ligação, gráficos de status e cancelamentos, exportação CSV e registro da origem do cancelamento. Na consulta do cliente, é possível cancelar, remarcar, abrir o mapa, adicionar ao Google Agenda ou baixar um arquivo `.ics` compatível com Apple Calendar, Outlook e outros calendários.

## Confirmação de presença

Consultas marcadas para o dia seguinte entram automaticamente na fila de lembretes do painel. O administrador pode abrir uma mensagem pronta no WhatsApp ou e-mail, registrar o canal utilizado ou confirmar a presença recebida por telefone. O cliente também pode confirmar ou informar que não irá pela consulta de protocolo.

Para envio automático real com o navegador fechado, implemente uma tarefa agendada no Supabase (Cron + Edge Function), WhatsApp Business API e um provedor de e-mail transacional. O frontend atual implementa a interface, os estados e o histórico, mas não afirma que mensagens externas foram enviadas sem uma API oficial.

Os dados ficam apenas no `localStorage` do navegador. A senha demonstrativa não oferece segurança real e deve ser removida quando o Supabase Auth for integrado.

## Antes de publicar

1. Troque domínio, telefone, endereço e textos demonstrativos.
2. Revise a Política de Privacidade com profissional qualificado.
3. Atualize `canonical`, `robots.txt`, `sitemap.xml` e os dados estruturados.
4. Otimize as imagens para WebP/AVIF e adicione uma imagem Open Graph.
5. Teste formulários, acessibilidade, responsividade e regras do backend.
