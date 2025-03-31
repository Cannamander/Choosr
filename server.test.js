const request = require('supertest');
const app = require('./server'); // Import the Express app

describe('API Endpoints', () => {
  it('GET /api/example should return 200 and expected data', async () => {
    const response = await request(app).get('/api/example');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ key: 'value' });
  });

  it('GET /api/error should handle errors gracefully', async () => {
    const response = await request(app).get('/api/error');
    expect(response.status).toBe(500);
    expect(response.body).toHaveProperty('error');
  });

  it('POST /api/data should return 201 and created data', async () => {
    const newData = { name: 'Test Data' };
    const response = await request(app)
      .post('/api/data')
      .send(newData)
      .set('Accept', 'application/json');
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(newData);
  });
}); 