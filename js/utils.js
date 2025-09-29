// Utilitários gerais
class Utils {
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    }

    static formatDate(dateString) {
        if (!dateString) return 'Não definida';
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    }

    static calculateProgress(total, completed) {
        return total > 0 ? Math.round((completed / total) * 100) : 0;
    }

    static exportToJson(data, filename = 'phandelver_backup.json') {
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    static exportToXlsx(data, filename = 'phandelver.xlsx', selectedKeys = null) {
        try {
            const wb = XLSX.utils.book_new();

            // Determine which keys to export: either provided selection or all top-level keys
            const keys = Array.isArray(selectedKeys) && selectedKeys.length > 0 ? selectedKeys : Object.keys(data);

            for (const key of keys) {
                if (!data.hasOwnProperty(key)) continue;
                const val = data[key];
                if (Array.isArray(val)) {
                    const ws = XLSX.utils.json_to_sheet(val);
                    XLSX.utils.book_append_sheet(wb, ws, key.substring(0, 31));
                } else if (typeof val === 'object') {
                    const ws = XLSX.utils.json_to_sheet([val]);
                    XLSX.utils.book_append_sheet(wb, ws, key.substring(0, 31));
                }
            }

            const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([wbout], { type: 'application/octet-stream' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            console.error('Erro ao exportar XLSX:', err);
            Utils.showNotification('Erro ao exportar XLSX', 'error');
        }
    }

    static importFromJson(file, callback) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                callback(data, null);
            } catch (error) {
                callback(null, error);
            }
        };
        reader.readAsText(file);
    }

    static showNotification(message, type = 'success', duration = 2000) {
        // Remove notificações existentes
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${type === 'success' ? '✅' : '⚠️'}</span>
            ${message}
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 8px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, duration);
    }
}

// Gerenciador de templates
class TemplateManager {
    static renderTable(tbody, data, templateFunction, emptyStateElement) {
        if (!tbody) return;
        
        if (data.length === 0) {
            tbody.style.display = 'none';
            if (emptyStateElement) emptyStateElement.style.display = 'block';
        } else {
            tbody.style.display = 'table-row-group';
            if (emptyStateElement) emptyStateElement.style.display = 'none';
            tbody.innerHTML = data.map(templateFunction).join('');
        }
    }

    static sessaoTemplate(sessao) {
        return `
            <tr>
                <td>
                    <input type="date" value="${sessao.data || ''}" data-action="updateSessao" data-id="${sessao.id}" data-field="data" placeholder="Escolha a data">
                </td>
                <td><input type="number" value="${sessao.sessao}" style="width: 60px;" data-action="updateSessao" data-id="${sessao.id}" data-field="sessao"></td>
                <td><input type="text" value="${sessao.titulo}" data-action="updateSessao" data-id="${sessao.id}" data-field="titulo"></td>
                <td><input type="text" value="${sessao.local}" data-action="updateSessao" data-id="${sessao.id}" data-field="local"></td>
                <td><input type="text" value="${sessao.xp}" style="width: 80px;" data-action="updateSessao" data-id="${sessao.id}" data-field="xp"></td>
                <td>
                    <select data-action="updateSessao" data-id="${sessao.id}" data-field="status">
                        <option value="planejada" ${sessao.status === 'planejada' ? 'selected' : ''}>🟡 Planejada</option>
                        <option value="andamento" ${sessao.status === 'andamento' ? 'selected' : ''}>🟠 Em Andamento</option>
                        <option value="concluida" ${sessao.status === 'concluida' ? 'selected' : ''}>🟢 Concluída</option>
                    </select>
                </td>
                <td>
                    <button data-action="deleteSessao" data-id="${sessao.id}" class="delete-btn">🗑️</button>
                </td>
            </tr>
        `;
    }

