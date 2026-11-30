// Always use the separate local test database.
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '5433';
process.env.DB_NAME = 'recipe_api_test';
process.env.DB_USER = 'recipe_test';
process.env.DB_PASSWORD = 'recipe_test_password';
process.env.CLERK_AUTHORIZED_PARTIES = 'http://localhost:8080';

// mock authentication
jest.mock('@clerk/express', () => ({
  clerkMiddleware: () => (req, res, next) => next(),

  getAuth: req => ({
    userId: req.get('x-test-user') || null
  }),

  clerkClient: {
    users: {
      getUser: async () => ({
        primaryEmailAddressId: null,
        emailAddresses: []
      })
    }
  }
}));

const request = require('supertest');
const app = require('../../app');
const pool = require('../../db');

jest.setTimeout(15000);

beforeAll(async () => {
  const result = await pool.query('SELECT current_database() AS name');

  if (result.rows[0].name !== 'recipe_api_test') {
    throw new Error('Refusing to run against a non-test database');
  }
});

beforeEach(async () => {
  // remove recipes, sections, ingredients, steps, and bookmarks
  await pool.query(
    'TRUNCATE public.users, public.tags RESTART IDENTITY CASCADE'
  );
});

afterAll(async () => {
  await pool.end();
});

// helper for avoiding creating same recipe
async function createRecipe(user = 'owner', changes = {}) {
  const response = await request(app)
    .post('/api/recipes')
    .set('x-test-user', user)
    .send({
      title: 'Test recipe',
      descript: '',
      credits: '',
      img: '',
      isPrivate: true,
      tag_ids: [],
      sections: [],
      ...changes
    })
    .expect(201);

  return response.body;
}

