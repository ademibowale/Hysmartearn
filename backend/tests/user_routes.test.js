const request = require('supertest');
let app;
beforeAll(()=>{ app = require('../server'); });
describe('User routes', ()=>{
  test('GET /api/user/dashboard', async ()=>{
    const res = await request(app).get('/api/user/dashboard');
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBeTruthy();
  }, 10000);
  test('POST /api/user/stake', async ()=>{
    const res = await request(app).post('/api/user/stake').send({ poolId:'usdt', amount:1 });
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBeTruthy();
    expect(res.body.stake).toBeDefined();
  }, 10000);
});