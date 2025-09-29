class PlanilhaDND {
    constructor() {
        this.data = this.loadData();
        this.init();
    }

    init() {
        this.renderAll();
        this.setupAutoSave();
    }

    loadData() {
        const saved = localStorage.getItem('phandelverData');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (error) {
                console.error('Erro ao carregar dados:', error);
                return this.getDefaultData();
            }
        }
        return this.getDefaultData();
    }

    getDefaultData() {
        return {
            sessoes: [
                {
                    id: Utils.generateId(),
                    data: "",
                    sessao: 1,
                    titulo: "Estrada para Phandalin",
                    local: "Cova dos Goblins",
                    xp: "",
                    status: "planejada"
                }
            ],
            jogadores: [],
            npcs: [
                {
                    id: Utils.generateId(),
                    nome: "Gundren Rockseeker",
                    localizacao: "Cativeiro",
                    importancia: "Contratante",
                    missao: "Resgatar",
                    alinhamento: "Legal Bom",
                    status: "ativo"
                },
                {
                    id: Utils.generateId(),
                    nome: "Sildar Hallwinter",
                    localizacao: "Phandalin",
                    importancia: "Aliado",
                    missao: "Proteger a cidade",
                    alinhamento: "Legal Bom",
                    status: "ativo"
                }
            ],
            encontros: [],
            missoes: [
                {
                    id: Utils.generateId(),
                    nome: "Resgatar Gundren",
                    cliente: "Sildar Hallwinter",
                    objetivo: "Encontrar e resgatar Gundren Rockseeker",
                    recompensa: "100 PO + informações",
                    urgencia: "alta",
                    status: "ativa"
                }
            ],
            anotacoes: ""
        };
    }

    // Aplicar dano/curar para jogador ou NPC
    applyDamage(id, _, amount) {
        amount = parseInt(amount) || 0;
        let target = this.data.jogadores.find(j => j.id == id) || this.data.npcs.find(n => n.id == id);
        if (!target) return;
        target.pv = Math.max(0, (parseInt(target.pv) || 0) - amount);
        this.saveData();
        this.renderAll();
    }

    applyHeal(id, _, amount) {
        amount = parseInt(amount) || 0;
        let target = this.data.jogadores.find(j => j.id == id) || this.data.npcs.find(n => n.id == id);
        if (!target) return;
        const max = parseInt(target.maxPv) || (parseInt(target.pv) || 0);
        target.pv = Math.min(max, (parseInt(target.pv) || 0) + amount);
        this.saveData();
        this.renderAll();
    }

    saveData() {
        try {
            localStorage.setItem('phandelverData', JSON.stringify(this.data));
            this.showSaveIndicator();
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            Utils.showNotification('Erro ao salvar dados!', 'error');
        }
    }

    showSaveIndicator() {
        Utils.showNotification('Dados Salvos!', 'success');
    }

    setupAutoSave() {
        const saveHandler = Utils.debounce(() => this.saveData(), 1000);
        
        // Usar event delegation para inputs dinâmicos
        document.addEventListener('input', (e) => {
            if (e.target.matches('input, select, textarea')) {
                saveHandler();
            }
        });
        
        document.addEventListener('change', (e) => {
            if (e.target.matches('input, select, textarea')) {
                saveHandler();
            }
        });
    }

    // 🔥 MÉTODOS DE AÇÃO RÁPIDA
    quickAddSession() {
        this.addSessao();
        openTab('sessoes');
    }

    quickAddPlayer() {
        this.addJogador();
        openTab('jogadores');
    }

    quickAddNPC() {
        this.addNPC();
        openTab('npcs');
    }

    quickAddMission() {
        this.addMissao();
        openTab('missoes');
    }

    // Métodos de adição
    addSessao() {
        const novaSessao = {
            id: Utils.generateId(),
            data: "",
            sessao: this.data.sessoes.length + 1,
            titulo: "Nova Sessão",
            local: "A Definir",
            xp: "",
            status: "planejada"
        };
        this.data.sessoes.push(novaSessao);
        this.renderSessoes();
        this.saveData();
    }

    addJogador() {
        const novoJogador = {
            id: Utils.generateId(),
            personagem: "Novo Personagem",
            jogador: "Nome do Jogador",
            nivel: 1,
            classe: "Guerreiro",
            raca: "Humano",
            pv: "10",
            maxPv: "10",
            ca: "16",
            condicoes: ""
        };
        this.data.jogadores.push(novoJogador);
        this.renderJogadores();
        this.saveData();
    }

    addNPC() {
        const novoNPC = {
            id: Utils.generateId(),
            nome: "Novo NPC",
            localizacao: "Phandalin",
            importancia: "Secundário",
            missao: "A Definir",
            alinhamento: "Neutro",
            status: "ativo",
            pv: "",
            maxPv: "",
            condicoes: ""
        };
        this.data.npcs.push(novoNPC);
        this.renderNPCs();
        this.saveData();
    }

    addEncontro() {
        const novoEncontro = {
            id: Utils.generateId(),
            nome: "Novo Encontro",
            local: "Floresta",
            inimigos: "Goblins",
            dificuldade: "Fácil",
            xp: "50",
            status: "planejado"
        };
        this.data.encontros.push(novoEncontro);
        this.renderEncontros();
        this.saveData();
    }

    addMissao() {
        const novaMissao = {
            id: Utils.generateId(),
            nome: "Nova Missão",
            cliente: "NPC",
            objetivo: "Objetivo da missão",
            recompensa: "Recompensa",
            urgencia: "media",
            status: "ativa"
        };
        this.data.missoes.push(novaMissao);
        this.renderMissoes();
        this.saveData();
    }

    // Renderização
    renderAll() {
        this.renderSessoes();
        this.renderJogadores();
        this.renderNPCs();
        this.renderEncontros();
        this.renderMissoes();
        this.renderDashboard();
    }

    renderSessoes() {
        const tbody = document.querySelector('#sessionsTable tbody');
        const emptyState = document.getElementById('sessoesEmptyState');
        TemplateManager.renderTable(tbody, this.data.sessoes, TemplateManager.sessaoTemplate, emptyState);
    }

    renderJogadores() {
        const tbody = document.querySelector('#playersTable tbody');
        const emptyState = document.getElementById('jogadoresEmptyState');
        TemplateManager.renderTable(tbody, this.data.jogadores, TemplateManager.jogadorTemplate, emptyState);
    }

    renderNPCs() {
        const tbody = document.querySelector('#npcsTable tbody');
        const emptyState = document.getElementById('npcsEmptyState');
        TemplateManager.renderTable(tbody, this.data.npcs, TemplateManager.npcTemplate, emptyState);
    }

    renderEncontros() {
        const tbody = document.querySelector('#encontrosTable tbody');
        const emptyState = document.getElementById('encontrosEmptyState');
        TemplateManager.renderTable(tbody, this.data.encontros, TemplateManager.encontroTemplate, emptyState);
    }

    renderMissoes() {
        const tbody = document.querySelector('#missoesTable tbody');
        const emptyState = document.getElementById('missoesEmptyState');
        TemplateManager.renderTable(tbody, this.data.missoes, TemplateManager.missaoTemplate, emptyState);
    }

    renderDashboard() {
        // Atualiza progresso
        const totalSessoes = this.data.sessoes.length;
        const sessoesConcluidas = this.data.sessoes.filter(s => s.status === 'concluida').length;
        const progresso = Utils.calculateProgress(totalSessoes, sessoesConcluidas);
        
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        if (progressFill && progressText) {
            progressFill.style.width = `${progresso}%`;
            progressText.textContent = `${progresso}% Completado`;
        }

        // Stats de missões
        const missionStats = document.getElementById('missionStats');
        if (missionStats) {
            missionStats.innerHTML = `
                <p>🟢 Concluídas: ${this.data.missoes.filter(m => m.status === 'concluida').length}</p>
                <p>🟠 Em Andamento: ${this.data.missoes.filter(m => m.status === 'ativa').length}</p>
                <p>🟡 Pendentes: ${this.data.missoes.filter(m => m.status === 'ativa').length}</p>
            `;
        }

        // Stats de jogadores
        const playerStats = document.getElementById('playerStats');
        if (playerStats) {
            playerStats.innerHTML = `
                <p>👥 Total: ${this.data.jogadores.length}</p>
                <p>⚔️ Nível Médio: ${this.calcularNivelMedio()}</p>
                <p>❤️ Jogadores Ativos: ${this.data.jogadores.length}</p>
            `;
        }
    }

    calcularNivelMedio() {
        if (this.data.jogadores.length === 0) return '1';
        const total = this.data.jogadores.reduce((sum, j) => sum + (parseInt(j.nivel) || 1), 0);
        return (total / this.data.jogadores.length).toFixed(1);
    }

    // Métodos de atualização
    updateSessao(id, campo, valor) {
        const sessao = this.data.sessoes.find(s => s.id == id);
        if (sessao) {
            sessao[campo] = valor;
            this.saveData();
            this.renderDashboard();
        }
    }

    updateJogador(id, campo, valor) {
        const jogador = this.data.jogadores.find(j => j.id == id);
        if (jogador) {
            jogador[campo] = valor;
            this.saveData();
            this.renderDashboard();
        }
    }

    updateNPC(id, campo, valor) {
        const npc = this.data.npcs.find(n => n.id == id);
        if (npc) {
            npc[campo] = valor;
            this.saveData();
        }
    }

    updateEncontro(id, campo, valor) {
        const encontro = this.data.encontros.find(e => e.id == id);
        if (encontro) {
            encontro[campo] = valor;
            this.saveData();
        }
    }

    updateMissao(id, campo, valor) {
        const missao = this.data.missoes.find(m => m.id == id);
        if (missao) {
            missao[campo] = valor;
            this.saveData();
            this.renderDashboard();
        }
    }

    // Métodos de deleção
    deleteSessao(id) {
        if (confirm('Tem certeza que deseja excluir esta sessão?')) {
            this.data.sessoes = this.data.sessoes.filter(s => s.id != id);
            this.renderSessoes();
            this.saveData();
        }
    }

    deleteJogador(id) {
        if (confirm('Tem certeza que deseja excluir este jogador?')) {
            this.data.jogadores = this.data.jogadores.filter(j => j.id != id);
            this.renderJogadores();
            this.saveData();
        }
    }

    deleteNPC(id) {
        if (confirm('Tem certeza que deseja excluir este NPC?')) {
            this.data.npcs = this.data.npcs.filter(n => n.id != id);
            this.renderNPCs();
            this.saveData();
        }
    }

    deleteEncontro(id) {
        if (confirm('Tem certeza que deseja excluir este encontro?')) {
            this.data.encontros = this.data.encontros.filter(e => e.id != id);
            this.renderEncontros();
            this.saveData();
        }
    }

    deleteMissao(id) {
        if (confirm('Tem certeza que deseja excluir esta missão?')) {
            this.data.missoes = this.data.missoes.filter(m => m.id != id);
            this.renderMissoes();
            this.saveData();
        }
    }

    // Export/Import
    exportData() {
        Utils.exportToJson(this.data);
    }

    importData() {
        document.getElementById('importFile').click();
    }

    handleFileImport(event) {
        const file = event.target.files[0];
        if (file) {
            Utils.importFromJson(file, (data, error) => {
                if (error) {
                    Utils.showNotification('Erro ao importar arquivo. Verifique se é um JSON válido.', 'error');
                } else {
                    this.data = data;
                    this.saveData();
                    this.renderAll();
                    Utils.showNotification('Dados importados com sucesso!', 'success');
                }
            });
        }
    }
}