
const request = require('supertest');
const app = require('../server'); // server.js should export app or adjust accordingly

describe('Support API', ()=>{
  it('POST /api/support/ticket should create ticket', async ()=>{
    const res = await request('http://localhost:5000').post('/api/support/ticket').send({ email:'test@example.com', message:'help' });
    expect([200,201]).toContain(res.statusCode);
  });
});
