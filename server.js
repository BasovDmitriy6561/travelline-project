const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Раздаём статические файлы из папки public
app.use(express.static('public'));

// Позволяем серверу читать JSON из запросов
app.use(express.json());

// Путь к файлу с данными
const DATA_FILE = path.join(__dirname, 'data.json');

// Инициализация data.json, если его нет
if (!fs.existsSync(DATA_FILE)) {
  const initialData = {
    advantages: { items: [] },
    team: { members: [] },
    vacancies: { items: [] }
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
  console.log('✅ data.json создан');
}

// ==========================================
// API ЭНДПОИНТЫ
// ==========================================

// GET /api/data - получить все данные
app.get('/api/data', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  res.json(data);
});

// ====== ПРЕИМУЩЕСТВА ======
app.post('/api/advantages/add', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const newItem = { 
    id: Date.now(), 
    title: req.body.title,
    description: req.body.description 
  };
  data.advantages.items.push(newItem);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true, item: newItem });
});

app.delete('/api/advantages/delete/:id', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const id = parseInt(req.params.id);
  data.advantages.items = data.advantages.items.filter(item => item.id !== id);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true });
});

// ====== КОМАНДА ======
app.post('/api/team/add', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const newMember = {
    id: Date.now(),
    name: req.body.name,
    position: req.body.position,
    photo: req.body.photo || '/images/default-avatar.png'
  };
  data.team.members.push(newMember);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true, item: newMember });
});

app.delete('/api/team/delete/:id', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const id = parseInt(req.params.id);
  data.team.members = data.team.members.filter(m => m.id !== id);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true });
});

// ====== ВАКАНСИИ ======
app.post('/api/vacancies/add', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const newVacancy = {
    id: Date.now(),
    title: req.body.title,
    format: req.body.format,
    url: req.body.url
  };
  data.vacancies.items.push(newVacancy);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true, item: newVacancy });
});

app.delete('/api/vacancies/delete/:id', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const id = parseInt(req.params.id);
  data.vacancies.items = data.vacancies.items.filter(v => v.id !== id);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true });
});

// ==========================================
// ЗАПУСК СЕРВЕРА
// ==========================================
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`📁 Публичная страница: http://localhost:${PORT}/`);
  console.log(`🔧 Админ-панель: http://localhost:${PORT}/admin.html`);
});