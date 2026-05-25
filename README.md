# BioVida Clínica - Chatbot de Biomedicina

Chatbot inteligente para a clínica de Biomedicina **BioVida**, integrado a uma landing page profissional.

## Funcionalidades do Chatbot

- **Respostas inteligentes** baseadas em palavras-chave (NLP simplificado)
- **Fluxo de agendamento** interativo com coleta de dados passo a passo
- **Detecção de emergência** com redirecionamento para SAMU/Bombeiros
- **Pré-triagem de sintomas** com sugestão de exames
- **Botões de resposta rápida** dinâmicos e contextuais
- **Animação de digitação** (typing indicator) para simular conversa real
- **Avaliação de satisfação** com sistema de estrelas
- **Histórico de conversa** persistente via localStorage
- **Saudação contextual** por horário (bom dia/boa tarde/boa noite)
- **Informações detalhadas** sobre 15+ tipos de exames laboratoriais

## Temas Abordados pelo Chatbot

| Categoria | Exemplos |
|-----------|----------|
| Exames | Hemograma, Glicemia, Colesterol, PCR, TSH, Urina, PSA, Vitaminas |
| Serviços | Análises Clínicas, Biologia Molecular, Microbiologia, Imunologia |
| Agendamento | Fluxo completo: Nome → Telefone → Exame → Data → Horário |
| Preparo | Jejum, medicamentos, horários, orientações gerais |
| Convênios | Unimed, Bradesco, Amil, SulAmérica, formas de pagamento |
| Contato | Telefone, WhatsApp, e-mail, endereço |
| Emergência | Detecção automática → SAMU 192 / Bombeiros 193 |

## Tecnologias

- HTML5, CSS3, JavaScript (Vanilla)
- Bootstrap 4.5
- Font Awesome 5
- Google Fonts (Poppins)

## Como Usar

1. Abra o arquivo `index.html` no navegador
2. Clique no botão de chat (canto inferior direito) ou em "Fale com Nosso Assistente"
3. Interaja com o chatbot digitando mensagens ou usando os botões rápidos

## Estrutura do Projeto

```
ML-CHATBOT-MATTOS/
├── index.html          # Página principal
├── css/
│   ├── style.css       # Estilos da landing page
│   └── chatbot.css     # Estilos do chatbot
├── js/
│   ├── chatbot.js      # Lógica do chatbot (BioAssistente)
│   └── main.js         # Scripts gerais da página
└── README.md
```

## Autor

Gustavo Mattos
