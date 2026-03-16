# Web AI Example: Gemini Nano 🤖

Este projeto demonstra a implementação da **Prompt API** nativa do Google Chrome, permitindo a execução de modelos de linguagem de grande porte (LLMs) diretamente no navegador do usuário (on-device AI). 

Utilizando o **Gemini Nano**, o projeto permite processar perguntas e respostas de forma clara e objetiva, com controle total de parâmetros como `temperature` e `topK`, tudo rodando localmente sem a necessidade de chaves de API externas.

## ✨ Funcionalidades

- **Processamento On-Device:** Respostas rápidas e com maior privacidade.
- **Streaming de Resposta:** Visualização em tempo real conforme a IA gera o texto.
- **Controle de Parâmetros:** Ajuste fino de `temperature` e `topK` via interface.
- **Gerenciamento de Download:** Sistema inteligente que detecta a necessidade de baixar o modelo e solicita a interação do usuário para iniciar.

## 🚀 Pré-requisitos (Configuração do Chrome)

Como esta é uma API experimental, você precisa de uma versão recente do **Google Chrome** ou **Chrome Canary** e ativar as seguintes flags:

1. Acesse `chrome://flags/#prompt-api-for-gemini-nano` e mude para **Enabled**.
2. Acesse `chrome://flags/#optimization-guide-on-device-model` e mude para **Enabled BypassPrefRequirement**.
3. Reinicie o navegador.
4. (Opcional) Verifique em `chrome://components` se o componente "Optimization Guide On Device Model" está atualizado.

## 🛠️ Tecnologias

- **JavaScript (ES6+)**
- **Prompt API (Chrome Built-in AI)**
- **HTML5 / CSS3 (Bootstrap)**

## 📦 Como rodar o projeto

1. Clone o repositório:
   ```bash
   git clone [https://github.com/scmfaria/web-ai-example.git](https://github.com/scmfaria/web-ai-example.git)
