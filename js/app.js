// Variável global para a planilha
let planilha;

// Funções de interface
function openTab(tabName) {
    // Esconde todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove classe active de todos os botões
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Mostra a aba selecionada
    const targetTab = document.getElementById(tabName);
    const targetButton = event?.currentTarget || document.querySelector(`[onclick="openTab('${tabName}')"]`);
    
    if (targetTab) {
        targetTab.classList.add('active');
    }
    if (targetButton) {
        targetButton.classList.add('active');
    }
}

function exportData() {
    if (planilha) {
        planilha.exportData();
    }
}

function importData() {
    if (planilha) {
        planilha.importData();
    }
}

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', () => {
    console.log('Inicializando Planilha DND...');
    
    // Inicializa a planilha
    planilha = new PlanilhaDND();
    // Tornar a instância acessível globalmente para handlers inline (onclick/onchange)
    window.planilha = planilha;
    
    // Configura o import de arquivo
    const importFile = document.getElementById('importFile');
    if (importFile) {
        importFile.addEventListener('change', (e) => {
            planilha.handleFileImport(e);
        });
    }

    // Configura as anotações rápidas
    const notesArea = document.getElementById('quickNotes');
    if (notesArea) {
        notesArea.value = planilha.data.anotacoes || '';
        notesArea.addEventListener('input', (e) => {
            planilha.data.anotacoes = e.target.value;
            planilha.saveData();
        });
    }

    // Adiciona estilos para os botões de delete
    const style = document.createElement('style');
    style.textContent = `
        .delete-btn {
            background: #e74c3c;
            color: white;
            border: none;
            padding: 5px 10px;
            border-radius: 3px;
            cursor: pointer;
            transition: background 0.3s ease;
        }
        .delete-btn:hover {
            background: #c0392b;
        }
        
        /* Garantir que as tabelas sejam responsivas */
        table {
            table-layout: fixed;
            width: 100%;
        }
        
        th, td {
            word-wrap: break-word;
        }
        
        input, select {
            max-width: 100%;
            box-sizing: border-box;
        }
    `;
    document.head.appendChild(style);

    console.log('Planilha DND inicializada com sucesso!');
    
    // Modal de seleção de abas - wiring
    const sheetModal = document.getElementById('sheetSelectModal');
    const cancelBtn = document.getElementById('cancelExportSheets');
    const confirmBtn = document.getElementById('confirmExportSheets');

    function openSheetModal() {
        if (sheetModal) sheetModal.style.display = 'block';
    }

    function closeSheetModal() {
        if (sheetModal) sheetModal.style.display = 'none';
    }

    if (cancelBtn) cancelBtn.addEventListener('click', closeSheetModal);
    if (confirmBtn) confirmBtn.addEventListener('click', () => {
        // collect selected checkboxes
        const checks = sheetModal.querySelectorAll('input[type="checkbox"][data-sheet]:checked');
        const keys = Array.from(checks).map(c => c.getAttribute('data-sheet'));
        if (window.planilha) {
            Utils.exportToXlsx(window.planilha.data, 'phandelver.xlsx', keys);
        }
        closeSheetModal();
    });

    // Open modal when data-action exportXlsx is triggered (fallback if delegated handler not used)
    document.querySelectorAll('[data-action="exportXlsx"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openSheetModal();
        });
    });

    // Simple modal styles (in case not present in CSS)
    const modalStyle = document.createElement('style');
    modalStyle.textContent = `
        .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; z-index:2000; }
        .modal-content { background: white; padding: 20px; border-radius: 8px; width: 320px; max-width: 90%; }
        .modal-body { max-height: 240px; overflow:auto; margin-bottom: 12px; }
        .modal-actions { display:flex; justify-content:flex-end; gap:8px; }
    `;
    document.head.appendChild(modalStyle);
});

// Adiciona suporte a teclas de atalho
document.addEventListener('keydown', (e) => {
    // Ctrl+N - Nova sessão
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        if (planilha) planilha.quickAddSession();
    }
    // Ctrl+J - Novo jogador
    if (e.ctrlKey && e.key === 'j') {
        e.preventDefault();
        if (planilha) planilha.quickAddPlayer();
    }
});

// Torna as funções globais disponíveis
window.openTab = openTab;
window.exportData = exportData;
window.importData = importData;

// Delegação de eventos para data-action
document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    const id = target.getAttribute('data-id');
    const field = target.getAttribute('data-field');

    if (!window.planilha) return;

    switch (action) {
        case 'quickAddSession': window.planilha.quickAddSession(); break;
        case 'quickAddPlayer': window.planilha.quickAddPlayer(); break;
        case 'quickAddNPC': window.planilha.quickAddNPC(); break;
        case 'addSessao': window.planilha.addSessao(); break;
        case 'addJogador': window.planilha.addJogador(); break;
        case 'addNPC': window.planilha.addNPC(); break;
        case 'addEncontro': window.planilha.addEncontro(); break;
        case 'addMissao': window.planilha.addMissao(); break;
        case 'deleteSessao': window.planilha.deleteSessao(id); break;
        case 'deleteJogador': window.planilha.deleteJogador(id); break;
        case 'deleteNPC': window.planilha.deleteNPC(id); break;
        case 'deleteEncontro': window.planilha.deleteEncontro(id); break;
        case 'deleteMissao': window.planilha.deleteMissao(id); break;
        case 'exportData': exportData(); break;
        case 'exportXlsx':
            if (window.planilha) Utils.exportToXlsx(window.planilha.data);
            break;
        case 'applyDamage': {
            const amt = parseInt(target.getAttribute('data-amount')) || 0;
            if (window.planilha) window.planilha.applyDamage(id, null, amt);
            break;
        }
        case 'applyHeal': {
            const amt = parseInt(target.getAttribute('data-amount')) || 0;
            if (window.planilha) window.planilha.applyHeal(id, null, amt);
            break;
        }
        case 'importData': importData(); break;
        case 'openTab':
            const targetTab = target.getAttribute('data-target');
            if (targetTab) openTab(targetTab);
            break;
    }
});

// Handle input/change events for dynamic updates
document.addEventListener('input', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const action = t.getAttribute('data-action');
    const id = t.getAttribute('data-id');
    const field = t.getAttribute('data-field');
    if (!window.planilha) return;
    if (action && field && id) {
        const value = e.target.value;
        const method = window.planilha[action];
        if (typeof method === 'function') {
            method.call(window.planilha, id, field, value);
        }
    }
});

document.addEventListener('change', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const action = t.getAttribute('data-action');
    const id = t.getAttribute('data-id');
    const field = t.getAttribute('data-field');
    if (!window.planilha) return;
    if (action && field && id) {
        const value = e.target.value;
        const method = window.planilha[action];
        if (typeof method === 'function') {
            method.call(window.planilha, id, field, value);
        }
    }
});