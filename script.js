// Variáveis Globais de Controle de Estado
let aguaIngerida = 0;
let alvoAgua = 0;

// ==========================================================================
// 🧭 CONTROLE DO MENU E ALTERNAÇÃO DA SETA (MOBILE)
// ==========================================================================
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const icone = document.querySelector('#btn-setinha i');
    
    if (!sidebar || !icone) return;

    sidebar.classList.toggle('open');
    
    // Altera o sentido do ícone da seta conforme o estado da barra
    if (sidebar.classList.contains('open')) {
        icone.className = "fa-solid fa-chevron-left";
    } else {
        icone.className = "fa-solid fa-chevron-right";
    }
}

// ==========================================================================
// 📑 SISTEMA NATIVO DE NAVEGAÇÃO ENTRE ABAS
// ==========================================================================
function mudarAba(abaId) {
    const paineis = document.querySelectorAll('.tab-panel');
    const botoes = document.querySelectorAll('.nav-item');
    
    const painelAlvo = document.getElementById(`panel-${abaId}`);
    const botaoAlvo = document.getElementById(`btn-${abaId}`);

    if (!painelAlvo) return;

    // Desativa o estado ativo de todos os elementos na tela
    paineis.forEach(panel => panel.classList.remove('active'));
    botoes.forEach(btn => btn.classList.remove('active'));
    
    // Ativa estritamente a aba e o botão selecionado
    painelAlvo.classList.add('active');
    if (botaoAlvo) {
        botaoAlvo.classList.add('active');
    }

    // Fechamento automático do menu lateral no celular após clique
    const sidebar = document.querySelector('.sidebar');
    const iconeSeta = document.querySelector('#btn-setinha i');
    
    if (sidebar && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        if (iconeSeta) {
            iconeSeta.className = "fa-solid fa-chevron-right";
        }
    }
    
    // Rola a tela do celular de volta para o topo para melhor usabilidade
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================================================
// 🧮 PROCESSADOR BIOMÉTRICO PRINCIPAL
// ==========================================================================
function calcularMetabolismoGeral() {
    // Captura dos elementos do formulário
    const nomeInput = document.getElementById('nome');
    const pesoInput = document.getElementById('peso');
    const alturaInput = document.getElementById('altura');
    const idadeInput = document.getElementById('idade');
    const objetivoInput = document.getElementById('objetivo');
    const sexoInput = document.getElementById('sexo');

    const nome = nomeInput ? nomeInput.value || 'Visitante' : 'Visitante';
    const peso = pesoInput ? parseFloat(pesoInput.value) : 0;
    const altura = alturaInput ? parseFloat(alturaInput.value) : 0;
    const idade = idadeInput ? parseInt(idadeInput.value) : 0;
    const objetivo = objetivoInput ? objetivoInput.value : 'Manutenção';
    const sexo = sexoInput ? sexoInput.value : '';

    // Validação obrigatória contra dados vazios
    if (!peso || !altura || !idade || !sexo) {
        alert('Por favor, preencha Peso, Altura, Idade e Gênero para computar o laudo!');
        return;
    }

    // Redireciona o usuário imediatamente para o painel de resultados no celular
    mudarAba('painel');

    // 1. Métricas do IMC
    const imc = (peso / ((altura / 100) * (altura / 100))).toFixed(1);
    let imcStatus = "Peso Saudável 🍏";
    if (imc < 18.5) imcStatus = "Abaixo do Peso ⚠️";
    else if (imc >= 25 && imc < 30) imcStatus = "Sobrepeso 🍎";
    else if (imc >= 30) imcStatus = "Obesidade 🚨";

    // 2. Métrica de Hidratação Diária (35ml por kg)
    alvoAgua = Math.round(peso * 35);
    
    // 3. Taxa Metabólica Basal (TMB - Harris-Benedict)
    let tmb = (10 * peso) + (6.25 * altura) - (5 * idade);
    tmb = sexo === 'M' ? tmb + 5 : tmb - 161;
    
    // 4. Gasto Energético Total Calculado
    let gastoTotal = Math.round(tmb * 1.4);
    if (objetivo === "Emagrecimento") gastoTotal -= 400;
    if (objetivo === "Hipertrofia") gastoTotal += 350;

    // Injeção de dados nos blocos do painel principal
    const elImc = document.getElementById('panel-imc');
    const elImcStatus = document.getElementById('panel-imc-status');
    const elTmb = document.getElementById('panel-tmb');
    const elGasto = document.getElementById('panel-gasto');
    const elWaterText = document.getElementById('water-text');
    const elWelcome = document.getElementById('welcome-msg');

    if (elImc) elImc.innerText = imc;
    if (elImcStatus) elImcStatus.innerText = imcStatus;
    if (elTmb) elTmb.innerText = `${Math.round(tmb)} kcal`;
    if (elGasto) elGasto.innerText = `${gastoTotal} kcal`;
    if (elWelcome) elWelcome.innerText = `E aí, ${nome}! Tudo pronto! ✨`;

    // Atualização da meta de água inicial
    if (elWaterText) {
        elWaterText.innerText = `${aguaIngerida} ml / ${alvoAgua} ml`;
        atualizarBarraAgua();
    }

    // Cálculo e renderização dos Macronutrientes
    const txtP = document.getElementById('txt-p');
    const txtC = document.getElementById('txt-c');
    const txtG = document.getElementById('txt-g');
    const barP = document.getElementById('macro-p');
    const barC = document.getElementById('macro-c');
    const barG = document.getElementById('macro-g');

    if (txtP) txtP.innerText = `${Math.round(peso * 2)}g (${Math.round(peso * 2 * 4)} kcal)`;
    if (txtC) txtC.innerText = `${Math.round(peso * 3.5)}g (${Math.round(peso * 3.5 * 4)} kcal)`;
    if (txtG) txtG.innerText = `${Math.round(peso * 0.9)}g (${Math.round(peso * 0.9 * 9)} kcal)`;
    
    if (barP) barP.style.width = '35%';
    if (barC) barC.style.width = '50%';
    if (barG) barG.style.width = '15%';

    // ==========================================
    // 🏋️ CONFIGURAÇÃO DE TREINOS ADAPTADOS
    // ==========================================
    const workoutPlan = document.getElementById('workout-plan-content');
    if (workoutPlan) {
        let treinoHTML = '';
        
        if (objetivo === "Emagrecimento") {
            treinoHTML = `
                <div class="dia-card" style="border-left-color: #ef4444;">
                    <div class="dia-header"><span>Segunda, Quarta e Sexta</span> <span class="dia-badge" style="background:#fee2e2; color:#991b1b;">Circuito Funcional + Cardio</span></div>
                    <div class="list-item">🏋️ **Musculação:** Treino Geral (Corpo Todo) - 3 séries de 15 repetições (foco em resistência).</div>
                    <div class="list-item">🏃 **Cardio Intensivo:** 30 a 40 minutos de corrida moderada ou bike ao final.</div>
                </div>
                <div class="dia-card" style="border-left-color: #3b82f6;">
                    <div class="dia-header"><span>Terça e Quinta</span> <span class="dia-badge" style="background:#dbeafe; color:#1e40af;">Cardio HIIT Isolado</span></div>
                    <div class="list-item">🚴 **HIIT:** 20 minutos de tiros na bicicleta ou esteira (1 min rápido / 1 min lento).</div>
                    <div class="list-item">🧘 **Abdominais:** 3 séries de 20 repetições (Remador e Prancha).</div>
                </div>`;
        } else if (objetivo === "Hipertrofia") {
            treinoHTML = `
                <div class="dia-card" style="border-left-color: #10b981;">
                    <div class="dia-header"><span>Segunda e Quinta</span> <span class="dia-badge" style="background:#d1fae5; color:#065f46;">Treino A: Superior (Foco Força)</span></div>
                    <div class="list-item">💪 **Músculos:** Peito, Ombros, Tríceps e Costas. 4 séries de 8 a 10 repetições com carga alta.</div>
                    <div class="list-item">🏃 **Cardio Controlado:** Apenas 15 minutos de caminhada na esteira para saúde do coração.</div>
                </div>
                <div class="dia-card" style="border-left-color: #f59e0b;">
                    <div class="dia-header"><span>Terça e Sexta</span> <span class="dia-badge" style="background:#fef3c7; color:#92400e;">Treino B: Inferior (Foco Volume)</span></div>
                    <div class="list-item">🦵 **Músculos:** Quadríceps, Posterior de Coxa e Panturrilhas. 4 séries de 10 repetições.</div>
                    <div class="list-item">🛑 **Cardio:** Sem cardio neste dia para preservar a recuperação muscular.</div>
                </div>`;
        } else { // Manutenção
            treinoHTML = `
                <div class="dia-card" style="border-left-color: #6366f1;">
                    <div class="dia-header"><span>Segunda, Terça, Quinta e Sexta</span> <span class="dia-badge" style="background:#e0e7ff; color:#3730a3;">Treino Misto Equilibrado</span></div>
                    <div class="list-item">💪 **Músculos:** Divisão tradicional (A: Superior / B: Inferior) - 3 séries de 12 repetições.</div>
                    <div class="list-item">🏃 **Cardio Moderado:** 20 a 30 minutos de caminhada rápida ou elíptico após o treino.</div>
                </div>`;
        }
        workoutPlan.innerHTML = treinoHTML;
    }

    // ==========================================
    // 🍽️ CONFIGURAÇÃO DE CARDÁPIOS DETALHADOS
    // ==========================================
    const dietPlan = document.getElementById('diet-plan-content');
    if (dietPlan) {
        let cardapioHTML = `
            <p class="section-subtitle" style="margin-bottom: 15px;">Abaixo está um plano focado no seu objetivo de **${objetivo}**, calculado para atingir **${gastoTotal} kcal** por dia.</p>
        `;

        if (objetivo === "Emagrecimento") {
            cardapioHTML += `
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">☕ Café da Manhã (07:00)</div>
                    <div class="list-item">🍳 2 Ovos mexidos (sem óleo) + 1 fatia de Pão Integral.</div>
                    <div class="list-item">☕ Café ou chá sem açúcar + 100g de Melão ou Mamão.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🥦 Almoço (12:00)</div>
                    <div class="list-item">🥩 ${Math.round(peso * 2)}g de Peito de Frango Grelhado Magro.</div>
                    <div class="list-item">🍚 3 colheres de sopa de Arroz Integral + 1 concha de Feijão.</div>
                    <div class="list-item">🥗 Salada de folhas verdes à vontade com 1 colher de chá de azeite.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🍎 Lanche da Tarde (16:00)</div>
                    <div class="list-item">🥛 1 Pote de Iogurte Desnatado Natural + 1 colher de Aveia.</div>
                    <div class="list-item">🥜 4 Castanhas do Pará.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🐟 Jantar (19:30)</div>
                    <div class="list-item">🐟 ${Math.round(peso * 1.8)}g de Filé de Peixe ou Frango Desfiado.</div>
                    <div class="list-item">🥦 1 prato cheio de Legumes cozidos no vapor (Brócolis e Cenoura).</div>
                </div>`;
        } else if (objetivo === "Hipertrofia") {
            cardapioHTML += `
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">☕ Café da Manhã (07:00)</div>
                    <div class="list-item">🍳 3 Ovos inteiros + 2 fatias de Pão Integral.</div>
                    <div class="list-item">🍌 1 Banana grande amassada com 2 colheres de sopa de Aveia e 1 de mel.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🥦 Almoço (12:00)</div>
                    <div class="list-item">🥩 ${Math.round(peso * 2.5)}g de Carne Patinho ou Frango Grelhado.</div>
                    <div class="list-item">🍚 6 colheres de sopa cheias de Arroz + 1 concha cheia de Feijão.</div>
                    <div class="list-item">🥔 100g de Batata Doce cozida.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🍎 Lanche da Tarde (16:00)</div>
                    <div class="list-item">🥪 Sanduíche: 2 fatias de pão + 4 colheres de Frango desfiado com Creme de Ricota.</div>
                    <div class="list-item">🥛 1 Copo de Vitamina de Leite Integral com Frutas.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🍝 Jantar (19:30)</div>
                    <div class="list-item">🥩 ${Math.round(peso * 2.3)}g de Proteína (Frango ou Carne).</div>
                    <div class="list-item">🍝 1 prato fundo de Macarrão ao molho de tomate caseiro.</div>
                    <div class="list-item">🥑 1/4 de Abacate para fornecimento de gorduras boas.</div>
                </div>`;
        } else { // Manutenção
            cardapioHTML += `
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">☕ Café da Manhã (07:00)</div>
                    <div class="list-item">🍳 2 Ovos mexidos + 2 fatias de Pão Integral com fio de azeite.</div>
                    <div class="list-item">🍎 1 Maçã fresca.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🥦 Almoço (12:00)</div>
                    <div class="list-item">🥩 ${Math.round(peso * 2) - 20}g de Grelhado de sua preferência.</div>
                    <div class="list-item">🍚 4 colheres de sopa de Arroz + 1 concha de Feijão.</div>
                    <div class="list-item">🥕 Purê de Batata ou Legumes variados refogados.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🍎 Lanche da Tarde (16:00)</div>
                    <div class="list-item">🥛 1 Iogurte com Cereais + 1 Banana.</div>
                </div>
                <div class="cardapio-refeicao">
                    <div class="refeicao-title">🍽️ Jantar (19:30)</div>
                    <div class="list-item">🥩 Mesma quantidade de proteína do almoço.</div>
                    <div class="list-item">🍚 3 colheres de Arroz ou 2 fatias de Pão Integral.</div>
                </div>`;
        }
        dietPlan.innerHTML = cardapioHTML;
    }

    // ==========================================
    // 🚀 GERAÇÃO DO LAUDO VISUAL DO TOTEM
    // ==========================================
    const laudoCompleto = document.getElementById('laudo-completo');
    if (laudoCompleto) {
        laudoCompleto.innerHTML = `
            <div class="laudo-header-print">
                <h3>Laudo Biométrico Oficial</h3>
                <p>NutriLife - Sistema de Avaliação Física Inteligente</p>
            </div>
            <table class="laudo-tabela">
                <tr>
                    <td>👤 Nome do Avaliado:</td>
                    <td>${nome}</td>
                </tr>
                <tr>
                    <td>⚖️ Índice de Massa Corporal (IMC):</td>
                    <td><span style="color:#2563eb; font-weight:bold;">${imc} kg/m²</span><br><small style="font-size:11px; color:#64748b;">(${imcStatus})</small></td>
                </tr>
                <tr>
                    <td>🔥 Metabolismo Basal (TMB):</td>
                    <td>${Math.round(tmb)} kcal</td>
                </tr>
                <tr>
                    <td>🎯 Gasto Calórico Alvo:</td>
                    <td><span style="color:#16a34a; font-weight:bold;">${gastoTotal} kcal</span></td>
                </tr>
                <tr>
                    <td>🍇 Objetivo Selecionado:</td>
                    <td>${objetivo}</td>
                </tr>
                <tr>
                    <td>💧 Consumo de Água Mínimo:</td>
                    <td>${alvoAgua} ml / dia</td>
                </tr>
            </table>
            <div class="laudo-footer-badge">
                ✅ Avaliação concluída com sucesso na Feira de Ciências!
            </div>
        `;
    }
}

// ==========================================================================
// 💧 MECANISMO INTERATIVO DE HIDRATAÇÃO
// ==========================================================================
function beberAgua(quantidade) {
    if (alvoAgua === 0) {
        alert('Crie seu perfil na primeira aba para estipular sua meta diária de água!');
        return;
    }
    
    aguaIngerida += Math.round(quantidade);
    
    const elWaterText = document.getElementById('water-text');
    if (elWaterText) {
        elWaterText.innerText = `${aguaIngerida} ml / ${alvoAgua} ml`;
    }
    atualizarBarraAgua();
}

function atualizarBarraAgua() {
    const elWaterBar = document.getElementById('water-bar');
    if (alvoAgua === 0 || !elWaterBar) return;
    
    let pct = (aguaIngerida / alvoAgua) * 100;
    if (pct > 100) pct = 100;
    
    elWaterBar.style.width = `${pct}%`;
}

// ==========================================================================
// 📲 INTEGRACÃO REAL E DISPARO DE MENSAGENS VIA WHATSAPP
// ==========================================================================
function enviarLaudoWhatsApp() {
    const whatsappInput = document.getElementById('totem-whatsapp');
    let numero = whatsappInput ? whatsappInput.value.replace(/\D/g, '') : '';
    
    if (!numero) {
        alert('Por favor, informe o número de celular com DDD para realizar o envio!');
        return;
    }

    if (numero.length === 11 || numero.length === 10) {
        numero = '55' + numero;
    }

    // Coleta as variáveis de forma estável diretamente das fontes seguras do formulário
    const nomeInput = document.getElementById('nome');
    const imcInput = document.getElementById('panel-imc');
    const gastoInput = document.getElementById('panel-gasto');

    const nome = nomeInput ? nomeInput.value || 'Visitante' : 'Visitante';
    const imc = imcInput ? imcInput.innerText : '--';
    const gasto = gastoInput ? gastoInput.innerText : '--';

    const textoMensagem = `*📋 LAUDO BIOMÉTRICO - NUTRILIFE* 🥑%0A%0AOlá! Aqui estão os resultados da avaliação física na Feira de Ciências:%0A%0A👤 *Paciente:* ${nome}%0A📊 *IMC:* ${imc} kg/m²%0A🎯 *Meta Calórica Diária:* ${gasto}%0A💧 *Meta de Hidratação:* ${alvoAgua} ml%0A%0A_Obrigado por participar do nosso projeto!_ ✨`;

    const urlWhatsApp = `https://api.whatsapp.com/send?phone=${numero}&text=${textoMensagem}`;
    window.open(urlWhatsApp, '_blank');
}
