import request from 'supertest';
import { io as ioClient } from 'socket.io-client';
import { app, httpServer, io } from '../src/index.js';

describe('Coding Interview Platform API', () => {
  afterAll((done) => {
    httpServer.close();
    io.close();
    done();
  });

  test('GET /api/health should return ok', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('POST /api/sessions should create new session', async () => {
    const response = await request(app).post('/api/sessions');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('sessionId');
    expect(response.body).toHaveProperty('url');
  });

  test('GET /api/sessions/:sessionId should return session', async () => {
    // Create session first
    const createRes = await request(app).post('/api/sessions');
    const { sessionId } = createRes.body;

    // Get session
    const response = await request(app).get(`/api/sessions/${sessionId}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(sessionId);
    expect(response.body).toHaveProperty('code');
    expect(response.body).toHaveProperty('language');
  });

  test('GET /api/sessions/:sessionId with invalid ID should return 404', async () => {
    const response = await request(app).get('/api/sessions/invalid-id');
    expect(response.status).toBe(404);
  });
});

describe('WebSocket Integration', () => {
  let clientSocket;
  let serverPort;

  beforeAll((done) => {
    serverPort = 3001;
    httpServer.listen(serverPort, done);
  });

  afterAll((done) => {
    if (clientSocket) clientSocket.close();
    httpServer.close();
    io.close();
    done();
  });

  test('Client can connect and join session', (done) => {
    // Create session via API
    request(app)
      .post('/api/sessions')
      .then((res) => {
        const { sessionId } = res.body;

        clientSocket = ioClient(`http://localhost:${serverPort}`);

        clientSocket.on('connect', () => {
          clientSocket.emit('join-session', sessionId);
        });

        clientSocket.on('session-state', (data) => {
          expect(data).toHaveProperty('code');
          expect(data).toHaveProperty('language');
          expect(data).toHaveProperty('users');
          clientSocket.close();
          done();
        });
      });
  });
});