describe('Recipe routes (INTEGRATION)', () => {
  test('rejects recipe creation when signed out', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .send({ title: 'Test recipe' });

    expect(response.status).toBe(401);
  });

  test('saves and retrieves an incomplete recipe', async () => {
    const sections = [{
      title: '',
      ingredients: [{
        ingredient: 'A pinch of salt',
        amount: '',
        metric: ''
      }],
      steps: [{
        instruction: '',
        img: ''
      }]
    }];

    const recipe = await createRecipe('owner', {
      title: '',
      sections
    });

    const response = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'owner')
      .expect(200);

    expect(response.body).toMatchObject({
      title: '',
      isPrivate: true,
      canDelete: true,
      sections
    });
  });

  test('hides a private recipe from other users', async () => {
    const recipe = await createRecipe();

    const response = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'other-user');

    expect(response.status).toBe(404);
  });

  test('private recipes not shown in public feed', async () => {
    await createRecipe();

    const response = await request(app)
      .get('/api/recipes')
      .expect(200);

    expect(response.body).toEqual([]);
  });

  test('includes private recipes in My Recipes of the owner', async () => {
    const recipe = await createRecipe();

    const response = await request(app)
      .get('/api/my-recipes')
      .set('x-test-user', 'owner')
      .expect(200);

    expect(response.body.map(item => item.id)).toEqual([recipe.id]);
  });

  test('publishes an existing recipe without changing its ID', async () => {
    const recipe = await createRecipe();

    const updated = await request(app)
      .put(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'owner')
      .send({
        title: 'Published recipe',
        isPrivate: false,
        tag_ids: [],
        sections: []
      })
      .expect(200);

    const publicRecipe = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .expect(200);

    expect(updated.body.id).toBe(recipe.id);
    expect(publicRecipe.body.isPrivate).toBe(false);
    expect(publicRecipe.body.canDelete).toBe(false);
  });

  test('prevents another user from editing a recipe', async () => {
    const recipe = await createRecipe();

    const response = await request(app)
      .put(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'other-user')
      .send({
        title: 'Changed by another user',
        isPrivate: false,
        sections: []
      });

    expect(response.status).toBe(404);
  });

  test('prevents other regular user from deleting a recipe', async () => {
    const recipe = await createRecipe('owner', { isPrivate: false });

    const visibleRecipe = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'other-user')
      .expect(200);
    expect(visibleRecipe.body.canDelete).toBe(false);

    const response = await request(app)
      .delete(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'other-user');

    expect(response.status).toBe(404);

    await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'owner')
      .expect(200);
  });

  test('allows owner to delete recipe', async () => {
    const recipe = await createRecipe();

    await request(app)
      .delete(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'owner')
      .expect(204);

    await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'owner')
      .expect(404);
  });

  test('rejects recipe deletion when signed out', async () => {
    // Arrange
    const recipe = await createRecipe('owner', { isPrivate: false });

    // Act
    const response = await request(app).delete(`/api/recipes/${recipe.id}`);

    // Assert
    expect(response.status).toBe(401);
  });

  test('allows admin to delete other user recipes', async () => {
    const recipe = await createRecipe();

    // create admin database user
    await request(app)
      .post('/api/users')
      .set('x-test-user', 'admin')
      .expect(200);

    // test setup assigns the admin role
    await pool.query(
      "UPDATE public.users SET userType = 'Admin' WHERE clerk_id = $1",
      ['admin']
    );

    // Admins can open a private recipe page and see its delete option.
    const adminRecipe = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'admin')
      .expect(200);
    expect(adminRecipe.body).toMatchObject({ isPrivate: true, canDelete: true });

    await request(app)
      .delete(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'admin')
      .expect(204);
  });

  test('keep saves when a recipe is edited', async () => {
    const recipe = await createRecipe('owner', { isPrivate: false });

    await request(app)
      .post('/api/saved-recipes')
      .set('x-test-user', 'reader')
      .send({ recipe_id: recipe.id })
      .expect(201);

    await request(app)
      .put(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'owner')
      .send({
        title: 'Updated recipe',
        isPrivate: false,
        sections: []
      })
      .expect(200);

    const response = await request(app)
      .get('/api/saved-recipes')
      .set('x-test-user', 'reader')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({
      id: recipe.id,
      title: 'Updated recipe'
    });
  });

  test('removing save does not delete the recipe', async () => {
    const recipe = await createRecipe('owner', { isPrivate: false });

    await request(app)
      .post('/api/saved-recipes')
      .set('x-test-user', 'reader')
      .send({ recipe_id: recipe.id })
      .expect(201);

    await request(app)
      .delete(`/api/saved-recipes/${recipe.id}`)
      .set('x-test-user', 'reader')
      .expect(204);

    const saved = await request(app)
      .get('/api/saved-recipes')
      .set('x-test-user', 'reader')
      .expect(200);

    expect(saved.body).toEqual([]);

    await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .expect(200);
  });

  test('reports saved status for the current user on every recipe page', async () => {
    const recipe = await createRecipe('owner', { isPrivate: false });

    await request(app)
      .post('/api/saved-recipes')
      .set('x-test-user', 'reader')
      .send({ recipe_id: recipe.id })
      .expect(201);

    const visitorFeed = await request(app).get('/api/recipes').expect(200);
    expect(visitorFeed.body[0]).toMatchObject({ isSaved: false, save_count: 1 });

    const readerFeed = await request(app)
      .get('/api/recipes')
      .set('x-test-user', 'reader')
      .expect(200);
    expect(readerFeed.body[0].isSaved).toBe(true);

    const readerRecipe = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'reader')
      .expect(200);
    expect(readerRecipe.body.isSaved).toBe(true);

    const saved = await request(app)
      .get('/api/saved-recipes')
      .set('x-test-user', 'reader')
      .expect(200);
    expect(saved.body[0].isSaved).toBe(true);

    const ownRecipes = await request(app)
      .get('/api/my-recipes')
      .set('x-test-user', 'owner')
      .expect(200);
    expect(ownRecipes.body[0].isSaved).toBe(false);

    await request(app)
      .delete(`/api/saved-recipes/${recipe.id}`)
      .set('x-test-user', 'reader')
      .expect(204);

    const unsaved = await request(app)
      .get(`/api/recipes/${recipe.id}`)
      .set('x-test-user', 'reader')
      .expect(200);
    expect(unsaved.body).toMatchObject({ isSaved: false, save_count: 0 });
  });

  test('only the owner can save and list a private recipe', async () => {
    const recipe = await createRecipe();

    await request(app)
      .post('/api/saved-recipes')
      .set('x-test-user', 'other-user')
      .send({ recipe_id: recipe.id })
      .expect(404);

    await request(app)
      .post('/api/saved-recipes')
      .set('x-test-user', 'owner')
      .send({ recipe_id: recipe.id })
      .expect(201);

    const saved = await request(app)
      .get('/api/saved-recipes')
      .set('x-test-user', 'owner')
      .expect(200);
    expect(saved.body).toHaveLength(1);
    expect(saved.body[0]).toMatchObject({ id: recipe.id, isSaved: true, isPrivate: true });

    const ownRecipes = await request(app)
      .get('/api/my-recipes')
      .set('x-test-user', 'owner')
      .expect(200);
    expect(ownRecipes.body[0].isSaved).toBe(true);

    const othersSaved = await request(app)
      .get('/api/saved-recipes')
      .set('x-test-user', 'other-user')
      .expect(200);
    expect(othersSaved.body).toEqual([]);

    const publicFeed = await request(app).get('/api/recipes').expect(200);
    expect(publicFeed.body).toEqual([]);
  });

  test('rejects saving a recipe when signed out', async () => {
    const recipe = await createRecipe('owner', { isPrivate: false });

    await request(app)
      .post('/api/saved-recipes')
      .send({ recipe_id: recipe.id })
      .expect(401);
  });

  test('paginates recipes without repeating the first page', async () => {
    const first = await createRecipe('owner', {
      title: 'First',
      isPrivate: false
    });

    const second = await createRecipe('owner', {
      title: 'Second',
      isPrivate: false
    });

    const page1 = await request(app)
      .get('/api/recipes?page=1&perpage=1&sort_by=createdAt&order=ASC')
      .expect(200);

    const page2 = await request(app)
      .get('/api/recipes?page=2&perpage=1&sort_by=createdAt&order=ASC')
      .expect(200);

    expect(page1.body.map(item => item.id)).toEqual([first.id]);
    expect(page2.body.map(item => item.id)).toEqual([second.id]);
  });

  test('rejects invalid page number', async () => {
    const response = await request(app)
      .get('/api/recipes?page=0');

    expect(response.status).toBe(400);
  });

  test('treat percent sign in search as literal text', async () => {
    const matching = await createRecipe('owner', {
      title: '100% chocolate',
      isPrivate: false
    });

    await createRecipe('owner', {
      title: 'Plain bread',
      isPrivate: false
    });

    const response = await request(app)
      .get('/api/recipes')
      .query({ search: '%' })
      .expect(200);

    expect(response.body.map(item => item.id)).toEqual([matching.id]);
  });

  test('reject string instead of a boolean for isPrivate', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .set('x-test-user', 'owner')
      .send({
        title: 'Test recipe',
        isPrivate: 'false'
      });

    expect(response.status).toBe(400);
  });
});
