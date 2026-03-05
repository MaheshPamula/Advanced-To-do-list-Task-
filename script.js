document.addEventListener('DOMContentLoaded', () => {
    let navDate = new Date();
    let selectedDateStr = new Date().toDateString();
    let currentFilter = 'all';




    const calendarGrid = document.getElementById('calendar-grid');
    const monthYearLabel = document.getElementById('month-year');
    const selectedDateDisplay = document.getElementById('selected-date-display');
    const taskList = document.getElementById('task-list');





    function renderCalendar() {
        calendarGrid.innerHTML = '';

        const year = navDate.getFullYear();

        const month = navDate.getMonth();

        monthYearLabel.innerText = navDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const allTasks = JSON.parse(localStorage.getItem('mgmt_tasks_v3') || '[]');

        for (let i = 0; i < firstDay; i++) calendarGrid.appendChild(document.createElement('div'));

        for (let d = 1; d <= daysInMonth; d++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            const cellDate = new Date(year, month, d);
            const cellDateStr = cellDate.toDateString();

            if (cellDateStr === new Date().toDateString()) dayEl.classList.add('today');
            if (cellDateStr === selectedDateStr) dayEl.classList.add('selected');

            dayEl.innerText = d;

            const hasTasks = allTasks.some(t => t.date === cellDateStr);
            if (hasTasks) {
                const dot = document.createElement('div');
                dot.className = 'has-task-dot';
                dayEl.appendChild(dot);
            }

            dayEl.onclick = () => {
                selectedDateStr = cellDateStr;
                selectedDateDisplay.innerText = `Selected Date: ${cellDateStr}`;
                renderCalendar();
                renderTasks();
            };
            calendarGrid.appendChild(dayEl);
        }
    }



    window.renderTasks = function() {
        taskList.innerHTML = '';
        const allTasks = JSON.parse(localStorage.getItem('mgmt_tasks_v3') || '[]');
        
        let filtered;

        if (currentFilter === 'all') {
            
            filtered = [...allTasks];
            selectedDateDisplay.innerText = "Master List: All Scheduled Activities";
        } else if (currentFilter === 'pending') {
            
            filtered = allTasks.filter(t => t.status === 'pending');
            selectedDateDisplay.innerText = "Global View: All Pending Objectives";
        } else if (currentFilter === 'completed') {
          
            filtered = allTasks.filter(t => t.status === 'completed');
            selectedDateDisplay.innerText = "Archive: All Completed Tasks";
        }

        filtered.sort((a, b) => new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time));

        if (filtered.length === 0) {
            taskList.innerHTML = `<p style="color:var(--text-secondary); padding:20px;">No records found for this category.</p>`;
            return;
        }



        filtered.forEach(task => {
            const item = document.createElement('div');

            item.className = `task-item ${task.status}`;

            item.innerHTML = `
                <div class="task-info">
                    <h4>${task.text}</h4>
                    <span>${task.date} | ${task.time}</span>
                </div>
                <div class="task-actions">
                    <button onclick="updateStatus(${task.id})">${task.status === 'completed' ? 'Reopen' : 'Complete'}</button>
                    <button onclick="editTask(${task.id})">Edit</button>
                    <button onclick="deleteTask(${task.id})">Remove</button>
                </div>
            `;
            taskList.appendChild(item);
        });
    }



    document.getElementById('add-btn').onclick = () => {
        const text = document.getElementById('todo-input').value;
        const time = document.getElementById('todo-time').value;
        if (!text || !time) return;

        const tasks = JSON.parse(localStorage.getItem('mgmt_tasks_v3') || '[]');
        tasks.push({ 
            id: Date.now(), 
            text, 
            time, 
            date: selectedDateStr, 
            status: 'pending' 
        });
        localStorage.setItem('mgmt_tasks_v3', JSON.stringify(tasks));
        document.getElementById('todo-input').value = '';
        
        
        renderCalendar();
        renderTasks();
    };


    
    window.updateStatus = (id) => {
        let tasks = JSON.parse(localStorage.getItem('mgmt_tasks_v3'));
        const task = tasks.find(t => t.id === id);
        task.status = task.status === 'pending' ? 'completed' : 'pending';
        localStorage.setItem('mgmt_tasks_v3', JSON.stringify(tasks));
        renderTasks();
    };

    window.deleteTask = (id) => {
        let tasks = JSON.parse(localStorage.getItem('mgmt_tasks_v3'));
        tasks = tasks.filter(t => t.id !== id);
        localStorage.setItem('mgmt_tasks_v3', JSON.stringify(tasks));
        renderCalendar();
        renderTasks();
    };

    window.editTask = (id) => {
        const tasks = JSON.parse(localStorage.getItem('mgmt_tasks_v3'));
        const task = tasks.find(t => t.id === id);
        const newText = prompt("Update Objective:", task.text);
        if (newText) {
            task.text = newText;
            localStorage.setItem('mgmt_tasks_v3', JSON.stringify(tasks));
            renderTasks();
        }
    };

  
    document.getElementById('prev-month').onclick = () => { navDate.setMonth(navDate.getMonth() - 1); renderCalendar(); };
    document.getElementById('next-month').onclick = () => { navDate.setMonth(navDate.getMonth() + 1); renderCalendar(); };
    
 
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        };
    });

    renderCalendar();
    renderTasks();
});