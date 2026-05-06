document.addEventListener('DOMContentLoaded', () => {
    const year = 2026;
    const calendarGrid = document.getElementById('calendar-grid');
    const statsContainer = document.getElementById('stats-container');
    const categoriesContainer = document.getElementById('categories-container');
    
    // Modal elements
    const modal = document.getElementById('category-modal');
    const modalTitle = modal.querySelector('h3');
    const addCatBtn = document.getElementById('add-category-btn');
    const cancelCatBtn = document.getElementById('cancel-cat');
    const saveCatBtn = document.getElementById('save-cat');
    const catNameInput = document.getElementById('cat-name');
    const catColorInput = document.getElementById('cat-color');
    
    const clearAllBtn = document.getElementById('clear-all');
    const eraserBtn = document.getElementById('eraser-btn');

    // State
    let categories = JSON.parse(localStorage.getItem('calendarCategories2026')) || [
        { id: 'cat-vac', name: 'Vacaciones', color: '#10b981' },
        { id: 'cat-hol', name: 'Festivos', color: '#f59e0b' },
        { id: 'cat-per', name: 'Personal', color: '#3b82f6' }
    ];
    let selectedDays = JSON.parse(localStorage.getItem('selectedDays2026')) || {};
    let activeCategoryId = categories[0].id;
    let editingCategoryId = null;
    let isEraserMode = false;

    const monthNames = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const dayNames = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

    function init() {
        renderCategories();
        renderCalendar();
        updateStats();
        setupEventListeners();
    }

    function renderCategories() {
        categoriesContainer.innerHTML = '';
        
        categories.forEach(cat => {
            const catItem = document.createElement('div');
            catItem.className = `color-item ${(!isEraserMode && cat.id === activeCategoryId) ? 'active' : ''}`;
            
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
                openEditModal(cat);
            });

            catItem.appendChild(colorCircle);
            catItem.appendChild(nameSpan);
            catItem.appendChild(editBtn);
            
            catItem.addEventListener('click', () => {
                isEraserMode = false;
                eraserBtn.classList.remove('active');
                activeCategoryId = cat.id;
                document.querySelectorAll('.color-item').forEach(i => i.classList.remove('active'));
                catItem.classList.add('active');
            });

            categoriesContainer.appendChild(catItem);
        });
    }

    function openEditModal(cat = null) {
        if (cat) {
            modalTitle.textContent = 'Editar Categoría';
            catNameInput.value = cat.name;
            catColorInput.value = cat.color;
            editingCategoryId = cat.id;
        } else {
            modalTitle.textContent = 'Nueva Categoría';
            catNameInput.value = '';
            catColorInput.value = '#8b5cf6';
            editingCategoryId = null;
        }
        modal.classList.add('active');
    }

    function renderCalendar() {
        calendarGrid.innerHTML = '';
        
        for (let month = 0; month < 12; month++) {
            const monthCard = document.createElement('div');
            monthCard.className = 'month-card glass';
            
            const monthName = document.createElement('div');
            monthName.className = 'month-name';
            monthName.textContent = monthNames[month];
            monthCard.appendChild(monthName);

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

                if (selectedDays[dateKey]) {
                    const cat = categories.find(c => c.id === selectedDays[dateKey]);
                    if (cat) {
                        applySelectionStyle(dayEl, cat.color);
                    }
                }

                dayEl.addEventListener('click', () => toggleDay(dayEl, dateKey));
                daysGrid.appendChild(dayEl);
            }

            monthCard.appendChild(daysGrid);
            calendarGrid.appendChild(monthCard);
        }
    }

    function applySelectionStyle(el, color) {
        el.classList.add('selected');
        el.style.setProperty('--selected-color', color);
    }

    function removeSelectionStyle(el) {
        el.classList.remove('selected');
        el.style.removeProperty('--selected-color');
    }

    function toggleDay(el, dateKey) {
        if (isEraserMode) {
            if (selectedDays[dateKey]) {
                delete selectedDays[dateKey];
                removeSelectionStyle(el);
            }
        } else {
            const activeCat = categories.find(c => c.id === activeCategoryId);
            if (!activeCat) return;

            if (selectedDays[dateKey] === activeCategoryId) {
                delete selectedDays[dateKey];
                removeSelectionStyle(el);
            } else {
                selectedDays[dateKey] = activeCategoryId;
                applySelectionStyle(el, activeCat.color);
            }
        }
        
        saveData();
        updateStats();
    }

    function updateStats() {
        if (!statsContainer) return;
        statsContainer.innerHTML = '';
        
        // Calculate counts
        const counts = {};
        categories.forEach(cat => counts[cat.id] = 0);
        
        Object.values(selectedDays).forEach(catId => {
            if (counts[catId] !== undefined) {
                counts[catId]++;
            }
        });

        // Render stats
        categories.forEach(cat => {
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
            statsContainer.appendChild(statItem);
        });
    }

    function saveData() {
        localStorage.setItem('selectedDays2026', JSON.stringify(selectedDays));
        localStorage.setItem('calendarCategories2026', JSON.stringify(categories));
    }

    function setupEventListeners() {
        addCatBtn.addEventListener('click', () => openEditModal());
        cancelCatBtn.addEventListener('click', () => modal.classList.remove('active'));
        
        saveCatBtn.addEventListener('click', () => {
            const name = catNameInput.value.trim();
            const color = catColorInput.value;
            
            if (name) {
                if (editingCategoryId) {
                    const cat = categories.find(c => c.id === editingCategoryId);
                    if (cat) {
                        cat.name = name;
                        cat.color = color;
                    }
                } else {
                    const newCat = {
                        id: 'cat-' + Date.now(),
                        name: name,
                        color: color
                    };
                    categories.push(newCat);
                    activeCategoryId = newCat.id;
                }
                
                modal.classList.remove('active');
                renderCategories();
                renderCalendar(); // Re-render to update day colors if changed
                saveData();
            }
        });

        eraserBtn.addEventListener('click', () => {
            isEraserMode = !isEraserMode;
            if (isEraserMode) {
                eraserBtn.classList.add('active');
                document.querySelectorAll('.color-item').forEach(i => i.classList.remove('active'));
            } else {
                eraserBtn.classList.remove('active');
                // Back to active category
                renderCategories();
            }
        });

        clearAllBtn.addEventListener('click', () => {
            if (confirm('¿Borrar todas las selecciones?')) {
                selectedDays = {};
                saveData();
                renderCalendar();
                updateStats();
            }
        });

        document.getElementById('import-btn').addEventListener('click', () => {
            document.getElementById('import-input').click();
        });

        document.getElementById('import-input').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedData = JSON.parse(event.target.result);
                    if (importedData.selectedDays && importedData.categories) {
                        if (confirm('Esto reemplazará tus datos actuales. ¿Continuar?')) {
                            selectedDays = importedData.selectedDays;
                            categories = importedData.categories;
                            activeCategoryId = categories[0].id;
                            
                            saveData();
                            renderCategories();
                            renderCalendar();
                            updateStats();
                        }
                    } else {
                        alert('El archivo JSON no tiene el formato correcto.');
                    }
                } catch (err) {
                    alert('Error al leer el archivo JSON.');
                }
            };
            reader.readAsText(file);
            // Reset input so the same file can be imported again if needed
            e.target.value = '';
        });

        document.getElementById('export-btn').addEventListener('click', () => {
            const exportData = {
                year: 2026,
                categories: categories,
                selectedDays: selectedDays
            };
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
            const downloadAnchorNode = document.createElement('a');
            downloadAnchorNode.setAttribute("href", dataStr);
            downloadAnchorNode.setAttribute("download", "calendario_2026.json");
            document.body.appendChild(downloadAnchorNode);
            downloadAnchorNode.click();
            downloadAnchorNode.remove();
        });
    }

    init();
});
