import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('GraphQL API (e2e)', () => {
  let app: INestApplication<App>;

  // small helper: POST a GraphQL operation, optionally with a token
  const gql = (query: string, variables?: Record<string, unknown>, token?: string) => {
    const req = request(app.getHttpServer()).post('/graphql');
    if (token) req.set('Authorization', `Bearer ${token}`);
    return req.send({ query, variables });
  };

  const login = async (email: string) => {
    const res = await gql(
      'mutation($input: LoginInput!) { login(input: $input) { accessToken } }',
      { input: { email, password: 'password123' } },
    );
    return res.body.data.login.accessToken as string;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true })); // same as main.ts
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists seeded posts with authors', async () => {
    const res = await gql('{ posts(take: 5) { totalCount items { title author { name } } } }');
    expect(res.status).toBe(200);
    expect(res.body.errors).toBeUndefined();
    expect(res.body.data.posts.totalCount).toBe(25);
    expect(res.body.data.posts.items).toHaveLength(5);
    expect(res.body.data.posts.items[0].author.name).toBeDefined();
  });

  it('rejects createPost without a token', async () => {
    const res = await gql('mutation { createPost(input: { title: "Nope", content: "Not allowed here" }) { id } }');
    expect(res.body.errors[0].extensions.code).toBe('UNAUTHENTICATED');
  });

  it('validates input', async () => {
    const token = await login('ada@example.com');
    const res = await gql('mutation { createPost(input: { title: "x", content: "short" }) { id } }', {}, token);
    expect(res.body.errors[0].extensions.code).toBe('BAD_REQUEST');
  });

  it('creates a post for the logged-in user', async () => {
    const token = await login('ada@example.com');
    const res = await gql(
      'mutation($input: CreatePostInput!) { createPost(input: $input) { title author { email } } }',
      { input: { title: 'From e2e', content: 'Written by an automated test.' } },
      token,
    );
    expect(res.body.errors).toBeUndefined();
    expect(res.body.data.createPost.author.email).toBe('ada@example.com');
  });

  it('forbids non-admins from listing users', async () => {
    const token = await login('ada@example.com');
    const res = await gql('{ users { id } }', {}, token);
    expect(res.body.errors[0].extensions.code).toBe('FORBIDDEN');
  });
});
