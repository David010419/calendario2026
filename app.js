document.addEventListener('DOMContentLoaded', () => {
    const year = 2026;
    const monthNames = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];
    const dayNames = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

    // Shared Modal
    const modal = document.getElementById('category-modal');
    const modalTitle = modal.querySelector('h3');
    const cancelCatBtn = document.getElementById('cancel-cat');
    const saveCatBtn = document.getElementById('save-cat');
    const catNameInput = document.getElementById('cat-name');
    const catColorInput = document.getElementById('cat-color');
    let activeModalInstance = null; // To know which instance opened the modal

    class CalendarInstance {
        constructor(id, name) {
            this.id = id;
            this.name = name;
            this.container = document.getElementById(`app-${id}`);
            
            // DOM Elements
            this.calendarGrid = this.container.querySelector('.calendar-grid');
            this.statsContainer = this.container.querySelector('.stats-container');
            this.categoriesContainer = this.container.querySelector('.categories-container');
            this.addCatBtn = this.container.querySelector('.add-category-btn');
            this.clearAllBtn = this.container.querySelector('.clear-all-btn');
            this.eraserBtn = this.container.querySelector('.eraser-btn');
            this.importBtn = this.container.querySelector('.import-btn');
            this.exportBtn = this.container.querySelector('.export-btn');
            this.importInput = this.container.querySelector('.import-input');

            // State
            this.storageCatKey = `${id}_calendarCategories2026`;
            this.storageDaysKey = `${id}_selectedDays2026`;
            
            this.categories = JSON.parse(localStorage.getItem(this.storageCatKey)) || [
                { id: `cat-vac-${id}`, name: 'Vacaciones', color: '#10b981' },
                { id: `cat-hol-${id}`, name: 'Festivos', color: '#f59e0b' }
            ];
            this.selectedDays = JSON.parse(localStorage.getItem(this.storageDaysKey)) || {};
            this.activeCategoryId = this.categories.length > 0 ? this.categories[0].id : null;
            this.editingCategoryId = null;
            this.isEraserMode = false;

            this.init();
        }

        init() {
            this.renderCategories();
            this.renderCalendar();
            this.updateStats();
            this.setupEventListeners();
        }

        renderCategories() {
            this.categoriesContainer.innerHTML = '';
            
            this.categories.forEach(cat => {
                const catItem = document.createElement('div');
                catItem.className = `color-item ${(!this.isEraserMode && cat.id === this.activeCategoryId) ? 'active' : ''}`;
                
                const colorCircle = document.createElement('div');
                colorCircle.className = 'color-btn';
                colorCircle.style.setProperty('--btn-color', cat.color);
                
                const nameSpan = document.createElement('span');
                nameSpan.className = 'color-name';
                nameSpan.textContent = cat.name;

                const editBtn = document.createElement('button');
                editBtn.className = 'edit-cat-btn';
                editBtn.innerHTML = '✎';
                editBtn.title = 'Editar';
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openEditModal(cat);
                });

                catItem.appendChild(colorCircle);
                catItem.appendChild(nameSpan);
                catItem.appendChild(editBtn);
                
                catItem.addEventListener('click', () => {
                    this.isEraserMode = false;
                    this.eraserBtn.classList.remove('active');
                    this.activeCategoryId = cat.id;
                    this.categoriesContainer.querySelectorAll('.color-item').forEach(i => i.classList.remove('active'));
                    catItem.classList.add('active');
                });

                this.categoriesContainer.appendChild(catItem);
            });
        }

        openEditModal(cat = null) {
            activeModalInstance = this;
            if (cat) {
                modalTitle.textContent = 'Editar Categoría';
                catNameInput.value = cat.name;
                catColorInput.value = cat.color;
                this.editingCategoryId = cat.id;
            } else {
                modalTitle.textContent = 'Nueva Categoría';
                catNameInput.value = '';
                catColorInput.value = '#8b5cf6';
                this.editingCategoryId = null;
            }
            modal.classList.add('active');
        }

        renderCalendar() {
            this.calendarGrid.innerHTML = '';
            
            for (let month = 0; month < 12; month++) {
                const monthCard = document.createElement('div');
                monthCard.className = 'month-card glass';
                
                const monthNameEl = document.createElement('div');
                monthNameEl.className = 'month-name';
                monthNameEl.textContent = monthNames[month];
                monthCard.appendChild(monthNameEl);

                const daysHeader = document.createElement('div');
                daysHeader.className = 'days-header';
                dayNames.forEach(day => {
                    const dayNameEl = document.createElement('div');
                    dayNameEl.className = 'day-name';
                    dayNameEl.textContent = day;
                    daysHeader.appendChild(dayNameEl);
                });
                monthCard.appendChild(daysHeader);

                const daysGrid = document.createElement('div');
                daysGrid.className = 'days-grid';
                
                const firstDay = new Date(year, month, 1).getDay();
                const startingPoint = firstDay === 0 ? 6 : firstDay - 1;
                const daysInMonth = new Date(year, month + 1, 0).getDate();

                for (let i = 0; i < startingPoint; i++) {
                    const emptyDay = document.createElement('div');
                    emptyDay.className = 'day empty';
                    daysGrid.appendChild(emptyDay);
                }

                for (let day = 1; day <= daysInMonth; day++) {
                    const dayEl = document.createElement('div');
                    dayEl.className = 'day';
                    dayEl.textContent = day;
                    
                    const dateKey = `${year}-${month + 1}-${day}`;
                    const dayOfWeek = new Date(year, month, day).getDay();
                    
                    if (dayOfWeek === 0 || dayOfWeek === 6) {
                        dayEl.classList.add('weekend');
                    }

                    if (this.selectedDays[dateKey]) {
                        const cat = this.categories.find(c => c.id === this.selectedDays[dateKey]);
                        if (cat) {
                            this.applySelectionStyle(dayEl, cat.color);
                        }
                    }

                    dayEl.addEventListener('click', () => this.toggleDay(dayEl, dateKey));
                    daysGrid.appendChild(dayEl);
                }

                monthCard.appendChild(daysGrid);
                this.calendarGrid.appendChild(monthCard);
            }
        }

        applySelectionStyle(el, color) {
            el.classList.add('selected');
            el.style.setProperty('--selected-color', color);
        }

        removeSelectionStyle(el) {
            el.classList.remove('selected');
            el.style.removeProperty('--selected-color');
        }

        toggleDay(el, dateKey) {
            if (this.isEraserMode) {
                if (this.selectedDays[dateKey]) {
                    delete this.selectedDays[dateKey];
                    this.removeSelectionStyle(el);
                }
            } else {
                const activeCat = this.categories.find(c => c.id === this.activeCategoryId);
                if (!activeCat) return;

                if (this.selectedDays[dateKey] === this.activeCategoryId) {
                    delete this.selectedDays[dateKey];
                    this.removeSelectionStyle(el);
                } else {
                    this.selectedDays[dateKey] = this.activeCategoryId;
                    this.applySelectionStyle(el, activeCat.color);
                }
            }
            
            this.saveData();
            this.updateStats();
            
            // Auto update comparator if visible
            updateComparator();
        }

        updateStats() {
            if (!this.statsContainer) return;
            this.statsContainer.innerHTML = '';
            
            const counts = {};
            this.categories.forEach(cat => counts[cat.id] = 0);
            
            Object.values(this.selectedDays).forEach(catId => {
                if (counts[catId] !== undefined) {
                    counts[catId]++;
                }
            });

            this.categories.forEach(cat => {
                const statItem = document.createElement('div');
                statItem.className = 'stat-item';
                
                const statValue = document.createElement('span');
                statValue.className = 'stat-value';
                statValue.style.color = cat.color;
                statValue.textContent = counts[cat.id];
                
                const statLabel = document.createElement('span');
                statLabel.className = 'stat-label';
                statLabel.textContent = cat.name;
                
                statItem.appendChild(statValue);
                statItem.appendChild(statLabel);
                this.statsContainer.appendChild(statItem);
            });
        }

        saveData() {
            localStorage.setItem(this.storageDaysKey, JSON.stringify(this.selectedDays));
            localStorage.setItem(this.storageCatKey, JSON.stringify(this.categories));
        }

        setupEventListeners() {
            this.addCatBtn.addEventListener('click', () => this.openEditModal());

            this.eraserBtn.addEventListener('click', () => {
                this.isEraserMode = !this.isEraserMode;
                if (this.isEraserMode) {
                    this.eraserBtn.classList.add('active');
                    this.categoriesContainer.querySelectorAll('.color-item').forEach(i => i.classList.remove('active'));
                } else {
                    this.eraserBtn.classList.remove('active');
                    this.renderCategories();
                }
            });

            this.clearAllBtn.addEventListener('click', () => {
                if (confirm(`¿Borrar todas las selecciones de ${this.name}?`)) {
                    this.selectedDays = {};
                    this.saveData();
                    this.renderCalendar();
                    this.updateStats();
                    updateComparator();
                }
            });

            this.importBtn.addEventListener('click', () => {
                this.importInput.click();
            });

            this.importInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const importedData = JSON.parse(event.target.result);
                        if (importedData.selectedDays && importedData.categories) {
                            if (confirm(`Esto reemplazará los datos de ${this.name}. ¿Continuar?`)) {
                                this.selectedDays = importedData.selectedDays;
                                this.categories = importedData.categories;
                                this.activeCategoryId = this.categories.length > 0 ? this.categories[0].id : null;
                                
                                this.saveData();
                                this.renderCategories();
                                this.renderCalendar();
                                this.updateStats();
                                updateComparator();
                            }
                        } else {
                            alert('El archivo JSON no tiene el formato correcto.');
                        }
                    } catch (err) {
                        alert('Error al leer el archivo JSON.');
                    }
                };
                reader.readAsText(file);
                e.target.value = '';
            });

            this.exportBtn.addEventListener('click', () => {
                const exportData = {
                    year: 2026,
                    owner: this.name,
                    categories: this.categories,
                    selectedDays: this.selectedDays
                };
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
                const downloadAnchorNode = document.createElement('a');
                downloadAnchorNode.setAttribute("href", dataStr);
                downloadAnchorNode.setAttribute("download", `calendario_${this.id}_2026.json`);
                document.body.appendChild(downloadAnchorNode);
                downloadAnchorNode.click();
                downloadAnchorNode.remove();
            });
        }

        saveModalCategory(name, color) {
            if (this.editingCategoryId) {
                const cat = this.categories.find(c => c.id === this.editingCategoryId);
                if (cat) {
                    cat.name = name;
                    cat.color = color;
                }
            } else {
                const newCat = {
                    id: `cat-${Date.now()}-${this.id}`,
                    name: name,
                    color: color
                };
                this.categories.push(newCat);
                this.activeCategoryId = newCat.id;
            }
            this.renderCategories();
            this.renderCalendar();
            this.saveData();
            this.updateStats();
        }
    }

    // Modal Event Listeners
    cancelCatBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    saveCatBtn.addEventListener('click', () => {
        const name = catNameInput.value.trim();
        const color = catColorInput.value;
        if (name && activeModalInstance) {
            activeModalInstance.saveModalCategory(name, color);
            modal.classList.remove('active');
        }
    });

    // Instances
    const appDavid = new CalendarInstance('david', 'David');
    const appBela = new CalendarInstance('bela', 'Bela');

    // Comparator Logic
    const comparadorGrid = document.getElementById('comparador-grid');
    const refreshCompareBtn = document.getElementById('refresh-compare');
    const compareFilter = document.getElementById('compare-filter');

    const COLOR_BOTH = '#10b981'; // Green
    const COLOR_DAVID = '#3b82f6'; // Blue
    const COLOR_BELA = '#d946ef'; // Fuchsia

    function renderComparatorCalendar() {
        comparadorGrid.innerHTML = '';
        
        for (let month = 0; month < 12; month++) {
            const monthCard = document.createElement('div');
            monthCard.className = 'month-card glass';
            
            const monthNameEl = document.createElement('div');
            monthNameEl.className = 'month-name';
            monthNameEl.textContent = monthNames[month];
            monthCard.appendChild(monthNameEl);

            const daysHeader = document.createElement('div');
            daysHeader.className = 'days-header';
            dayNames.forEach(day => {
                const dayNameEl = document.createElement('div');
                dayNameEl.className = 'day-name';
                dayNameEl.textContent = day;
                daysHeader.appendChild(dayNameEl);
            });
            monthCard.appendChild(daysHeader);

            const daysGrid = document.createElement('div');
            daysGrid.className = 'days-grid';
            
            const firstDay = new Date(year, month, 1).getDay();
            const startingPoint = firstDay === 0 ? 6 : firstDay - 1;
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            for (let i = 0; i < startingPoint; i++) {
                const emptyDay = document.createElement('div');
                emptyDay.className = 'day empty';
                daysGrid.appendChild(emptyDay);
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const dayEl = document.createElement('div');
                dayEl.className = 'day';
                dayEl.textContent = day;
                
                const dateKey = `${year}-${month + 1}-${day}`;
                const filterVal = compareFilter.value;
                
                let hasDavid = false;
                let hasBela = false;

                const davidCatId = appDavid.selectedDays[dateKey];
                if (davidCatId) {
                    const cat = appDavid.categories.find(c => c.id === davidCatId);
                    if (filterVal === 'ALL' || (cat && cat.name === filterVal)) {
                        hasDavid = true;
                    }
                }

                const belaCatId = appBela.selectedDays[dateKey];
                if (belaCatId) {
                    const cat = appBela.categories.find(c => c.id === belaCatId);
                    if (filterVal === 'ALL' || (cat && cat.name === filterVal)) {
                        hasBela = true;
                    }
                }

                if (hasDavid && hasBela) {
                    dayEl.classList.add('selected');
                    dayEl.style.setProperty('--selected-color', COLOR_BOTH);
                } else if (hasDavid) {
                    dayEl.classList.add('selected');
                    dayEl.style.setProperty('--selected-color', COLOR_DAVID);
                } else if (hasBela) {
                    dayEl.classList.add('selected');
                    dayEl.style.setProperty('--selected-color', COLOR_BELA);
                }

                daysGrid.appendChild(dayEl);
            }

            monthCard.appendChild(daysGrid);
            comparadorGrid.appendChild(monthCard);
        }
    }

    function updateCompareOptions() {
        const currentVal = compareFilter.value;
        const names = new Set();
        
        appDavid.categories.forEach(c => names.add(c.name));
        appBela.categories.forEach(c => names.add(c.name));
        
        compareFilter.innerHTML = '<option value="ALL">Todas las etiquetas</option>';
        
        Array.from(names).sort().forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            compareFilter.appendChild(option);
        });
        
        // Restore value if it still exists
        if (names.has(currentVal)) {
            compareFilter.value = currentVal;
        } else {
            compareFilter.value = 'ALL';
        }
    }

    function updateComparator() {
        updateCompareOptions();
        renderComparatorCalendar();
    }

    refreshCompareBtn.addEventListener('click', updateComparator);
    compareFilter.addEventListener('change', renderComparatorCalendar);

    // Initial render of comparator
    updateComparator();
});
