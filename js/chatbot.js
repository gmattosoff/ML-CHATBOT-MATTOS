/**
 * BioAssistente - Chatbot Inteligente para Clínica de Biomedicina BioVida
 *
 * Funcionalidades:
 * - Respostas inteligentes baseadas em palavras-chave (NLP simplificado)
 * - Fluxo de agendamento de exames interativo
 * - Detecção de emergência com redirecionamento
 * - Pré-triagem de sintomas
 * - Botões de resposta rápida dinâmicos
 * - Animação de digitação (typing indicator)
 * - Avaliação de satisfação com estrelas
 * - Histórico de conversa via localStorage
 * - Notificação sonora
 * - Saudação contextual por horário
 */

class BioAssistente {
    constructor() {
        this.elements = {
            toggle: document.getElementById('chatbot-toggle'),
            window: document.getElementById('chatbot-window'),
            messages: document.getElementById('chatbot-messages'),
            input: document.getElementById('chatbot-input'),
            send: document.getElementById('chatbot-send'),
            close: document.getElementById('chatbot-close'),
            minimize: document.getElementById('chatbot-minimize'),
            clear: document.getElementById('chatbot-clear'),
            quickReplies: document.getElementById('quick-replies'),
            notification: document.getElementById('chatNotification'),
            heroChat: document.getElementById('heroChat'),
            examChat: document.getElementById('examChatBtn')
        };

        this.isOpen = false;
        this.isFirstOpen = true;
        this.conversationState = null;
        this.appointmentData = {};
        this.messageCount = 0;

        this.knowledgeBase = this.buildKnowledgeBase();
        this.init();
    }

    init() {
        this.elements.toggle.addEventListener('click', () => this.toggleChat());
        this.elements.close.addEventListener('click', () => this.closeChat());
        this.elements.minimize.addEventListener('click', () => this.closeChat());
        this.elements.clear.addEventListener('click', () => this.clearChat());
        this.elements.send.addEventListener('click', () => this.sendMessage());
        this.elements.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        if (this.elements.heroChat) {
            this.elements.heroChat.addEventListener('click', () => this.openChat());
        }
        if (this.elements.examChat) {
            this.elements.examChat.addEventListener('click', () => {
                this.openChat();
                setTimeout(() => {
                    this.processInput('quais exames vocês fazem?');
                }, 500);
            });
        }

        this.loadHistory();
    }

    toggleChat() {
        if (this.isOpen) {
            this.closeChat();
        } else {
            this.openChat();
        }
    }

    openChat() {
        this.isOpen = true;
        this.elements.window.classList.add('open');
        this.elements.toggle.classList.add('active');
        this.elements.notification.classList.add('hidden');
        this.elements.input.focus();

        if (this.isFirstOpen) {
            this.isFirstOpen = false;
            if (!this.hasHistory()) {
                this.showWelcomeMessage();
            }
        }
    }

    closeChat() {
        this.isOpen = false;
        this.elements.window.classList.remove('open');
        this.elements.toggle.classList.remove('active');
    }

    hasHistory() {
        return this.elements.messages.children.length > 0;
    }

    getGreeting() {
        var hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return 'Bom dia';
        if (hour >= 12 && hour < 18) return 'Boa tarde';
        return 'Boa noite';
    }

    showWelcomeMessage() {
        var greeting = this.getGreeting();
        var welcomeMsg = greeting + '! Eu sou o <strong>BioAssistente</strong>, o assistente virtual da <strong>BioVida Clínica</strong>. ' +
            'Estou aqui para ajudar com informações sobre nossos serviços, exames, agendamentos e muito mais! ' +
            'Como posso ajudar?';

        this.addBotMessage(welcomeMsg);
        this.showQuickReplies([
            'Quais exames vocês fazem?',
            'Agendar exame',
            'Horário de funcionamento',
            'Preparo para exames',
            'Resultados de exames',
            'Convênios aceitos'
        ]);
    }

    sendMessage() {
        var text = this.elements.input.value.trim();
        if (!text) return;

        this.addUserMessage(text);
        this.elements.input.value = '';
        this.clearQuickReplies();

        this.showTypingIndicator();
        var delay = 800 + Math.random() * 700;
        setTimeout(() => {
            this.hideTypingIndicator();
            this.processInput(text);
        }, delay);
    }

    processInput(text) {
        if (this.conversationState) {
            this.handleConversationFlow(text);
            return;
        }

        var response = this.findResponse(text);
        this.addBotMessage(response.message);

        if (response.quickReplies) {
            this.showQuickReplies(response.quickReplies);
        }

        if (response.action) {
            response.action();
        }

        this.saveHistory();
    }