    static jogadorTemplate(jogador) {
        return `
            <tr>
                <td><input type="text" value="${jogador.personagem}" data-action="updateJogador" data-id="${jogador.id}" data-field="personagem"></td>
                <td><input type="text" value="${jogador.jogador}" data-action="updateJogador" data-id="${jogador.id}" data-field="jogador"></td>
                <td><input type="number" value="${jogador.nivel}" min="1" max="20" style="width: 60px;" data-action="updateJogador" data-id="${jogador.id}" data-field="nivel"></td>
                <td><input type="text" value="${jogador.classe}" data-action="updateJogador" data-id="${jogador.id}" data-field="classe"></td>
                <td><input type="text" value="${jogador.raca}" data-action="updateJogador" data-id="${jogador.id}" data-field="raca"></td>
                <td>
                    <input type="number" value="${jogador.pv || ''}" placeholder="PV" style="width: 60px;" data-action="updateJogador" data-id="${jogador.id}" data-field="pv">
                    /
                    <input type="number" value="${jogador.maxPv || ''}" placeholder="MaxPV" style="width: 60px;" data-action="updateJogador" data-id="${jogador.id}" data-field="maxPv">
                    <div style="display:inline-flex; gap:6px; margin-left:8px;">
                        <button class="tiny-btn" data-action="applyDamage" data-id="${jogador.id}" data-amount="1">-1</button>
                        <button class="tiny-btn" data-action="applyDamage" data-id="${jogador.id}" data-amount="5">-5</button>
                        <button class="tiny-btn" data-action="applyHeal" data-id="${jogador.id}" data-amount="1">+1</button>
                        <button class="tiny-btn" data-action="applyHeal" data-id="${jogador.id}" data-amount="5">+5</button>
                    </div>
                </td>
                <td>
                    <input type="text" value="${jogador.ca || ''}" placeholder="CA" style="width: 50px;" data-action="updateJogador" data-id="${jogador.id}" data-field="ca">
                    <div style="font-size:0.85em; margin-top:4px;">Cond: <input type="text" value="${jogador.condicoes || ''}" data-action="updateJogador" data-id="${jogador.id}" data-field="condicoes" placeholder="ex: incapacitado, envenenado" style="width:140px"></div>
                </td>
                <td>
                    <button data-action="deleteJogador" data-id="${jogador.id}" class="delete-btn">🗑️</button>
                </td>
            </tr>
        `;
    }

    static npcTemplate(npc) {
        return `
            <tr>
                <td><input type="text" value="${npc.nome}" data-action="updateNPC" data-id="${npc.id}" data-field="nome"></td>
                <td><input type="text" value="${npc.localizacao}" data-action="updateNPC" data-id="${npc.id}" data-field="localizacao"></td>
                <td>
                    <select data-action="updateNPC" data-id="${npc.id}" data-field="importancia">
                        <option value="Principal" ${npc.importancia === 'Principal' ? 'selected' : ''}>Principal</option>
                        <option value="Secundário" ${npc.importancia === 'Secundário' ? 'selected' : ''}>Secundário</option>
                        <option value="Terciário" ${npc.importancia === 'Terciário' ? 'selected' : ''}>Terciário</option>
                    </select>
                </td>
                <td><input type="text" value="${npc.missao}" data-action="updateNPC" data-id="${npc.id}" data-field="missao"></td>
                <td>
                    <select data-action="updateNPC" data-id="${npc.id}" data-field="alinhamento">
                        <option value="Legal Bom" ${npc.alinhamento === 'Legal Bom' ? 'selected' : ''}>Legal Bom</option>
                        <option value="Neutro Bom" ${npc.alinhamento === 'Neutro Bom' ? 'selected' : ''}>Neutro Bom</option>
                        <option value="Caótico Bom" ${npc.alinhamento === 'Caótico Bom' ? 'selected' : ''}>Caótico Bom</option>
                        <option value="Legal Neutro" ${npc.alinhamento === 'Legal Neutro' ? 'selected' : ''}>Legal Neutro</option>
                        <option value="Neutro" ${npc.alinhamento === 'Neutro' ? 'selected' : ''}>Neutro</option>
                        <option value="Caótico Neutro" ${npc.alinhamento === 'Caótico Neutro' ? 'selected' : ''}>Caótico Neutro</option>
                        <option value="Legal Mau" ${npc.alinhamento === 'Legal Mau' ? 'selected' : ''}>Legal Mau</option>
                        <option value="Neutro Mau" ${npc.alinhamento === 'Neutro Mau' ? 'selected' : ''}>Neutro Mau</option>
                        <option value="Caótico Mau" ${npc.alinhamento === 'Caótico Mau' ? 'selected' : ''}>Caótico Mau</option>
                    </select>
                </td>
                <td>
                    <select data-action="updateNPC" data-id="${npc.id}" data-field="status">
                        <option value="ativo" ${npc.status === 'ativo' ? 'selected' : ''}>Ativo</option>
                        <option value="inativo" ${npc.status === 'inativo' ? 'selected' : ''}>Inativo</option>
                        <option value="morto" ${npc.status === 'morto' ? 'selected' : ''}>Morto</option>
                    </select>
                </td>
                <td>
                    <button data-action="deleteNPC" data-id="${npc.id}" class="delete-btn">🗑️</button>
                </td>
            </tr>
        `;
    }

