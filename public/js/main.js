fetch('/api/data')
    .then(res => {
        if (!res.ok) throw new Error('Ошибка загрузки данных');
        return res.json();
    })
    .then(data => {
        // ===== 1. Бегущая строка (цифры) =====
        const strip = document.getElementById('advantages-strip');
        if (data.advantages && data.advantages.items.length > 0) {
            let html = data.advantages.items.map(item =>
                `<span>${item.title}</span>`
            ).join('');

            // Добавляем логотипы (если файл есть)
            html += `
                <span><img src="/images/tl-logo.svg" alt="TL"></span>
                <span><img src="/images/tl-logo.svg" alt="TL"></span>
            `;
            strip.innerHTML = html;
        } else {
            strip.innerHTML = '<span style="color:#556688;">Нет данных</span>';
        }

        // ===== 2. Карточки преимуществ =====
        const advList = document.getElementById('advantages-list');
        if (data.advantages && data.advantages.items.length > 0) {
            advList.innerHTML = data.advantages.items.map(item => `
                <div class="card">
                    <span class="card-title">${item.title}</span>
                    <p class="card-text">${item.description}</p>
                </div>
            `).join('');
        } else {
            advList.innerHTML = '<div class="empty-message">Нет данных. Добавьте в админ-панели.</div>';
        }

        // ===== 3. Команда =====
        const teamList = document.getElementById('team-list');
        if (data.team && data.team.members.length > 0) {
            teamList.innerHTML = data.team.members.map(m => `
                <div class="card team-card">
                    <img class="team-avatar" src="${m.photo || '/images/default-avatar.png'}" alt="${m.name}" loading="lazy">
                    <div class="team-name">${m.name}</div>
                    <div class="team-position">${m.position}</div>
                </div>
            `).join('');
        } else {
            teamList.innerHTML = '<div class="empty-message">Нет данных. Добавьте в админ-панели.</div>';
        }

        // ===== 4. Вакансии =====
        const vacList = document.getElementById('vacancies-list');
        if (data.vacancies && data.vacancies.items.length > 0) {
            vacList.innerHTML = data.vacancies.items.map(item => `
                <div class="card">
                    <h3 style="font-size:18px; margin-bottom:4px; color:#fff;">${item.title}</h3>
                    <div class="vacancy-format">📍 ${item.format}</div>
                    <a class="vacancy-link" href="${item.url}" target="_blank">Подробнее →</a>
                </div>
            `).join('');
        } else {
            vacList.innerHTML = '<div class="empty-message">Нет данных. Добавьте в админ-панели.</div>';
        }
    })
    .catch(err => {
        console.error('Ошибка:', err);
        document.querySelectorAll('.grid-3, .grid-4, #advantages-strip').forEach(el => {
            el.innerHTML = '<div class="error-message">❌ Ошибка загрузки данных. Проверьте сервер.</div>';
        });
    });