    normalizeText(text) {
        return text.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s]/g, '')
            .trim();
    }

    findResponse(text) {
        var normalized = this.normalizeText(text);
        var bestMatch = null;
        var bestScore = 0;

        for (var i = 0; i < this.knowledgeBase.length; i++) {
            var entry = this.knowledgeBase[i];
            var score = 0;
            for (var j = 0; j < entry.keywords.length; j++) {
                if (normalized.indexOf(entry.keywords[j]) !== -1) {
                    score += entry.keywords[j].length;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestMatch = entry;
            }
        }

        if (bestMatch && bestScore > 2) {
            var msg = bestMatch.responses[Math.floor(Math.random() * bestMatch.responses.length)];
            return {
                message: msg,
                quickReplies: bestMatch.quickReplies || null,
                action: bestMatch.action || null
            };
        }

        return this.getDefaultResponse();
    }

    getDefaultResponse() {
        var defaults = [
            'Desculpe, não entendi sua pergunta. Posso ajudar com informações sobre exames, agendamentos, preparo para exames, convênios e horários de funcionamento.',
            'Hmm, não encontrei uma resposta para isso. Tente perguntar sobre nossos serviços, exames ou agendamentos!',
            'Não consegui entender. Que tal me perguntar sobre algo específico como "horário de funcionamento" ou "tipos de exames"?'
        ];
        return {
            message: defaults[Math.floor(Math.random() * defaults.length)],
            quickReplies: [
                'Exames disponíveis',
                'Agendar exame',
                'Horário de funcionamento',
                'Falar com atendente'
            ]
        };
    }

    buildKnowledgeBase() {
        return [
            // --- SAUDAÇÕES ---
            {
                keywords: ['ola', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'hello', 'hey', 'eai', 'e ai', 'salve'],
                responses: [
                    this.getGreeting() + '! Sou o BioAssistente da BioVida. Como posso ajudar?',
                    'Olá! Bem-vindo(a) à BioVida Clínica! Em que posso ajudar hoje?',
                    this.getGreeting() + '! Estou aqui para ajudar com suas dúvidas sobre exames e serviços.'
                ],
                quickReplies: ['Exames disponíveis', 'Agendar exame', 'Horário de funcionamento', 'Convênios']
            },

            // --- EXAMES ---
            {
                keywords: ['exame', 'exames', 'tipos de exame', 'quais exame', 'lista de exame', 'fazem'],
                responses: [
                    'Na <strong>BioVida</strong>, realizamos diversos exames laboratoriais:<div class="info-card"><h6>Principais Exames</h6><ul>' +
                    '<li><strong>Análises Clínicas:</strong> Hemograma, Glicemia, Colesterol, Triglicerídeos</li>' +
                    '<li><strong>Biologia Molecular:</strong> PCR, Testes Genéticos</li>' +
                    '<li><strong>Microbiologia:</strong> Culturas, Antibiogramas</li>' +
                    '<li><strong>Imunologia:</strong> Sorologias, Anticorpos</li>' +
                    '<li><strong>Citologia:</strong> Papanicolau, Análise de Líquidos</li>' +
                    '<li><strong>Toxicologia:</strong> Dosagem de Substâncias</li>' +
                    '</ul></div>Deseja saber mais sobre algum exame específico?'
                ],
                quickReplies: ['Hemograma', 'Glicemia', 'Colesterol', 'PCR', 'Agendar exame', 'Preparo para exames']
            },

            // --- HEMOGRAMA ---
            {
                keywords: ['hemograma', 'sangue completo', 'contagem sangue'],
                responses: [
                    '<div class="info-card"><h6>Hemograma Completo</h6>' +
                    '<p>O hemograma é um dos exames mais solicitados e avalia as células do sangue (hemácias, leucócitos e plaquetas).</p>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas (recomendado)</p>' +
                    '<p><strong>Resultado:</strong> 24 horas</p>' +
                    '<p><strong>Indicação:</strong> Check-up geral, investigação de anemias, infecções e distúrbios de coagulação.</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames', 'Preparo geral']
            },

            // --- GLICEMIA ---
            {
                keywords: ['glicemia', 'glicose', 'acucar no sangue', 'diabetes', 'diabete'],
                responses: [
                    '<div class="info-card"><h6>Glicemia em Jejum</h6>' +
                    '<p>A glicemia mede o nível de açúcar (glicose) no sangue, essencial para diagnóstico e controle de diabetes.</p>' +
                    '<p><strong>Preparo:</strong> Jejum de 8 a 12 horas obrigatório</p>' +
                    '<p><strong>Resultado:</strong> 24 horas</p>' +
                    '<p><strong>Valores de referência:</strong></p>' +
                    '<ul><li>Normal: até 99 mg/dL</li><li>Pré-diabetes: 100-125 mg/dL</li><li>Diabetes: acima de 126 mg/dL</li></ul></div>'
                ],
                quickReplies: ['Agendar exame', 'Hemoglobina glicada', 'Preparo para exames']
            },

            // --- COLESTEROL ---
            {
                keywords: ['colesterol', 'lipidico', 'perfil lipidico', 'triglicerideos', 'hdl', 'ldl'],
                responses: [
                    '<div class="info-card"><h6>Perfil Lipídico</h6>' +
                    '<p>Avalia os níveis de gorduras no sangue: Colesterol Total, HDL, LDL e Triglicerídeos.</p>' +
                    '<p><strong>Preparo:</strong> Jejum de 12 horas</p>' +
                    '<p><strong>Resultado:</strong> 24 horas</p>' +
                    '<p><strong>Importante:</strong> Evitar alimentos gordurosos nas 24h anteriores e bebidas alcoólicas nas 72h anteriores.</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames', 'Preparo geral']
            },

            // --- PCR ---
            {
                keywords: ['pcr', 'proteina c reativa', 'inflamacao', 'marcador inflamatorio'],
                responses: [
                    '<div class="info-card"><h6>PCR - Proteína C-Reativa</h6>' +
                    '<p>Marcador de processos inflamatórios e infecciosos no organismo.</p>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas</p>' +
                    '<p><strong>Resultado:</strong> 24 horas</p>' +
                    '<p><strong>Indicação:</strong> Investigação de infecções, doenças inflamatórias e risco cardiovascular (PCR ultrassensível).</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames']
            },

            // --- AGENDAMENTO ---
            {
                keywords: ['agendar', 'agendamento', 'marcar', 'reservar', 'consulta', 'horario disponivel'],
                responses: [
                    'Ótimo! Vou ajudar com seu agendamento. Por favor, me informe seu <strong>nome completo</strong> para começar.'
                ],
                action: function() { this.conversationState = 'appointment_name'; }.bind(this)
            },

            // --- HORÁRIO ---
            {
                keywords: ['horario', 'funcionamento', 'abre', 'fecha', 'aberto', 'hora'],
                responses: [
                    '<div class="info-card"><h6>Horário de Funcionamento</h6>' +
                    '<p><strong>Segunda a Sexta:</strong> 6h às 18h</p>' +
                    '<p><strong>Sábado:</strong> 6h às 12h</p>' +
                    '<p><strong>Domingo e Feriados:</strong> Fechado</p>' +
                    '<p><em>Coletas de sangue preferencialmente até as 10h da manhã.</em></p></div>'
                ],
                quickReplies: ['Agendar exame', 'Endereço', 'Telefone']
            },

            // --- PREPARO ---
            {
                keywords: ['preparo', 'preparar', 'jejum', 'antes do exame', 'instrucao', 'orientacao'],
                responses: [
                    '<div class="info-card"><h6>Preparo Geral para Exames</h6>' +
                    '<ul><li><strong>Jejum:</strong> 8-12h para exames de sangue (água liberada)</li>' +
                    '<li><strong>Medicamentos:</strong> Informe todos os que está usando</li>' +
                    '<li><strong>Horário:</strong> Coletas de manhã são recomendadas</li>' +
                    '<li><strong>Atividade física:</strong> Evite exercícios intensos 24h antes</li>' +
                    '<li><strong>Álcool:</strong> Evite nas 72h anteriores</li>' +
                    '<li><strong>Documentos:</strong> Traga identidade e pedido médico</li></ul></div>' +
                    'Deseja saber o preparo de algum exame específico?'
                ],
                quickReplies: ['Preparo hemograma', 'Preparo glicemia', 'Preparo colesterol', 'Agendar exame']
            },

            // --- RESULTADOS ---
            {
                keywords: ['resultado', 'retirar', 'pronto', 'laudos', 'laudo', 'prazo'],
                responses: [
                    '<div class="info-card"><h6>Resultados de Exames</h6>' +
                    '<p>Os resultados podem ser acessados de duas formas:</p>' +
                    '<ul><li><strong>Online:</strong> Através do nosso portal web (em breve)</li>' +
                    '<li><strong>Presencial:</strong> Na recepção da clínica com documento de identidade</li></ul>' +
                    '<p><strong>Prazos médios:</strong></p>' +
                    '<ul><li>Exames de sangue: 24h</li><li>Culturas: 3-7 dias</li><li>Exames especializados: 48-72h</li></ul></div>'
                ],
                quickReplies: ['Telefone da clínica', 'Horário de funcionamento']
            },

            // --- CONVÊNIOS ---
            {
                keywords: ['convenio', 'plano', 'aceita', 'particular', 'valor', 'preco', 'pagar', 'pagamento', 'seguro saude'],
                responses: [
                    '<div class="info-card"><h6>Convênios e Formas de Pagamento</h6>' +
                    '<p><strong>Convênios aceitos:</strong></p>' +
                    '<ul><li>Unimed</li><li>Bradesco Saúde</li><li>Amil</li><li>SulAmérica</li><li>Porto Seguro</li><li>E outros — consulte!</li></ul>' +
                    '<p><strong>Particular:</strong></p>' +
                    '<ul><li>Dinheiro</li><li>Cartão (débito/crédito)</li><li>PIX</li></ul>' +
                    '<p>Para valores de exames particulares, entre em contato pelo telefone <strong>(11) 4701-5678</strong>.</p></div>'
                ],
                quickReplies: ['Telefone', 'Agendar exame', 'Exames disponíveis']
            },

            // --- LOCALIZAÇÃO ---
            {
                keywords: ['endereco', 'onde fica', 'localizacao', 'local', 'mapa', 'como chegar', 'rua'],
                responses: [
                    '<div class="info-card"><h6>Nosso Endereço</h6>' +
                    '<p><i class="fas fa-map-marker-alt" style="color:#1aa366"></i> <strong>Rua da Saúde, 1234 - Centro</strong></p>' +
                    '<p>São Paulo - SP, CEP: 01000-000</p>' +
                    '<p><strong>Referência:</strong> Próximo ao Metrô Sé</p>' +
                    '<p><strong>Estacionamento:</strong> Disponível no local</p></div>'
                ],
                quickReplies: ['Horário de funcionamento', 'Telefone', 'Agendar exame']
            },

            // --- TELEFONE ---
            {
                keywords: ['telefone', 'ligar', 'tel', 'numero', 'contato', 'whatsapp', 'fone'],
                responses: [
                    '<div class="info-card"><h6>Nossos Contatos</h6>' +
                    '<p><i class="fas fa-phone-alt" style="color:#1aa366"></i> <strong>Telefone:</strong> (11) 4701-5678</p>' +
                    '<p><i class="fab fa-whatsapp" style="color:#25D366"></i> <strong>WhatsApp:</strong> (11) 99876-5432</p>' +
                    '<p><i class="fas fa-envelope" style="color:#1aa366"></i> <strong>E-mail:</strong> contato@biovida.com.br</p></div>'
                ],
                quickReplies: ['Horário de funcionamento', 'Endereço', 'Agendar exame']
            },

            // --- SOBRE A CLÍNICA ---
            {
                keywords: ['sobre', 'clinica', 'biovida', 'quem sao', 'historia', 'missao'],
                responses: [
                    'A <strong>BioVida Clínica</strong> é referência em biomedicina há mais de 15 anos. ' +
                    'Nossa missão é oferecer diagnósticos laboratoriais precisos com tecnologia de ponta e atendimento humanizado. ' +
                    'Contamos com uma equipe de biomédicos especializados e equipamentos de última geração para garantir a qualidade dos resultados.'
                ],
                quickReplies: ['Equipe', 'Serviços', 'Localização']
            },

            // --- EQUIPE ---
            {
                keywords: ['equipe', 'medico', 'biomedico', 'profissional', 'doutor', 'doutora', 'especialista'],
                responses: [
                    '<div class="info-card"><h6>Nossa Equipe</h6>' +
                    '<ul><li><strong>Dra. Ana Silva</strong> (CRBM 12345) - Análises Clínicas e Hematologia</li>' +
                    '<li><strong>Dr. Carlos Mendes</strong> (CRBM 67890) - Biologia Molecular e Genética</li>' +
                    '<li><strong>Dra. Beatriz Costa</strong> (CRBM 11223) - Microbiologia e Imunologia</li>' +
                    '<li><strong>Dr. Rafael Lima</strong> (CRBM 44556) - Toxicologia e Citologia</li></ul></div>'
                ],
                quickReplies: ['Agendar exame', 'Serviços', 'Convênios']
            },

            // --- BIOMEDICINA ---
            {
                keywords: ['biomedicina', 'biomedico', 'o que faz', 'profissao', 'area'],
                responses: [
                    'A <strong>Biomedicina</strong> é a ciência que estuda as doenças humanas, seus fatores ambientais e ecoepidemiológicos. ' +
                    'O(a) biomédico(a) atua em diversas áreas como:<div class="info-card"><h6>Áreas de Atuação</h6>' +
                    '<ul><li>Análises Clínicas e Patologia</li>' +
                    '<li>Biologia Molecular e Genética</li>' +
                    '<li>Microbiologia e Imunologia</li>' +
                    '<li>Toxicologia e Farmacologia</li>' +
                    '<li>Citologia Oncótica</li>' +
                    '<li>Banco de Sangue e Hemoterapia</li>' +
                    '<li>Reprodução Humana</li>' +
                    '<li>Estética e Saúde Pública</li></ul></div>'
                ],
                quickReplies: ['Serviços da clínica', 'Equipe', 'Agendar exame']
            },

            // --- EMERGÊNCIA ---
            {
                keywords: ['emergencia', 'urgencia', 'urgente', 'passando mal', 'socorro', 'dor forte', 'desmaio', 'sangramento', 'infarto', 'avc'],
                responses: [
                    '<div class="emergency-alert"><h6><i class="fas fa-exclamation-triangle"></i> ATENÇÃO - EMERGÊNCIA</h6>' +
                    '<p>Se você está com uma emergência médica, ligue imediatamente:</p>' +
                    '<p><strong><a href="tel:192">SAMU: 192</a></strong></p>' +
                    '<p><strong><a href="tel:193">Bombeiros: 193</a></strong></p>' +
                    '<p>Nossa clínica realiza exames laboratoriais e <strong>não presta atendimento de emergência</strong>. ' +
                    'Procure o pronto-socorro mais próximo.</p></div>'
                ],
                quickReplies: ['Telefone da clínica', 'Endereço']
            },

            // --- SINTOMAS / PRÉ-TRIAGEM ---
            {
                keywords: ['sintoma', 'sinto', 'sentindo', 'dor', 'febre', 'cansaco', 'tontura', 'nausea', 'vomito', 'mal estar'],
                responses: [
                    'Entendo que você não está se sentindo bem. Quero lembrar que sou um assistente virtual e ' +
                    '<strong>não posso fazer diagnósticos médicos</strong>. Porém, posso sugerir alguns exames que seu médico pode solicitar ' +
                    'para investigar seus sintomas.<br><br>' +
                    'Exames comuns para investigação geral incluem:<div class="info-card"><h6>Exames Sugeridos para Check-up</h6>' +
                    '<ul><li>Hemograma Completo</li><li>Glicemia</li><li>PCR (Proteína C-Reativa)</li>' +
                    '<li>Função Renal (Ureia e Creatinina)</li><li>Hepatograma</li></ul>' +
                    '<p><em>Consulte seu médico para orientação adequada.</em></p></div>'
                ],
                quickReplies: ['Agendar exame', 'Telefone da clínica', 'Horário de funcionamento']
            },

            // --- TIREOIDE ---
            {
                keywords: ['tireoide', 'tsh', 't4', 't3', 'hipotireoidismo', 'hipertireoidismo'],
                responses: [
                    '<div class="info-card"><h6>Exames de Tireoide</h6>' +
                    '<p>Avaliação completa da função tireoidiana:</p>' +
                    '<ul><li><strong>TSH:</strong> Hormônio estimulante da tireoide (principal)</li>' +
                    '<li><strong>T4 Livre:</strong> Tiroxina livre circulante</li>' +
                    '<li><strong>T3:</strong> Triiodotironina</li>' +
                    '<li><strong>Anti-TPO:</strong> Anticorpos antitireoperoxidase</li></ul>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas</p>' +
                    '<p><strong>Resultado:</strong> 48 horas</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames', 'Preparo geral']
            },

            // --- VITAMINAS ---
            {
                keywords: ['vitamina', 'vitamina d', 'vitamina b12', 'ferro', 'ferritina', 'acido folico'],
                responses: [
                    '<div class="info-card"><h6>Dosagem de Vitaminas e Minerais</h6>' +
                    '<ul><li><strong>Vitamina D (25-OH):</strong> Resultado em 72h</li>' +
                    '<li><strong>Vitamina B12:</strong> Resultado em 48h</li>' +
                    '<li><strong>Ferro Sérico:</strong> Resultado em 24h</li>' +
                    '<li><strong>Ferritina:</strong> Resultado em 24h</li>' +
                    '<li><strong>Ácido Fólico:</strong> Resultado em 48h</li></ul>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas para todos</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames']
            },

            // --- URINA ---
            {
                keywords: ['urina', 'eas', 'urocultura', 'urinario', 'infeccao urinaria'],
                responses: [
                    '<div class="info-card"><h6>Exames de Urina</h6>' +
                    '<ul><li><strong>EAS (Urina Tipo I):</strong> Análise geral - Resultado em 24h</li>' +
                    '<li><strong>Urocultura:</strong> Cultura para bactérias - Resultado em 3-5 dias</li>' +
                    '<li><strong>Urina 24h:</strong> Coleta por período - Resultado em 48h</li></ul>' +
                    '<p><strong>Preparo:</strong> Preferencialmente a primeira urina da manhã, jato médio.</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames']
            },

            // --- AGRADECIMENTO ---
            {
                keywords: ['obrigado', 'obrigada', 'valeu', 'agradeco', 'muito obrigado', 'thanks'],
                responses: [
                    'De nada! Fico feliz em ajudar. Se tiver mais dúvidas, estou à disposição!',
                    'Por nada! A BioVida está sempre aqui para você. Cuide-se!',
                    'Disponha! Se precisar de algo mais, é só perguntar.'
                ],
                quickReplies: ['Avaliar atendimento', 'Agendar exame']
            },

            // --- AVALIAÇÃO ---
            {
                keywords: ['avaliar', 'avaliacao', 'nota', 'feedback', 'opiniao'],
                responses: [
                    'Que bom que posso ajudar! Por favor, avalie meu atendimento:'
                ],
                action: function() { this.showRating(); }.bind(this)
            },

            // --- HUMANO / ATENDENTE ---
            {
                keywords: ['humano', 'atendente', 'pessoa', 'real', 'falar com alguem', 'operador'],
                responses: [
                    'Entendo que você prefere falar com uma pessoa! Aqui estão as opções:' +
                    '<div class="info-card"><h6>Atendimento Humano</h6>' +
                    '<p><i class="fas fa-phone-alt" style="color:#1aa366"></i> <strong>Telefone:</strong> (11) 4701-5678</p>' +
                    '<p><i class="fab fa-whatsapp" style="color:#25D366"></i> <strong>WhatsApp:</strong> (11) 99876-5432</p>' +
                    '<p><i class="fas fa-envelope" style="color:#1aa366"></i> <strong>E-mail:</strong> contato@biovida.com.br</p>' +
                    '<p><em>Horário: Seg-Sex 6h-18h | Sáb 6h-12h</em></p></div>'
                ],
                quickReplies: ['Horário de funcionamento', 'Endereço']
            },

            // --- COVID ---
            {
                keywords: ['covid', 'coronavirus', 'teste covid', 'pcr covid', 'antigeno'],
                responses: [
                    '<div class="info-card"><h6>Testes COVID-19</h6>' +
                    '<ul><li><strong>RT-PCR:</strong> Padrão ouro - Resultado em 24-48h</li>' +
                    '<li><strong>Teste Rápido de Antígeno:</strong> Resultado em 30 min</li>' +
                    '<li><strong>Sorologia (IgG/IgM):</strong> Resultado em 24h</li></ul>' +
                    '<p><strong>Preparo:</strong> Não é necessário jejum. Para PCR nasofaríngeo, evite uso de sprays nasais 2h antes.</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Horário', 'Convênios']
            },

            // --- HEMOGLOBINA GLICADA ---
            {
                keywords: ['hemoglobina glicada', 'hba1c', 'a1c', 'glicada'],
                responses: [
                    '<div class="info-card"><h6>Hemoglobina Glicada (HbA1c)</h6>' +
                    '<p>Reflete a média da glicemia dos últimos 2-3 meses. Essencial para acompanhamento do diabetes.</p>' +
                    '<p><strong>Preparo:</strong> Não requer jejum</p>' +
                    '<p><strong>Resultado:</strong> 24-48 horas</p>' +
                    '<p><strong>Valores:</strong></p>' +
                    '<ul><li>Normal: até 5,6%</li><li>Pré-diabetes: 5,7%-6,4%</li><li>Diabetes: acima de 6,5%</li></ul></div>'
                ],
                quickReplies: ['Agendar exame', 'Glicemia em jejum', 'Outros exames']
            },

            // --- HEPATOGRAMA ---
            {
                keywords: ['hepatograma', 'figado', 'tgo', 'tgp', 'gama gt', 'bilirrubina', 'funcao hepatica'],
                responses: [
                    '<div class="info-card"><h6>Hepatograma - Função Hepática</h6>' +
                    '<p>Avalia o funcionamento do fígado através de vários marcadores:</p>' +
                    '<ul><li><strong>TGO (AST):</strong> Transaminase oxalacética</li>' +
                    '<li><strong>TGP (ALT):</strong> Transaminase pirúvica</li>' +
                    '<li><strong>Gama GT:</strong> Gama glutamil transferase</li>' +
                    '<li><strong>Bilirrubinas:</strong> Total, direta e indireta</li>' +
                    '<li><strong>Fosfatase Alcalina</strong></li></ul>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas</p>' +
                    '<p><strong>Resultado:</strong> 24-48 horas</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames', 'Preparo geral']
            },

            // --- RENAL ---
            {
                keywords: ['renal', 'rim', 'rins', 'ureia', 'creatinina', 'funcao renal'],
                responses: [
                    '<div class="info-card"><h6>Função Renal</h6>' +
                    '<p>Avalia o funcionamento dos rins:</p>' +
                    '<ul><li><strong>Ureia:</strong> Produto do metabolismo de proteínas</li>' +
                    '<li><strong>Creatinina:</strong> Marcador de filtração glomerular</li>' +
                    '<li><strong>TFG:</strong> Taxa de filtração glomerular (calculada)</li></ul>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas</p>' +
                    '<p><strong>Resultado:</strong> 24 horas</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Exame de urina', 'Outros exames']
            },

            // --- PSA ---
            {
                keywords: ['psa', 'prostata', 'prostatico', 'masculino'],
                responses: [
                    '<div class="info-card"><h6>PSA - Antígeno Prostático Específico</h6>' +
                    '<p>Marcador importante para a saúde prostática masculina.</p>' +
                    '<p><strong>Preparo:</strong> Jejum de 4 horas. Evitar relações sexuais e atividade física intensa 48h antes. Não realizar após toque retal.</p>' +
                    '<p><strong>Resultado:</strong> 48 horas</p>' +
                    '<p><strong>Indicação:</strong> Rastreamento para homens acima de 45 anos (ou 40 com histórico familiar).</p></div>'
                ],
                quickReplies: ['Agendar exame', 'Outros exames']
            }
        ];
    }

    // --- FLUXO DE AGENDAMENTO ---
    handleConversationFlow(text) {
        switch (this.conversationState) {
            case 'appointment_name':
                this.appointmentData.name = text;
                this.addBotMessage('Obrigado, <strong>' + text + '</strong>! Agora, por favor, informe seu <strong>telefone</strong> para contato.');
                this.conversationState = 'appointment_phone';
                break;

            case 'appointment_phone':
                this.appointmentData.phone = text;
                this.addBotMessage('Ótimo! Qual <strong>exame</strong> você deseja agendar?');
                this.showQuickReplies(['Hemograma', 'Glicemia', 'Colesterol', 'TSH', 'Urina', 'Outro']);
                this.conversationState = 'appointment_exam';
                break;

            case 'appointment_exam':
                this.appointmentData.exam = text;
                this.addBotMessage('Perfeito! Qual <strong>data</strong> de preferência? (ex: 15/01/2025)');
                this.conversationState = 'appointment_date';
                break;

            case 'appointment_date':
                this.appointmentData.date = text;
                this.addBotMessage('E qual <strong>horário</strong> prefere?');
                this.showQuickReplies(['6:00', '7:00', '8:00', '9:00', '10:00', '14:00', '16:00']);
                this.conversationState = 'appointment_time';
                break;

            case 'appointment_time':
                this.appointmentData.time = text;
                this.showAppointmentSummary();
                this.conversationState = null;
                this.appointmentData = {};
                break;

            default:
                this.conversationState = null;
                this.processInput(text);
        }
        this.saveHistory();
    }

    showAppointmentSummary() {
        var summary =
            '<div class="info-card"><h6><i class="fas fa-calendar-check" style="color:#1aa366"></i> Solicitação de Agendamento</h6>' +
            '<p><strong>Nome:</strong> ' + this.appointmentData.name + '</p>' +
            '<p><strong>Telefone:</strong> ' + this.appointmentData.phone + '</p>' +
            '<p><strong>Exame:</strong> ' + this.appointmentData.exam + '</p>' +
            '<p><strong>Data:</strong> ' + this.appointmentData.date + '</p>' +
            '<p><strong>Horário:</strong> ' + this.appointmentData.time + '</p>' +
            '<p><em>Sua solicitação foi registrada! Nossa equipe entrará em contato pelo telefone informado para confirmar o agendamento.</em></p></div>';

        this.addBotMessage(summary);
        this.showQuickReplies(['Preparo para exames', 'Convênios aceitos', 'Avaliar atendimento']);
    }

    // --- UI HELPERS ---
    addBotMessage(html) {
        var now = new Date();
        var time = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

        var messageDiv = document.createElement('div');
        messageDiv.className = 'message bot';
        messageDiv.innerHTML =
            '<div class="message-avatar"><i class="fas fa-robot"></i></div>' +
            '<div class="message-bubble">' + html +
            '<span class="message-time">' + time + '</span></div>';

        this.elements.messages.appendChild(messageDiv);
        this.scrollToBottom();
        this.messageCount++;
    }

    addUserMessage(text) {
        var now = new Date();
        var time = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

        var messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        messageDiv.innerHTML =
            '<div class="message-bubble">' + this.escapeHtml(text) +
            '<span class="message-time">' + time + '</span></div>' +
            '<div class="message-avatar"><i class="fas fa-user"></i></div>';

        this.elements.messages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        var typingDiv = document.createElement('div');
        typingDiv.className = 'message bot';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML =
            '<div class="message-avatar"><i class="fas fa-robot"></i></div>' +
            '<div class="typing-indicator">' +
            '<div class="typing-dot"></div>' +
            '<div class="typing-dot"></div>' +
            '<div class="typing-dot"></div></div>';

        this.elements.messages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        var typing = document.getElementById('typing-indicator');
        if (typing) typing.remove();
    }

    showQuickReplies(replies) {
        this.clearQuickReplies();
        for (var i = 0; i < replies.length; i++) {
            var btn = document.createElement('button');
            btn.className = 'quick-reply-btn';
            btn.textContent = replies[i];
            btn.addEventListener('click', (function(text) {
                return function() {
                    this.addUserMessage(text);
                    this.clearQuickReplies();
                    this.showTypingIndicator();
                    setTimeout(function() {
                        this.hideTypingIndicator();
                        this.processInput(text);
                    }.bind(this), 800);
                }.bind(this);
            }.bind(this))(replies[i]));
            this.elements.quickReplies.appendChild(btn);
        }
    }

    clearQuickReplies() {
        this.elements.quickReplies.innerHTML = '';
    }

    showRating() {
        var ratingDiv = document.createElement('div');
        ratingDiv.className = 'message bot';
        var ratingHtml =
            '<div class="message-avatar"><i class="fas fa-robot"></i></div>' +
            '<div class="message-bubble">' +
            'Avalie meu atendimento:<br>' +
            '<div class="rating-widget">';

        for (var i = 1; i <= 5; i++) {
            ratingHtml += '<span class="rating-star" data-rating="' + i + '"><i class="fas fa-star"></i></span>';
        }
        ratingHtml += '<span class="rating-text" id="ratingText"></span></div></div>';
        ratingDiv.innerHTML = ratingHtml;

        this.elements.messages.appendChild(ratingDiv);
        this.scrollToBottom();

        var stars = ratingDiv.querySelectorAll('.rating-star');
        var self = this;
        stars.forEach(function(star) {
            star.addEventListener('click', function() {
                var rating = parseInt(this.getAttribute('data-rating'));
                stars.forEach(function(s, idx) {
                    if (idx < rating) {
                        s.classList.add('active');
                    } else {
                        s.classList.remove('active');
                    }
                });
                var text = ratingDiv.querySelector('#ratingText');
                var labels = ['', 'Ruim', 'Regular', 'Bom', 'Muito Bom', 'Excelente'];
                if (text) text.textContent = labels[rating];

                setTimeout(function() {
                    self.addBotMessage(
                        'Obrigado pela avaliação de <strong>' + rating + '/5 estrelas</strong>! ' +
                        'Seu feedback é muito importante para melhorarmos nosso atendimento.'
                    );
                    self.showQuickReplies(['Agendar exame', 'Mais informações']);
                }, 500);
            });
        });
    }

    scrollToBottom() {
        this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
    }

    escapeHtml(text) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    // --- PERSISTÊNCIA ---
    saveHistory() {
        try {
            var messages = this.elements.messages.innerHTML;
            localStorage.setItem('biovida_chat_history', messages);
        } catch (e) {
            // localStorage unavailable
        }
    }

    loadHistory() {
        try {
            var history = localStorage.getItem('biovida_chat_history');
            if (history) {
                this.elements.messages.innerHTML = history;
                this.isFirstOpen = false;
                this.scrollToBottom();
            }
        } catch (e) {
            // localStorage unavailable
        }
    }

    clearChat() {
        this.elements.messages.innerHTML = '';
        this.clearQuickReplies();
        this.conversationState = null;
        this.appointmentData = {};
        try {
            localStorage.removeItem('biovida_chat_history');
        } catch (e) {
            // localStorage unavailable
        }
        this.showWelcomeMessage();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    window.bioAssistente = new BioAssistente();
});