    static encontroTemplate(encontro) {
        return `
            <tr>
                <td><input type="text" value="${encontro.nome}" data-action="updateEncontro" data-id="${encontro.id}" data-field="nome"></td>
                <td><input type="text" value="${encontro.local}" data-action="updateEncontro" data-id="${encontro.id}" data-field="local"></td>
                <td><input type="text" value="${encontro.inimigos}" data-action="updateEncontro" data-id="${encontro.id}" data-field="inimigos"></td>
                <td>
                    <select data-action="updateEncontro" data-id="${encontro.id}" data-field="dificuldade">
                        <option value="Fácil" ${encontro.dificuldade === 'Fácil' ? 'selected' : ''}>Fácil</option>
                        <option value="Médio" ${encontro.dificuldade === 'Médio' ? 'selected' : ''}>Médio</option>
                        <option value="Difícil" ${encontro.dificuldade === 'Difícil' ? 'selected' : ''}>Difícil</option>
                        <option value="Mortal" ${encontro.dificuldade === 'Mortal' ? 'selected' : ''}>Mortal</option>
                    </select>
                </td>
                <td><input type="text" value="${encontro.xp}" style="width: 80px;" data-action="updateEncontro" data-id="${encontro.id}" data-field="xp"></td>
                <td>
                    <select data-action="updateEncontro" data-id="${encontro.id}" data-field="status">
                        <option value="planejado" ${encontro.status === 'planejado' ? 'selected' : ''}>Planejado</option>
                        <option value="ocorreu" ${encontro.status === 'ocorreu' ? 'selected' : ''}>Ocorreu</option>
                        <option value="cancelado" ${encontro.status === 'cancelado' ? 'selected' : ''}>Cancelado</option>
                    </select>
                </td>
                <td>
                    <button data-action="deleteEncontro" data-id="${encontro.id}" class="delete-btn">🗑️</button>
                </td>
            </tr>
        `;
    }

    static missaoTemplate(missao) {
        return `
            <tr>
                <td><input type="text" value="${missao.nome}" data-action="updateMissao" data-id="${missao.id}" data-field="nome"></td>
                <td><input type="text" value="${missao.cliente}" data-action="updateMissao" data-id="${missao.id}" data-field="cliente"></td>
                <td><input type="text" value="${missao.objetivo}" data-action="updateMissao" data-id="${missao.id}" data-field="objetivo"></td>
                <td><input type="text" value="${missao.recompensa}" data-action="updateMissao" data-id="${missao.id}" data-field="recompensa"></td>
                <td>
                    <select data-action="updateMissao" data-id="${missao.id}" data-field="urgencia">
                        <option value="baixa" ${missao.urgencia === 'baixa' ? 'selected' : ''}>Baixa</option>
                        <option value="media" ${missao.urgencia === 'media' ? 'selected' : ''}>Média</option>
                        <option value="alta" ${missao.urgencia === 'alta' ? 'selected' : ''}>Alta</option>
                    </select>
                </td>
                <td>
                    <select data-action="updateMissao" data-id="${missao.id}" data-field="status">
                        <option value="ativa" ${missao.status === 'ativa' ? 'selected' : ''}>Ativa</option>
                        <option value="concluida" ${missao.status === 'concluida' ? 'selected' : ''}>Concluída</option>
                        <option value="fracassada" ${missao.status === 'fracassada' ? 'selected' : ''}>Fracassada</option>
                    </select>
                </td>
                <td>
                    <button data-action="deleteMissao" data-id="${missao.id}" class="delete-btn">🗑️</button>
                </td>
            </tr>
        `;
    }
}