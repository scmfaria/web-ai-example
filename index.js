const aiContext = {
    session: null,
    abortController: null,
    isGenerating: false,
    needsDownload: false, // Nova flag
};

const elements = {
    temperature: document.getElementById('temperature'),
    temperatureValue: document.getElementById('temp-value'),
    topKValue: document.getElementById('topk-value'),
    topK: document.getElementById('topK'),
    form: document.getElementById('question-form'),
    questionInput: document.getElementById('question'),
    output: document.getElementById('output'),
    button: document.getElementById('ask-button'),
    year: document.getElementById('year'),
}

async function setupEventListeners() {
    elements.temperature.addEventListener('input', (e) => {
        elements.temperatureValue.textContent = e.target.value;
    });

    elements.topK.addEventListener('input', (e) => {
        elements.topKValue.textContent = e.target.value;
    });

    elements.form.addEventListener('submit', async function (event) {
        event.preventDefault();

        // Se precisar baixar, o clique no form/botão inicia o download
        if (aiContext.needsDownload) {
            startModelDownload();
            return;
        }

        if (aiContext.isGenerating) {
            toggleSendOrStopButton(false)
            return;
        }

        onSubmitQuestion();
    });
}

// NOVA FUNÇÃO: Dispara o download após o clique
async function startModelDownload() {
    elements.button.disabled = true;
    elements.output.textContent = "Iniciando download... Por favor, aguarde.";
    
    try {
        const session = await LanguageModel.create({
            expectedInputLanguages: ["pt"],
            monitor(m) {
                m.addEventListener('downloadprogress', (e) => {
                    const percent = ((e.loaded / e.total) * 100).toFixed(0);
                    elements.output.textContent = `Baixando modelo: ${percent}%...`;
                });
            }
        });
        // Teste rápido para garantir que inicializou
        await session.prompt('Olá');
        session.destroy();
        
        // Finalizou download
        aiContext.needsDownload = false;
        elements.button.disabled = false;
        elements.button.textContent = 'Enviar';
        elements.output.textContent = "Modelo baixado com sucesso! Pode fazer sua pergunta.";
    } catch (error) {
        console.error('Error downloading model:', error);
        elements.output.textContent = `⚠️ Erro ao baixar: ${error.message}`;
        elements.button.disabled = false;
    }
}

async function onSubmitQuestion() {
    const questionInput = elements.questionInput;
    const output = elements.output;
    const question = questionInput.value;

    if (!question.trim()) return;

    const temperature = parseFloat(elements.temperature.value);
    const topK = parseInt(elements.topK.value);

    toggleSendOrStopButton(true)

    output.textContent = 'Processing...';
    
    try {
        const aiResponseChunks = await askAI(question, temperature, topK);
        output.textContent = '';

        for await (const chunk of aiResponseChunks) {
            if (aiContext.abortController.signal.aborted) break;
            output.textContent += chunk;
        }
    } catch (e) {
        output.textContent = "Erro na geração: " + e.message;
    }

   toggleSendOrStopButton(false);
}

function toggleSendOrStopButton(isGenerating) {
    if (isGenerating) {
        aiContext.isGenerating = isGenerating;
        elements.button.textContent = 'Parar';
        elements.button.classList.add('stop-button');
    } else {
        aiContext.abortController?.abort();
        aiContext.isGenerating = isGenerating;
        elements.button.textContent = 'Enviar';
        elements.button.classList.remove('stop-button');
    }
}

async function* askAI(question, temperature, topK) {
    aiContext.abortController?.abort();
    aiContext.abortController = new AbortController();

    if (aiContext.session) {
        aiContext.session.destroy();
    }

    aiContext.session = await LanguageModel.create({
        expectedInputLanguages: ["pt"],
        temperature: temperature,
        topK: topK,
    });

    const responseStream = await aiContext.session.promptStreaming(question, {
        signal: aiContext.abortController.signal,
    });

    for await (const chunk of responseStream) {
        if (aiContext.abortController.signal.aborted) break;
        yield chunk;
    }
}

async function checkRequirements() {
    const errors = [];
    if (!window.chrome) errors.push("⚠️ Use o Google Chrome.");
    if (!('LanguageModel' in self)) {
        errors.push("⚠️ APIs de IA desativadas em chrome://flags.");
        return errors;
    }

    const availability = await LanguageModel.availability({ languages: ["pt"] });
    
    if (availability === 'available') return null;

    if (availability === 'downloading') {
        errors.push(`⚠️ O modelo está sendo baixado. Aguarde.`);
    }

    if (availability === 'downloadable') {
        // AJUSTE: Não tenta baixar aqui, apenas avisa e prepara o botão
        aiContext.needsDownload = true;
        elements.button.textContent = 'Baixar Modelo (IA)';
        errors.push(`O modelo de IA de ~2GB precisa ser baixado para funcionar.`);
    }

    if (availability === 'unavailable') {
        errors.push(`⚠️ Dispositivo não suporta IA nativa.`);
    }

    return errors.length ? errors : null;
}

(async function main() {
    if(elements.year) elements.year.textContent = new Date().getFullYear();

    const reqErrors = await checkRequirements();
    if (reqErrors && !aiContext.needsDownload) {
        elements.output.innerHTML = reqErrors.join('<br/>');
        elements.button.disabled = true;
        return;
    } else if (aiContext.needsDownload) {
        elements.output.innerHTML = reqErrors.join('<br/>');
    }

    try {
        const params = await LanguageModel.params();
        elements.topK.max = params.maxTopK;
        elements.topK.value = params.defaultTopK;
        elements.topKValue.textContent = params.defaultTopK;
        elements.temperature.value = params.defaultTemperature;
        elements.temperatureValue.textContent = params.defaultTemperature;
    } catch(e) { console.log("Params not available yet"); }

    return setupEventListeners();
})();