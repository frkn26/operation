// Operasyon Takip Sistemi
class OperationTracker {
    constructor() {
        this.operations = this.loadData('operations') || [];
        this.sharedOperations = this.loadData('sharedOperations') || [];
        this.customCategories = this.loadData('customCategories') || [];
        this.theme = localStorage.getItem('theme') || 'light';
        this.currentOperationId = null;
        this.currentSharedOperationId = null;
        this.isSharedOperation = false;
        this.currentWaitingFilter = 'all';
        this.currentStatusFilter = '';
        this.currentSharedCategoryFilter = '';
        this.currentSharedWorkshopFilter = '';
        
        // Authentication
        this.password = '2626'; // Default password
        this.isAuthenticated = sessionStorage.getItem('isAuthenticated') === 'true';
        
        this.shortcuts = {
            'REMOVE': ['ORMV'],
            'INSTALL': ['OINS', 'OINE', 'OINR'],
            'TEST': ['OTN', 'OTA'],
            'SON': ['OZIS']
        };
        
        this.init();
    }

    init() {
        this.applyTheme();
        this.updateLoginButton();
        this.renderCategoryButtons();
        this.setupEventListeners();
        this.renderOperations();
        this.renderSharedOperations();
        this.renderWaitingOperations();
        this.updateStats();
    }

    saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    loadData(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    applyTheme() {
        document.body.setAttribute('data-theme', this.theme);
        const icon = document.querySelector('.theme-icon');
        icon.textContent = this.theme === 'light' ? '🌙' : '☀️';
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.applyTheme();
    }

    // Authentication methods
    updateLoginButton() {
        const btnText = document.getElementById('loginBtnText');
        const btn = document.getElementById('loginBtn');
        
        if (this.isAuthenticated) {
            btnText.textContent = '✅ Giriş Yapıldı';
            btn.style.background = '#10b981';
        } else {
            btnText.textContent = '🔒 Giriş Yap';
            btn.style.background = '';
        }
    }

    handleLoginButton() {
        if (this.isAuthenticated) {
            if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
                this.logout();
            }
        } else {
            this.openLoginModal();
        }
    }

    openLoginModal() {
        document.getElementById('loginModal').classList.add('active');
        document.getElementById('passwordInput').value = '';
        document.getElementById('loginError').style.display = 'none';
        setTimeout(() => document.getElementById('passwordInput').focus(), 100);
    }

    closeLoginModal() {
        document.getElementById('loginModal').classList.remove('active');
        document.getElementById('passwordInput').value = '';
        document.getElementById('loginError').style.display = 'none';
    }

    login() {
        const password = document.getElementById('passwordInput').value;
        
        if (password === this.password) {
            this.isAuthenticated = true;
            sessionStorage.setItem('isAuthenticated', 'true');
            this.updateLoginButton();
            this.closeLoginModal();
            alert('✅ Giriş başarılı!');
        } else {
            document.getElementById('loginError').style.display = 'block';
            document.getElementById('passwordInput').value = '';
            document.getElementById('passwordInput').focus();
        }
    }

    logout() {
        this.isAuthenticated = false;
        sessionStorage.removeItem('isAuthenticated');
        this.updateLoginButton();
        alert('🚪 Çıkış yapıldı');
    }

    checkAuthentication(action = 'Bu işlem') {
        if (!this.isAuthenticated) {
            alert(`⚠️ ${action} için giriş yapmanız gerekiyor!`);
            this.openLoginModal();
            return false;
        }
        return true;
    }

