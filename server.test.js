const request = require('supertest');
const express = require('express');
const fs = require('fs');
const path = require('path');

// Настраиваем тестовый сервер
const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'data.test.json');

// ====== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ======
function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ====== API ЭНДПОИНТЫ (копия из server.js) ======

// GET /api/data
app.get('/api/data', (req, res) => {
  const data = readData();
  res.json(data);
});

// POST /api/advantages/add
app.post('/api/advantages/add', (req, res) => {
  const data = readData();
  const newItem = {
    id: Date.now(),
    title: req.body.title,
    description: req.body.description
  };
  data.advantages.items.push(newItem);
  writeData(data);
  res.json({ success: true, item: newItem });
});

// DELETE /api/advantages/delete/:id
app.delete('/api/advantages/delete/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  data.advantages.items = data.advantages.items.filter(item => item.id !== id);
  writeData(data);
  res.json({ success: true });
});

// POST /api/team/add
app.post('/api/team/add', (req, res) => {
  const data = readData();
  const newMember = {
    id: Date.now(),
    name: req.body.name,
    position: req.body.position,
    photo: req.body.photo || ''
  };
  data.team.members.push(newMember);
  writeData(data);
  res.json({ success: true, item: newMember });
});

// DELETE /api/team/delete/:id
app.delete('/api/team/delete/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  data.team.members = data.team.members.filter(m => m.id !== id);
  writeData(data);
  res.json({ success: true });
});

// POST /api/vacancies/add
app.post('/api/vacancies/add', (req, res) => {
  const data = readData();
  const newVacancy = {
    id: Date.now(),
    title: req.body.title,
    format: req.body.format,
    url: req.body.url
  };
  data.vacancies.items.push(newVacancy);
  writeData(data);
  res.json({ success: true, item: newVacancy });
});

// DELETE /api/vacancies/delete/:id
app.delete('/api/vacancies/delete/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  data.vacancies.items = data.vacancies.items.filter(v => v.id !== id);
  writeData(data);
  res.json({ success: true });
});

// ==========================================
// ПОДГОТОВКА К ТЕСТАМ
// ==========================================

beforeAll(() => {
  const initialData = {
    advantages: { items: [] },
    team: { members: [] },
    vacancies: { items: [] }
  };
  writeData(initialData);
});

beforeEach(() => {
  const initialData = {
    advantages: { items: [] },
    team: { members: [] },
    vacancies: { items: [] }
  };
  writeData(initialData);
});

// ==========================================
// ТЕСТЫ
// ==========================================

describe('API Тесты для управления контентом', () => {

  // ===== ТЕСТ 1: GET /api/data =====
  test('GET /api/data - должен вернуть пустой массив для каждого блока', async () => {
    const response = await request(app).get('/api/data');
    expect(response.statusCode).toBe(200);
    expect(response.body.advantages.items).toEqual([]);
    expect(response.body.team.members).toEqual([]);
    expect(response.body.vacancies.items).toEqual([]);
  });

  // ===== ТЕСТ 2: POST /api/advantages/add =====
  test('POST /api/advantages/add - должен добавить новое преимущество', async () => {
    const newItem = {
      title: '500+',
      description: 'проектов в портфолио'
    };

    const response = await request(app)
      .post('/api/advantages/add')
      .send(newItem);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.item.title).toBe('500+');
    expect(response.body.item.description).toBe('проектов в портфолио');

    const data = readData();
    expect(data.advantages.items.length).toBe(1);
    expect(data.advantages.items[0].title).toBe('500+');
  });

  // ===== ТЕСТ 3: DELETE /api/advantages/delete/:id =====
  test('DELETE /api/advantages/delete/:id - должен удалить преимущество', async () => {
    const addResponse = await request(app)
      .post('/api/advantages/add')
      .send({ title: '200+', description: 'тестовое' });

    const itemId = addResponse.body.item.id;

    const deleteResponse = await request(app)
      .delete(`/api/advantages/delete/${itemId}`);

    expect(deleteResponse.statusCode).toBe(200);
    expect(deleteResponse.body.success).toBe(true);

    const data = readData();
    expect(data.advantages.items.length).toBe(0);
  });

  // ===== ТЕСТ 4: POST /api/team/add =====
  test('POST /api/team/add - должен добавить нового сотрудника', async () => {
    const newMember = {
      name: 'Иван Петров',
      position: 'Разработчик',
      photo: '/images/ivan.png'
    };

    const response = await request(app)
      .post('/api/team/add')
      .send(newMember);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.item.name).toBe('Иван Петров');

    const data = readData();
    expect(data.team.members.length).toBe(1);
    expect(data.team.members[0].name).toBe('Иван Петров');
  });

  // ===== ТЕСТ 5: DELETE /api/team/delete/:id =====
  test('DELETE /api/team/delete/:id - должен удалить сотрудника', async () => {
    const addResponse = await request(app)
      .post('/api/team/add')
      .send({ name: 'Петр Иванов', position: 'Тестировщик' });

    const memberId = addResponse.body.item.id;

    const deleteResponse = await request(app)
      .delete(`/api/team/delete/${memberId}`);

    expect(deleteResponse.statusCode).toBe(200);
    expect(deleteResponse.body.success).toBe(true);

    const data = readData();
    expect(data.team.members.length).toBe(0);
  });

  // ===== ТЕСТ 6: POST /api/vacancies/add =====
  test('POST /api/vacancies/add - должен добавить новую вакансию', async () => {
    const newVacancy = {
      title: 'Frontend Developer',
      format: 'удаленно',
      url: 'https://hh.ru/vacancy/123'
    };

    const response = await request(app)
      .post('/api/vacancies/add')
      .send(newVacancy);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.item.title).toBe('Frontend Developer');

    const data = readData();
    expect(data.vacancies.items.length).toBe(1);
    expect(data.vacancies.items[0].title).toBe('Frontend Developer');
  });

  // ===== ТЕСТ 7: DELETE /api/vacancies/delete/:id =====
  test('DELETE /api/vacancies/delete/:id - должен удалить вакансию', async () => {
    const addResponse = await request(app)
      .post('/api/vacancies/add')
      .send({ title: 'Backend Developer', format: 'офис', url: 'https://hh.ru/456' });

    const vacancyId = addResponse.body.item.id;

    const deleteResponse = await request(app)
      .delete(`/api/vacancies/delete/${vacancyId}`);

    expect(deleteResponse.statusCode).toBe(200);
    expect(deleteResponse.body.success).toBe(true);

    const data = readData();
    expect(data.vacancies.items.length).toBe(0);
  });

  // ===== ТЕСТ 8: граничный случай — пустые поля =====
  test('POST /api/advantages/add - должен обрабатывать пустые поля', async () => {
    const response = await request(app)
      .post('/api/advantages/add')
      .send({ title: '', description: '' });

    expect(response.statusCode).toBe(200);
    expect(response.body.item.title).toBe('');
    expect(response.body.item.description).toBe('');
  });

  // ===== ТЕСТ 9: удаление несуществующего элемента =====
  test('DELETE /api/advantages/delete/999 - должен вернуть success: true (элемент не найден)', async () => {
    const response = await request(app)
      .delete('/api/advantages/delete/999');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

});