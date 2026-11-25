const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3001;
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Only the publishable key is sent to the browser. Secrets stay in the backend.
app.get('/config', (req, res) => {
  res.set('Cache-Control', 'no-store').json({
    clerkPublishableKey: process.env.CLERK_PUBLISHABLE_KEY || ''
  });
});

app.use(express.static(path.join(__dirname, 'public')));
// Preserve image URLs already stored in the database after moving the images.
app.use('/public', express.static(path.join(__dirname, 'public', 'images')));
app.get(['/', '/recipes'], (req, res) => {
  res.render('index', { title: 'Recipes' });
});
app.get('/create', (req, res) => {
  res.render('create', { title: 'Create a Recipe' });
});
app.get('/recipes/:id', (req, res) => {
  res.render('recipe', { title: 'Recipe', recipeId: req.params.id });
});
app.get('/my-recipes', (req, res) => {
  res.render('my-recipes', { title: 'My Recipes' });
});
app.get('/saved-recipes', (req, res) => {
  res.render('saved-recipes', { title: 'Saved Recipes' });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Recipe frontend listening on ${port}`));
}

module.exports = app;