    setupEventListeners() {
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Login functionality
        document.getElementById('loginBtn').addEventListener('click', () => this.handleLoginButton());
        document.getElementById('closeLoginModal').addEventListener('click', () => this.closeLoginModal());
        document.getElementById('cancelLogin').addEventListener('click', () => this.closeLoginModal());
        document.getElementById('confirmLogin').addEventListener('click', () => this.login());
        document.getElementById('passwordInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.currentTarget.dataset.tab);
            });
        });

        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectMainCategory(e.currentTarget.dataset.category);
            });
        });

        // Category management
        document.getElementById('manageCategoriesBtn').addEventListener('click', () => this.openCategoryManagement());
        document.getElementById('closeCategoryManagement').addEventListener('click', () => this.closeCategoryManagement());
        document.getElementById('closeCategoryManagementBtn').addEventListener('click', () => this.closeCategoryManagement());
        document.getElementById('addCategoryBtn').addEventListener('click', () => this.addCategory());
        document.getElementById('newCategoryInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addCategory();
        });

        document.querySelectorAll('.sub-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectSubCategory(e.currentTarget.dataset.subcategory);
            });
        });

        document.getElementById('sharedOperationBtn').addEventListener('click', () => this.toggleSharedOperation());
        document.getElementById('saveOperationBtn').addEventListener('click', () => this.saveOperation());

        document.querySelectorAll('.status-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.status-filter-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentStatusFilter = e.currentTarget.dataset.status;
                this.renderOperations();
            });
        });

        document.querySelectorAll('.category-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.category-filter-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentSharedCategoryFilter = e.currentTarget.dataset.category;
                this.renderSharedOperations();
            });
        });

        document.querySelectorAll('.workshop-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.workshop-filter-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentSharedWorkshopFilter = e.currentTarget.dataset.workshop;
                this.renderSharedOperations();
            });
        });

        document.querySelectorAll('.waiting-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.waiting-filter-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentWaitingFilter = e.currentTarget.dataset.filter;
                this.renderWaitingOperations();
            });
        });

        document.getElementById('closeStatusModal').addEventListener('click', () => this.closeStatusModal());
        document.getElementById('cancelStatusUpdate').addEventListener('click', () => this.closeStatusModal());
        document.getElementById('confirmStatusUpdate').addEventListener('click', () => this.updateStatus());
        document.getElementById('deleteOperation').addEventListener('click', () => this.deleteOperation());

        document.getElementById('closeSharedStatusModal').addEventListener('click', () => this.closeSharedStatusModal());
        document.getElementById('cancelSharedStatus').addEventListener('click', () => this.closeSharedStatusModal());
        document.getElementById('deleteSharedOperation').addEventListener('click', () => this.deleteSharedOperation());

        document.getElementById('exportExcel').addEventListener('click', () => this.exportToExcel());
        document.getElementById('importExcelBtn').addEventListener('click', () => {
            document.getElementById('importExcel').click();
        });
        document.getElementById('importExcel').addEventListener('change', (e) => this.handleExcelImport(e));

        document.getElementById('statusModal').addEventListener('click', (e) => {
            if (e.target.id === 'statusModal') this.closeStatusModal();
        });

        document.getElementById('sharedStatusModal').addEventListener('click', (e) => {
            if (e.target.id === 'sharedStatusModal') this.closeSharedStatusModal();
        });

        document.getElementById('categoryManagementModal').addEventListener('click', (e) => {
            if (e.target.id === 'categoryManagementModal') this.closeCategoryManagement();
        });

        document.getElementById('loginModal').addEventListener('click', (e) => {
            if (e.target.id === 'loginModal') this.closeLoginModal();
        });
    }

    // Render category buttons
    renderCategoryButtons() {
        const container = document.getElementById('mainCategoryButtons');
        const defaultCategories = ['4RO15', '4RO16', '4RO21', '4RO33', '4RO5'];
        const allCategories = [...defaultCategories, ...this.customCategories];
        
        container.innerHTML = allCategories.map(cat => `
            <button class="category-btn" data-category="${cat}">${cat}</button>
        `).join('');
        
        container.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectMainCategory(e.currentTarget.dataset.category);
            });
        });
    }

    // Open category management
    openCategoryManagement() {
        if (!this.isAuthenticated) {
            alert('⚠️ Bu işlem için giriş yapmanız gerekiyor!');
            this.openLoginModal();
            return;
        }
        this.renderCategoriesList();
        document.getElementById('categoryManagementModal').classList.add('active');
        document.getElementById('newCategoryInput').value = '';
        setTimeout(() => document.getElementById('newCategoryInput').focus(), 100);
    }

    // Close category management
    closeCategoryManagement() {
        document.getElementById('categoryManagementModal').classList.remove('active');
    }

    // Render categories list
    renderCategoriesList() {
        const container = document.getElementById('categoriesList');
        const defaultCategories = ['4RO15', '4RO16', '4RO21', '4RO33', '4RO5'];
        
        const allItems = [
            ...defaultCategories.map(cat => ({ name: cat, isDefault: true })),
            ...this.customCategories.map(cat => ({ name: cat, isDefault: false }))
        ];
        
        container.innerHTML = allItems.map(item => `
            <div class="category-list-item ${item.isDefault ? 'default' : ''}">
                <div>
                    <span class="category-list-name">${item.name}</span>
                    ${item.isDefault ? '<span class="category-list-badge">Varsayılan</span>' : ''}
                </div>
                ${!item.isDefault ? `
                    <div class="category-list-actions">
                        <button class="btn btn-delete" onclick="app.deleteCategory('${item.name}')" style="padding: 6px 12px; font-size: 0.85rem;">
                            Sil
                        </button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    // Add category
    addCategory() {
        const input = document.getElementById('newCategoryInput');
        const category = input.value.trim().toUpperCase();
        
        if (!category) {
            alert('⚠️ Kategori adı giriniz!');
            return;
        }
        
        const defaultCategories = ['4RO15', '4RO16', '4RO21', '4RO33', '4RO5'];
        if (defaultCategories.includes(category)) {
            alert('⚠️ Bu kategori zaten var!');
            return;
        }
        
        if (this.customCategories.includes(category)) {
            alert('⚠️ Bu kategori zaten eklenmiş!');
            return;
        }
        
        this.customCategories.push(category);
        this.saveData('customCategories', this.customCategories);
        this.renderCategoryButtons();
        this.renderCategoriesList();
        input.value = '';
        input.focus();
        alert(`✅ Kategori eklendi: ${category}`);
    }

    // Delete category
    deleteCategory(category) {
        if (!confirm(`"${category}" kategorisini silmek istediğinizden emin misiniz?\n\nBu kategorideki tüm operasyonlar silinecek!`)) {
            return;
        }
        
        const index = this.customCategories.indexOf(category);
        if (index > -1) {
            this.customCategories.splice(index, 1);
            this.saveData('customCategories', this.customCategories);
        }
        
        this.operations = this.operations.filter(op => op.category !== category);
        this.saveData('operations', this.operations);
        
        this.sharedOperations = this.sharedOperations.filter(op => op.category !== category);
        this.saveData('sharedOperations', this.sharedOperations);
        
        this.renderCategoryButtons();
        this.renderCategoriesList();
        this.renderOperations();
        this.renderSharedOperations();
        this.updateStats();
        
        alert(`🗑 Kategori ve içeriğindeki operasyonlar silindi: ${category}`);
    }

    selectMainCategory(category) {
        document.getElementById('mainCategory').value = category;
        document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        const selectedInfo = document.getElementById('selectedCategory');
        selectedInfo.textContent = `✓ Seçilen: ${category}`;
        selectedInfo.classList.add('show');
        
        document.getElementById('subCategorySection').style.display = 'block';
        
        document.getElementById('subCategory').value = '';
        document.querySelectorAll('.sub-category-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById('selectedSubCategory').classList.remove('show');
        document.getElementById('shortcutSection').style.display = 'none';
        document.getElementById('operationCodeSection').style.display = 'none';
        document.getElementById('sharedOperationBtnSection').style.display = 'none';
        document.getElementById('saveSection').style.display = 'none';
    }

    selectSubCategory(subCategory) {
        document.getElementById('subCategory').value = subCategory;
        document.querySelectorAll('.sub-category-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-subcategory="${subCategory}"]`).classList.add('active');
        
        const selectedInfo = document.getElementById('selectedSubCategory');
        selectedInfo.textContent = `✓ Seçilen: ${subCategory}`;
        selectedInfo.classList.add('show');
        
        this.showShortcuts(subCategory);
        
        document.getElementById('operationCodeSection').style.display = 'block';
        document.getElementById('sharedOperationBtnSection').style.display = 'block';
        document.getElementById('saveSection').style.display = 'block';
        
        document.getElementById('operationCode').focus();
    }

    showShortcuts(subCategory) {
        const shortcuts = this.shortcuts[subCategory] || [];
        const container = document.getElementById('shortcutButtons');
        
        if (shortcuts.length > 0) {
            document.getElementById('shortcutSection').style.display = 'block';
            container.innerHTML = shortcuts.map(shortcut => `
                <button class="shortcut-btn" onclick="app.useShortcut('${shortcut}')">${shortcut}</button>
            `).join('');
        } else {
            document.getElementById('shortcutSection').style.display = 'none';
        }
    }

    useShortcut(shortcut) {
        const input = document.getElementById('operationCode');
        input.value = shortcut;
        input.focus();
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0);
    }

    switchTab(tab) {
        // Check authentication for Excel tab
        if (tab === 'excel' && !this.isAuthenticated) {
            alert('⚠️ Excel bölümüne erişmek için giriş yapmanız gerekiyor!');
            this.openLoginModal();
            return;
        }

        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(tab).classList.add('active');

        if (tab === 'operations') this.renderOperations();
        else if (tab === 'shared') this.renderSharedOperations();
        else if (tab === 'waiting') this.renderWaitingOperations();
        else if (tab === 'stats') this.updateStats();
    }

    toggleSharedOperation() {
        this.isSharedOperation = !this.isSharedOperation;
        const section = document.getElementById('sharedOperationSection');
        const btn = document.getElementById('sharedOperationBtn');
        
        if (this.isSharedOperation) {
            section.style.display = 'block';
            btn.style.background = '#7c3aed';
            btn.textContent = '🔗 Ortak Operasyon Modu Aktif';
        } else {
            section.style.display = 'none';
            btn.style.background = '';
            btn.textContent = '🔗 Ortak Operasyon Olarak Kaydet';
            document.querySelectorAll('.workshop-checkbox input').forEach(cb => cb.checked = false);
        }
    }

    saveOperation() {
        const category = document.getElementById('mainCategory').value;
        const subCategory = document.getElementById('subCategory').value;
        const code = document.getElementById('operationCode').value.trim().toUpperCase();

        if (!category) {
            alert('⚠️ Ana başlık seçiniz!');
            return;
        }

        if (!subCategory) {
            alert('⚠️ İşlem türü seçiniz!');
            return;
        }

        if (!code) {
            alert('⚠️ Operasyon kodu giriniz!');
            return;
        }

        if (this.isSharedOperation) {
            const workshops = Array.from(document.querySelectorAll('.workshop-checkbox input:checked')).map(cb => cb.value);

            if (workshops.length === 0) {
                alert('⚠️ En az bir atölye seçiniz!');
                return;
            }

            const sharedOp = {
                id: Date.now(),
                category,
                subCategory,
                code,
                workshops,
                workshopStatuses: workshops.reduce((acc, ws) => {
                    acc[ws] = { status: 'pending', sentAt: null, receivedAt: null };
                    return acc;
                }, {}),
                createdAt: new Date().toISOString()
            };

            this.sharedOperations.push(sharedOp);
            this.saveData('sharedOperations', this.sharedOperations);

            alert(`✅ Ortak operasyon kaydedildi: ${code}`);
            this.toggleSharedOperation();
        } else {
            const operation = {
                id: Date.now(),
                category,
                subCategory,
                code,
                status: 'open',
                waitingReason: null,
                createdAt: new Date().toISOString()
            };

            this.operations.push(operation);
            this.saveData('operations', this.operations);

            alert(`✅ Operasyon kaydedildi: ${code}`);
        }

        document.getElementById('operationCode').value = '';
        document.getElementById('operationCode').focus();

        this.renderOperations();
        this.renderSharedOperations();
        this.renderWaitingOperations();
        this.updateStats();
    }

    renderOperations() {
        const container = document.getElementById('operationsList');
        let filtered = this.operations;

        if (this.currentStatusFilter) {
            filtered = filtered.filter(op => op.status === this.currentStatusFilter);
        }

        // Ortak operasyonları da ekle
        let allOps = [...filtered];
        
        // Ortak operasyonları filtrele ve ekle
        let filteredShared = this.sharedOperations;
        if (this.currentStatusFilter) {
            filteredShared = filteredShared.filter(op => {
                const allPending = Object.values(op.workshopStatuses).every(ws => ws.status === 'pending');
                const allReceived = Object.values(op.workshopStatuses).every(ws => ws.status === 'received');
                
                if (this.currentStatusFilter === 'open') return allPending;
                if (this.currentStatusFilter === 'waiting') return !allPending && !allReceived;
                if (this.currentStatusFilter === 'closed') return allReceived;
                return false;
            });
        }
        
        // Ortak operasyonları normal formata çevir
        const sharedAsNormal = filteredShared.map(op => ({
            ...op,
            isShared: true,
            status: this.getSharedOverallStatus(op)
        }));
        
        allOps = [...allOps, ...sharedAsNormal];

        if (allOps.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="icon">📋</div>
                    <h3>Operasyon bulunamadı</h3>
                </div>
            `;
            return;
        }

        const grouped = {};
        allOps.forEach(op => {
            if (!grouped[op.category]) grouped[op.category] = {};
            if (!grouped[op.category][op.subCategory]) grouped[op.category][op.subCategory] = [];
            grouped[op.category][op.subCategory].push(op);
        });

        container.innerHTML = Object.keys(grouped).sort().map(category => {
            const subCategories = grouped[category];
            const totalOps = Object.values(subCategories).flat().length;
            const openOps = Object.values(subCategories).flat().filter(op => op.status === 'open').length;
            const waitingOps = Object.values(subCategories).flat().filter(op => op.status === 'waiting').length;
            const closedOps = Object.values(subCategories).flat().filter(op => op.status === 'closed').length;
            
            return `
                <div class="main-category-card">
                    <div class="main-category-header" onclick="app.toggleCategory('${category}')">
                        <div class="category-title"><span>📁</span> ${category}</div>
                        <div class="category-stats">
                            <span>Toplam: ${totalOps}</span>
                            <span>✅ ${openOps}</span>
                            <span>⏳ ${waitingOps}</span>
                            <span>🔒 ${closedOps}</span>
                        </div>
                    </div>
                    <div class="sub-categories-container" id="category-${category}">
                        ${Object.keys(subCategories).sort().map(subCat => `
                            <div class="sub-category-section">
                                <div class="sub-category-title">${subCat}</div>
                                <div class="operations-list">
                                    ${subCategories[subCat].sort((a, b) => b.id - a.id).map(op => `
                                        <div class="operation-item">
                                            <div>
                                                <div class="operation-code">${op.isShared ? '🔗 ' : ''}${op.code}</div>
                                                <div class="operation-meta">
                                                    ${op.isShared ? `<strong>Atölyeler:</strong> ${op.workshops.join(', ')}<br>` : ''}
                                                    ${op.waitingReason && !op.isShared ? `<strong>Bekleme:</strong> ${op.waitingReason}` : ''}
                                                </div>
                                            </div>
                                            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                                                <span class="status-badge status-${op.status}">${this.getStatusText(op.status)}${op.isShared ? ' (Ortak)' : ''}</span>
                                                <button class="btn-edit" onclick="app.${op.isShared ? 'openSharedStatusModal' : 'openStatusModal'}(${op.id})">Düzenle</button>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    getSharedOverallStatus(operation) {
        const statuses = Object.values(operation.workshopStatuses).map(ws => ws.status);
        
        if (statuses.every(s => s === 'received')) {
            return 'closed';
        }
        if (statuses.some(s => s === 'sent')) {
            return 'waiting';
        }
        return 'open';
    }

    toggleCategory(category) {
        const container = document.getElementById(`category-${category}`);
        container.classList.toggle('show');
    }

    renderSharedOperations() {
        const container = document.getElementById('sharedOperationsList');
        let filtered = this.sharedOperations;

        if (this.currentSharedCategoryFilter) {
            filtered = filtered.filter(op => op.category === this.currentSharedCategoryFilter);
        }

        if (this.currentSharedWorkshopFilter) {
            filtered = filtered.filter(op => op.workshops.includes(this.currentSharedWorkshopFilter));
        }

        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="icon">🔗</div><h3>Ortak operasyon yok</h3></div>';
            return;
        }

        filtered.sort((a, b) => b.id - a.id);

        container.innerHTML = filtered.map(op => {
            const workshopInfo = op.workshops.map(ws => {
                const wsStatus = op.workshopStatuses[ws];
                let statusText = 'Bekliyor';
                if (wsStatus.status === 'sent') statusText = `Gönderildi (${this.formatDateTime(wsStatus.sentAt)})`;
                else if (wsStatus.status === 'received') statusText = `Alındı (${this.formatDateTime(wsStatus.receivedAt)})`;
                return `${ws}: ${statusText}`;
            }).join('<br>');

            return `
                <div class="operation-item">
                    <div>
                        <div class="operation-code">🔗 ${op.code}</div>
                        <div class="operation-meta">${op.category} - ${op.subCategory}<br>${workshopInfo}</div>
                    </div>
                    <button class="btn-edit" onclick="app.openSharedStatusModal(${op.id})">Düzenle</button>
                </div>
            `;
        }).join('');
    }

    formatDateTime(dateStr) {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleString('tr-TR', { 
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' 
        });
    }

    renderWaitingOperations() {
        const container = document.getElementById('waitingOperationsList');
        let waitingOps = this.operations.filter(op => op.status === 'waiting');

        if (this.currentWaitingFilter !== 'all') {
            waitingOps = waitingOps.filter(op => op.waitingReason === this.currentWaitingFilter);
        }

        if (waitingOps.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="icon">⏳</div><h3>Bekleyen operasyon yok</h3></div>';
            return;
        }

        waitingOps.sort((a, b) => b.id - a.id);

        container.innerHTML = waitingOps.map(op => `
            <div class="operation-item">
                <div>
                    <div class="operation-code">${op.code}</div>
                    <div class="operation-meta">${op.category} - ${op.subCategory}<br><strong>Neden:</strong> ${op.waitingReason || 'Belirtilmemiş'}</div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="status-badge status-waiting">Bekliyor</span>
                    <button class="btn-edit" onclick="app.openStatusModal(${op.id})">Düzenle</button>
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        return { open: 'Açık', waiting: 'Bekliyor', closed: 'Kapalı', pending: 'Bekliyor', sent: 'Gönderildi', received: 'Alındı' }[status] || status;
    }

    updateStats() {
        const total = this.operations.length;
        const open = this.operations.filter(op => op.status === 'open').length;
        const waiting = this.operations.filter(op => op.status === 'waiting').length;
        const closed = this.operations.filter(op => op.status === 'closed').length;

        document.getElementById('totalOperations').textContent = total;
        document.getElementById('openOperations').textContent = open;
        document.getElementById('waitingOperations').textContent = waiting;
        document.getElementById('closedOperations').textContent = closed;

        this.renderCategoryStats();
    }

    renderCategoryStats() {
        const container = document.getElementById('categoryStats');
        const categories = ['4RO15', '4RO16', '4RO21', '4RO33', '4RO5'];
        
        const stats = categories.map(cat => {
            const catOps = this.operations.filter(op => op.category === cat);
            return {
                cat,
                total: catOps.length,
                open: catOps.filter(op => op.status === 'open').length,
                waiting: catOps.filter(op => op.status === 'waiting').length,
                closed: catOps.filter(op => op.status === 'closed').length
            };
        }).filter(s => s.total > 0);

        if (stats.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 20px;">Henüz operasyon yok</p>';
            return;
        }

        container.innerHTML = stats.map(s => `
            <div class="category-stat-item">
                <div class="category-stat-name">${s.cat}</div>
                <div class="category-stat-counts">
                    <div class="category-stat-count">
                        <div class="category-stat-count-label">Toplam</div>
                        <div class="category-stat-count-value">${s.total}</div>
                    </div>
                    <div class="category-stat-count">
                        <div class="category-stat-count-label">Açık</div>
                        <div class="category-stat-count-value" style="color: var(--success);">${s.open}</div>
                    </div>
                    <div class="category-stat-count">
                        <div class="category-stat-count-label">Bekliyor</div>
                        <div class="category-stat-count-value" style="color: var(--warning);">${s.waiting}</div>
                    </div>
                    <div class="category-stat-count">
                        <div class="category-stat-count-label">Kapalı</div>
                        <div class="category-stat-count-value" style="color: var(--danger);">${s.closed}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    openStatusModal(operationId) {
        this.currentOperationId = operationId;
        const operation = this.operations.find(op => op.id === operationId);

        if (operation) {
            document.getElementById('modalOperationInfo').innerHTML = `
                <strong>Operasyon:</strong> ${operation.code}<br>
                <strong>Kategori:</strong> ${operation.category} - ${operation.subCategory}
            `;
            
            document.getElementById('newStatus').value = operation.status;
            document.querySelectorAll('.modal-status-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.status === operation.status) btn.classList.add('active');
                btn.onclick = () => {
                    document.querySelectorAll('.modal-status-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    document.getElementById('newStatus').value = btn.dataset.status;
                    document.getElementById('modalWaitingReasonGroup').style.display = btn.dataset.status === 'waiting' ? 'block' : 'none';
                };
            });
            
            if (operation.status === 'waiting') {
                document.getElementById('modalWaitingReasonGroup').style.display = 'block';
                document.getElementById('modalWaitingReason').value = operation.waitingReason || '';
                
                document.querySelectorAll('.modal-reason-btn').forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.dataset.reason === operation.waitingReason) btn.classList.add('active');
                    btn.onclick = () => {
                        document.querySelectorAll('.modal-reason-btn').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        document.getElementById('modalWaitingReason').value = btn.dataset.reason;
                    };
                });
            } else {
                document.getElementById('modalWaitingReasonGroup').style.display = 'none';
            }
            
            document.getElementById('statusModal').classList.add('active');
        }
    }

    closeStatusModal() {
        document.getElementById('statusModal').classList.remove('active');
        this.currentOperationId = null;
    }

    updateStatus() {
        const operation = this.operations.find(op => op.id === this.currentOperationId);

        if (operation) {
            const newStatus = document.getElementById('newStatus').value;
            const waitingReason = newStatus === 'waiting' ? document.getElementById('modalWaitingReason').value : null;
            
            if (newStatus === 'waiting' && !waitingReason) {
                alert('⚠️ Bekleme nedeni seçiniz!');
                return;
            }
            
            operation.status = newStatus;
            operation.waitingReason = waitingReason;

            this.saveData('operations', this.operations);
            this.renderOperations();
            this.renderWaitingOperations();
            this.updateStats();

            alert(`✅ Durum güncellendi`);
            this.closeStatusModal();
        }
    }

    deleteOperation() {
        if (!this.checkAuthentication('Silme işlemi')) return;
        
        if (confirm('Bu operasyonu silmek istediğinizden emin misiniz?')) {
            this.operations = this.operations.filter(op => op.id !== this.currentOperationId);
            this.saveData('operations', this.operations);
            this.renderOperations();
            this.renderWaitingOperations();
            this.updateStats();
            alert('🗑 Operasyon silindi');
            this.closeStatusModal();
        }
    }

    openSharedStatusModal(operationId) {
        this.currentSharedOperationId = operationId;
        const operation = this.sharedOperations.find(op => op.id === operationId);

        if (operation) {
            document.getElementById('modalSharedOperationInfo').innerHTML = `
                <strong>Operasyon:</strong> 🔗 ${operation.code}<br>
                <strong>Kategori:</strong> ${operation.category} - ${operation.subCategory}
            `;

            const workshopStatusHtml = operation.workshops.map(workshop => {
                const wsStatus = operation.workshopStatuses[workshop];
                const currentStatus = wsStatus.status;
                
                return `
                    <div class="workshop-status-item">
                        <div class="workshop-status-header">
                            <strong>${workshop}</strong>
                            <span class="status-badge status-${this.mapWorkshopStatusToDisplay(currentStatus)}">
                                ${this.getStatusText(currentStatus)}
                            </span>
                        </div>
                        ${wsStatus.sentAt ? `<div style="font-size: 0.85rem; color: var(--text-secondary); margin: 5px 0;">Gönderildi: ${this.formatDateTime(wsStatus.sentAt)}</div>` : ''}
                        ${wsStatus.receivedAt ? `<div style="font-size: 0.85rem; color: var(--text-secondary); margin: 5px 0;">Alındı: ${this.formatDateTime(wsStatus.receivedAt)}</div>` : ''}
                        <div class="workshop-status-actions">
                            <button class="btn ${currentStatus === 'pending' ? 'btn-primary' : 'btn-secondary'}" 
                                    onclick="app.updateWorkshopStatus(${operationId}, '${workshop}', 'pending')">
                                Açık
                            </button>
                            <button class="btn ${currentStatus === 'sent' ? 'btn-primary' : 'btn-secondary'}" 
                                    onclick="app.updateWorkshopStatus(${operationId}, '${workshop}', 'sent')">
                                Bekliyor (Gönderildi)
                            </button>
                            <button class="btn ${currentStatus === 'received' ? 'btn-primary' : 'btn-delete'}" 
                                    onclick="app.updateWorkshopStatus(${operationId}, '${workshop}', 'received')">
                                Kapalı (Alındı)
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            document.getElementById('workshopStatusList').innerHTML = workshopStatusHtml;
            document.getElementById('sharedStatusModal').classList.add('active');
        }
    }

    // Map workshop status to display status
    mapWorkshopStatusToDisplay(status) {
        const mapping = {
            'pending': 'open',
            'sent': 'waiting',
            'received': 'closed'
        };
        return mapping[status] || status;
    }

    closeSharedStatusModal() {
        document.getElementById('sharedStatusModal').classList.remove('active');
        this.currentSharedOperationId = null;
    }

    updateWorkshopStatus(operationId, workshop, newStatus) {
        const operation = this.sharedOperations.find(op => op.id === operationId);

        if (operation && operation.workshopStatuses[workshop]) {
            operation.workshopStatuses[workshop].status = newStatus;
            if (newStatus === 'sent') {
                operation.workshopStatuses[workshop].sentAt = new Date().toISOString();
            } else if (newStatus === 'received') {
                operation.workshopStatuses[workshop].receivedAt = new Date().toISOString();
            }

            this.saveData('sharedOperations', this.sharedOperations);
            this.openSharedStatusModal(operationId);
            this.renderSharedOperations();

            alert(`✅ ${workshop} durumu güncellendi`);
        }
    }

    deleteSharedOperation() {
        if (!this.checkAuthentication('Silme işlemi')) return;
        
        if (confirm('Bu ortak operasyonu silmek istediğinizden emin misiniz?')) {
            this.sharedOperations = this.sharedOperations.filter(op => op.id !== this.currentSharedOperationId);
            this.saveData('sharedOperations', this.sharedOperations);
            this.renderSharedOperations();
            this.renderOperations();
            alert('🗑 Ortak operasyon silindi');
            this.closeSharedStatusModal();
        }
    }

    exportToExcel() {
        if (typeof XLSX === 'undefined') {
            alert('❌ Excel kütüphanesi yüklenemedi');
            return;
        }

        const data = [];
        this.operations.forEach(op => {
            data.push({
                'Tip': 'Normal',
                'Ana Başlık': op.category,
                'İşlem Türü': op.subCategory,
                'Kod': op.code,
                'Durum': this.getStatusText(op.status),
                'Bekleme Nedeni': op.waitingReason || '-',
                'Atölyeler': '-',
                'Oluşturma Tarihi': new Date(op.createdAt).toLocaleString('tr-TR')
            });
        });

        this.sharedOperations.forEach(op => {
            data.push({
                'Tip': 'Ortak',
                'Ana Başlık': op.category,
                'İşlem Türü': op.subCategory,
                'Kod': op.code,
                'Durum': '-',
                'Bekleme Nedeni': '-',
                'Atölyeler': op.workshops.join(', '),
                'Oluşturma Tarihi': new Date(op.createdAt).toLocaleString('tr-TR')
            });
        });

        if (data.length === 0) {
            alert('⚠️ Dışa aktarılacak operasyon yok!');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Operasyonlar');
        XLSX.writeFile(wb, `operasyonlar_${new Date().toISOString().split('T')[0]}.xlsx`);

        alert('✅ Excel dosyası oluşturuldu');
    }

    handleExcelImport(event) {
        if (typeof XLSX === 'undefined') {
            alert('❌ Excel kütüphanesi yüklenemedi');
            return;
        }

        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet);

                if (jsonData.length === 0) {
                    alert('⚠️ Excel dosyası boş!');
                    return;
                }

                if (!confirm(`${jsonData.length} operasyon içe aktarılacak. Devam?`)) {
                    return;
                }

                let imported = 0;
                jsonData.forEach(row => {
                    const tip = row['Tip'] || 'Normal';
                    const category = row['Ana Başlık'];
                    const subCategory = row['İşlem Türü'];
                    const code = row['Kod'];

                    if (!category || !subCategory || !code) return;

                    if (tip === 'Ortak') {
                        const workshopsStr = row['Atölyeler'] || '';
                        const workshops = workshopsStr.split(',').map(w => w.trim()).filter(w => w);

                        if (workshops.length > 0) {
                            this.sharedOperations.push({
                                id: Date.now() + imported,
                                category,
                                subCategory,
                                code,
                                workshops,
                                workshopStatuses: workshops.reduce((acc, ws) => {
                                    acc[ws] = { status: 'pending', sentAt: null, receivedAt: null };
                                    return acc;
                                }, {}),
                                createdAt: new Date().toISOString()
                            });
                            imported++;
                        }
                    } else {
                        const statusStr = row['Durum'] || 'Açık';
                        let status = 'open';
                        if (statusStr === 'Bekliyor') status = 'waiting';
                        else if (statusStr === 'Kapalı') status = 'closed';

                        const waitingReason = row['Bekleme Nedeni'] !== '-' ? row['Bekleme Nedeni'] : null;

                        this.operations.push({
                            id: Date.now() + imported,
                            category,
                            subCategory,
                            code,
                            status,
                            waitingReason,
                            createdAt: new Date().toISOString()
                        });
                        imported++;
                    }
                });

                this.saveData('operations', this.operations);
                this.saveData('sharedOperations', this.sharedOperations);
                this.renderOperations();
                this.renderSharedOperations();
                this.renderWaitingOperations();
                this.updateStats();

                alert(`✅ ${imported} operasyon içe aktarıldı!`);
            } catch (error) {
                alert('❌ Excel okunamadı: ' + error.message);
            }
        };

        reader.readAsArrayBuffer(file);
        event.target.value = '';
    }
}

const app = new OperationTracker();
