-- ============================================================
--  Recipe API Seed
--  Run AFTER schema.sql
-- ============================================================

BEGIN;
--  ^^^^^ Wrap everything in one transaction. If any insert
--        fails, the whole thing rolls back and you get a
--        clean, consistent database not a half-seeded one.

-- ------------------------------------------------------------
-- Start clean, but don't drop the tables.
-- TRUNCATE empties them; RESTART IDENTITY resets the id
-- counters back to 1; CASCADE handles the foreign keys.
-- ------------------------------------------------------------
TRUNCATE public.users, public.saved_recipes, public.recipe_tags, public.tags, public.recipes, public.sections, public.ingredients, public.steps RESTART IDENTITY CASCADE;

-- ------------------------------------------------------------
-- Instructors  (explicit ids so we can reference them below)
-- ------------------------------------------------------------
INSERT INTO tags (tag) VALUES
  ('BAKING'),
  ('COOKING'),
  ('VEGAN'),
  ('VEGETARIAN'),
  ('GLUTEN FREE'),
  ('BEGINNER'),
  ('EXPERT');

-- ------------------------------------------------------------
-- Courses
-- Note the last one has instructor_id = NULL (deliberately unassigned)
-- ------------------------------------------------------------
INSERT INTO users (clerk_id, email, username, userType) VALUES
  ('user_3MDCjlstQVPwvTvRnXRtcr3rFYe','begley.bryan3@gmail.com', 'Bryan', 'Admin'),
  ('user_3MiTbYo7GsJrflwUehpgHd0pdNc', 'redwanad7@gmail.com', 'Redwan', 'Admin');

-- ------------------------------------------------------------
-- Students
-- ------------------------------------------------------------
INSERT INTO recipes (userId, title, descript,credits,isPrivate,img) VALUES
  (1, 'Chocolate Chip Cookies', 'This is the best chocolate chip cookie recipe ever - with over 14,000 5-star reviews as proof! 
  Made with simple ingredients and no chilling, theyre a straightforward, amazingly delicious, doughy yet still fully cooked, chocolate chip cookie that turns out perfectly every single time!',
   'Laura Sandford',FALSE,'/images/placeholder.png'),
  (1, 'Lemon-Pepper Chicken Breasts',
  'This beginner-friendly chicken recipe uses both store-bought lemon-pepper seasoning and fresh lemon for fast weeknight flavor. 
  The lemon pepper does much of the work here, adding acidity, salt and mild heat to the chicken, 
  while the fresh lemon juice adds the perfect hit of brightness to the buttery, garlicky pan sauce. 
  Serve the chicken right out of the skillet, or transfer the breasts to a plate and drizzle every last drop of the butter-lemon sauce on top. 
  Serve with rice and a simple green vegetable, such as roasted broccoli or sautéed green beans.',
  'Lidey Heuck', FALSE, '/images/placeholder.png'),
  (1,'Macarons','My French Macaron Recipe makes perfect sandwich cookies with crisp almond shells, 
  chewy centers, and a French buttercream filling. I tested this recipe over 16 times to include a fix for every way a batch can fail!',
  'John Kanell',FALSE,'/images/placeholder.png'),
  (2,'Beef Tacos',
    'Delicious homemade beef tacos filled with seasoned ground beef, fresh lettuce, tomatoes, and shredded cheese. Prep time: 10 minutes. Cook time: 15 minutes. Servings: 2.',
    '',FALSE,'/images/BeefTaco.jpg'),
  (2,'Classic Grilled Cheese',
    'Golden, crispy bread filled with melted cheese. A quick and delicious meal that''s easy to make at home. Prep time: 3 minutes. Cook time: 7 minutes. Servings: 1.',
    '',FALSE,'/images/GrilledCheese.jpg'),
  (2,'Egg & Cheese Sandwich',
    'A warm and delicious breakfast sandwich made with eggs, melted cheese, and toasted bread. Prep time: 3 minutes. Cook time: 7 minutes. Servings: 1.',
    '',FALSE,'/images/EggSandwhich.jpg');

-- ------------------------------------------------------------
-- Enrollments — the junction table
-- Each row is one (student, course) pair with an optional grade.
-- ------------------------------------------------------------
INSERT INTO sections (recipeId, title) VALUES
  (1,''),
  (2,''),
  (3,'For the Cookie'),
  (3,'For the Filling'),
  (4, ''),
  (5, ''),
  (6, '');

INSERT INTO ingredients (sectionId, ingredient, amount, metric) VALUES
  --Chocolate Chip Cookies--
  (1,'Salted Butter', '1', 'Cup'),
  (1,'Granulated Sugar', '1', 'Cup'),
  (1,'Light Brown Sugar(Packed)', '1', 'Cup'),
  (1,'Pure Vanilla Extract', '2', 'Teaspoons'),
  (1,'Large Eggs', '2', ''),
  (1,'All-Purpose Flour', '3', 'Cups'),
  (1,'Baking Soda', '1', 'Teaspoon'),
  (1,'Baking Powder', '1/2', 'Teaspoon'),
  (1,'Fine Sea Salt', '1', 'Teaspoon'),
  (1,'Semisweet Chocolate Chips', '2', 'Cups'),
  --Lemon-Pepper Chicken--
  (2,'Large Boneless, Skinless Chicken Breasts','2','Large(12 Ounce)'),
  (2,'All-Purpose Flour','3','Tablespoons'),
  (2,'Lemon-Pepper Seasoning','1','Tablespoon'),
  (2,'Canola or Avocado Oil','2','Tablespoons'),
  (2,'Unsalted Butter','3','Tablespoons'),
  (2,'Garlic Clove(Minced)','1','Large'),
  (2,'Lemon Juice','3','Tablespoons'),
  (2,'Chopped Parsley','',''),
  --Macarons--
  (3,'Blanched Almond Flour','168','Grams'),
  (3,'Powdered Sugar','120','Grams'),
  (3,'Egg Whites','100','Grams'),
  (3,'Cream of Tartar','1/4','Teaspoon'),
  (3,'Vanilla Extract','1','Teaspoon'),
  (3,'Food Coloring','1-2','Drops'),
  (4,'Unsalted Butter','1','Cup'),
  (4,'Egg Yolks','5','Large'),
  (4,'Granulated Sugar','1/2','Cup'),
  (4,'Vanilla Extract','1','Teaspoon'),
  (4,'Water','3','Tablespoons'),
  (4,'Pinch of Salt','',''),
    -- Beef Tacos--
  (5, 'Ground beef', '1/2', 'lb'),
  (5, 'Taco shells', '4', ''),
  (5, 'Shredded cheese', '1/2', 'cup'),
  (5, 'Chopped lettuce', '1/2', 'cup'),
  (5, 'Small tomato, diced', '1', ''),
  (5, 'Taco seasoning', '1', 'tablespoon'),
  (5, 'Water', '1/4', 'cup'),

  -- Classic Grilled Cheese--
  (6, 'Bread', '2', 'slices'),
  (6, 'Cheddar cheese', '2', 'slices'),
  (6, 'Butter', '1', 'tablespoon'),
  (6, 'Sliced tomato (optional)', '', ''),

  -- Egg & Cheese Sandwich--
  (7, 'Large egg', '1', ''),
  (7, 'Bread', '2', 'slices'),
  (7, 'Cheddar cheese', '1', 'slice'),
  (7, 'Butter', '1', 'teaspoon'),
  (7, 'Salt and pepper to taste', '', '');


INSERT INTO public.steps (sectionId, instruction, step_number, img) VALUES
  (1,'Preheat oven to 375 degrees Fahrenheit (190 degrees Celsius). Line three baking sheets with parchment paper and set aside.', 1, '/images/placeholder.png'),
  (1,'In a medium bowl mix flour, baking soda, baking powder and salt. Set aside.', 2, '/images/placeholder.png'),
  (1,'Cream the butter, light brown sugar and granulated sugar together on medium-high speed for 1 minute.', 3, '/images/placeholder.png'),
  (1,'Add the eggs and vanilla and beat on medium-high speed for an additional 1 minute. The mixture should be light and fluffy.', 4, '/images/placeholder.png'),
  (1,'Add the dry ingredients and beat on medium speed until just incorporated.', 5, '/images/placeholder.png'),
  (1,'Stir in the chocolate chips until evenly distributed throughout the dough.', 6, '/images/placeholder.png'),
  (1,'Roll 2-3 Tablespoons (depending on how large you like your cookies) of dough at a time into balls and place them evenly spaced on your prepared cookie sheets. (Note: with 2 Tablespoon cookie scoop, the cookie dough balls weigh 40-45 grams each).', 7, '/images/placeholder.png'),
  (1,'Bake in preheated oven for approximately 8-10 minutes. Take them out when they are just barely starting to turn brown.', 8, '/images/placeholder.png'),
  (1,'Let them sit on the baking pan for 5 minutes before transferring to cooling rack to continue cooling. ', 9, '/images/placeholder.png'),
  (2,'Cut the chicken breasts in half horizontally and place them on a large plate.',1,'/images/placeholder.png'),
  (2,'Combine the flour and lemon-pepper seasoning in a small bowl and mix with a fork. Sprinkle the mixture evenly over the chicken breasts, turning to coat all sides and patting to adhere.',2,'/images/placeholder.png'),
  (2,'Heat a large (12-inch) pan over medium-high. Add the oil and, working in batches, cook the chicken breasts for 3 to 4 minutes on each side, until browned and cooked through. (Add more oil if necessary. If the oil begins smoking at any point, turn down the heat.) Transfer the chicken breasts to a plate, and drain and discard any remaining oil.',3,'/images/placeholder.png'),
  (2,'Add the butter and garlic to the pan, and stir over medium-low heat for 30 seconds to 1 minute, until the garlic is just starting to take on color. Add the lemon juice (careful, it may splatter) and cook for another 30 seconds, until the sauce is slightly reduced.',4,'/images/placeholder.png'),
  (2,'Off the heat, return the chicken breasts to the pan, turning to coat them in the sauce. Garnish with parsley and serve hot. Store leftover chicken in a sealed container in the refrigerator for up to 3 days.',5,'/images/placeholder.png'),
  (3,'Line two baking sheets with parchment paper or silicone baking mats, and set aside.',1,'/images/placeholder.png'),
  (3,'In a medium bowl, sift in the powdered sugar and almond flour (be sure not to press the mixture through the sieve just let it fall through). Transfer to the workbowl of a food processor and pulse for 20 seconds. Stop, scrape down the sides, and pulse for another 10 seconds. Sift the almond flour mixture again into the same medium bowl, and set aside.',2,'/images/placeholder.png'),
  (3,'To a large clean bowl or the bowl of your stand mixer fitted with a whisk attachment add the egg whites. Mix on medium speed for 30 seconds until they begin to foam. Add in the cream of tartar and continue mixing on medium speed.',3,'/images/placeholder.png'),
  (3,'While mixing, gradually add in the granulated sugar 1 tablespoon at a time, occasionally scraping down the sides to remove any sugar build up around the bowl. Add in the vanilla and the food coloring, if desired. Continue to mix until stiff peaks form, about 6 minutes.',4,'/images/placeholder.png'),
  (3,'Using a spatula, gently fold in the almond flour mixture in 3 batches. Once fully incorporated, gently press the mixture with your spatula against the side of the bowl to remove any large air bubbles (this stage is called macronage).',5,'/images/placeholder.png'),
  (3,'The mixture is ready when it is able to fall off the spatula keeping its shape in a figure eight. Transfer to a piping bag fitted with a medium round tip (I used Wilton 1A).',6,'/images/placeholder.png'),
  (3,'To all corners of your baking sheet add a drop of the mixture, this will act as glue to keep your parchment paper down. Pipe one inch dollops onto the baking sheet, spacing them about 2 inches apart.',7,'/images/placeholder.png'),
  (3,'Gently tap the pan on the counter to release any air bubbles. (You can also pop any remaining large air bubbles with a toothpick). Allow the pan to rest for 40 minutes before baking. They will be dry to the touch and appear less glossy.',8,'/images/placeholder.png'),
  (3,'Towards the end of your rest time preheat the oven to 270ºF. Bake for 18-20 minutes, rotating the pan 180º after 8 minutes. Allow to cool completely on the baking sheet before removing.',9,'/images/placeholder.png'),
  (4,'In a medium saucepan combine the sugar and water. Heat on low while stirring until the sugar is dissolved. Once dissolved, increase the heat to medium high and bring to a boil.',1,'/images/placeholder.png'),
  (4,'While the sugar syrup cooks, in the bowl of your stand mixer fitted with a whisk attachment, add the egg yolks, beat until thickened and foamy.',2,'/images/placeholder.png'),
  (4,'Continue cooking the sugar syrup until it reaches 240ºF. Immediately remove from heat, with the mixer running slowly drizzle the syrup into the yolks. Continue mixing until the bowl is no longer warm to the touch, about 5 minutes.',3,'/images/placeholder.png'),
  (4,'While mixing on medium low speed add the butter in one tablespoon at a time making sure it is completely incorporated before adding the next. Add the vanilla and salt and continue mixing until it is smooth and creamy for about 5-6 minutes. If desired add in a few drops of food coloring and mix until well combined.',4,'/images/placeholder.png'),
  (4,'Place your filling into a piping bag fitted with a small round tip (I used Ateco #10). Pipe onto the bottom side of half the cookies. Place an unfrosted cookie on top creating a sandwich. Keep in the refrigerator for 1-3 days to age them. This allows the filling to soften the inside of the shells.',5,'/images/placeholder.png'),
  (5,'Prepare the Ingredients: Wash the lettuce and tomato. Chop the lettuce into small pieces and dice the tomato. Set them aside with the shredded cheese.',1,NULL),
  (5,'Cook the Ground Beef: Place a frying pan over medium heat. Add the ground beef and break it into small pieces using a spatula. Cook for about 7-10 minutes, stirring occasionally, until the beef reaches 160°F (71°C).',2,NULL),
  (5,'Add Taco Seasoning: Carefully drain any excess grease. Add the taco seasoning and 1/4 cup of water to the pan. Stir everything together and simmer for 2-3 minutes until the sauce thickens.',3,NULL),
  (5,'Warm the Taco Shells: Warm your taco shells according to the package instructions.',4,NULL),
  (5,'Assemble the Tacos: Divide the cooked beef evenly between the four taco shells. Add shredded cheese, chopped lettuce, and diced tomatoes.',5,NULL),
  (5,'Serve and Enjoy: Serve your tacos while warm. You can also add salsa, sour cream, or your favorite toppings for extra flavor.',6,NULL),
  (6,'Prepare the Bread: Place two slices of bread on a plate or cutting board. Spread softened butter evenly on one side of each slice.',1,NULL),
  (6,'Add the Cheese: Place the cheese between the bread slices, keeping the buttered sides facing outward.',2,NULL),
  (6,'Heat the Pan: Place a nonstick skillet over medium-low heat. Allow it to warm up before adding the sandwich.',3,NULL),
  (6,'Cook the First Side: Place the sandwich in the pan. Cook for about 3-4 minutes until the bottom becomes golden brown.',4,NULL),
  (6,'Flip the Sandwich: Carefully flip the sandwich using a spatula. Cook for another 3 minutes until the other side is golden and the cheese has melted.',5,NULL),
  (6,'Serve and Enjoy: Remove the sandwich from the pan. Let it cool briefly, cut it in half, and enjoy!',6,NULL),
  (7,'Prepare the Ingredients: Gather your egg, bread, cheese, butter, salt, and pepper.',1,NULL),
  (7,'Heat the Pan: Place a nonstick frying pan over medium-low heat. Add the butter and allow it to melt.',2,NULL),
  (7,'Cook the Egg: Crack the egg into the pan. Season with salt and pepper. Cook for about 3-4 minutes, flipping if needed, until the egg is fully cooked.',3,NULL),
  (7,'Add the Cheese: Place the cheese on top of the cooked egg and allow it to melt slightly.',4,NULL),
  (7,'Toast the Bread: Toast both slices of bread using a toaster or frying pan until lightly golden.',5,NULL),
  (7,'Assemble the Sandwich: Place the egg and melted cheese between the toasted bread slices.',6,NULL),
  (7,'Serve and Enjoy: Cut your sandwich in half and serve warm.',7,NULL);

INSERT INTO public.recipe_tags (tagId,recipeId) VALUES
  (1,1),
  (2,2),
  (6,2),
  (1,3),
  (7,3),
  (2,4),
  (2,5),
  (2,6);

INSERT INTO public.saved_recipes(userId,recipeId) VALUES
  (1,1),
  (1,2),
  (1,3),
  (2,4),
  (2,5),
  (2,6);

-- ------------------------------------------------------------
-- Reset the identity sequences.
--
-- We inserted explicit ids above (1, 2, 3, ...), but the
-- underlying sequences that generate NEW ids are still sitting
-- at 1. Without this reset, the next INSERT without an explicit
-- id would try to reuse id=1 and fail with a duplicate-key error.
--
-- setval(sequence, value) sets the sequence to that value.
-- The next call to nextval() returns value + 1.
-- ------------------------------------------------------------

SELECT setval(pg_get_serial_sequence('public.users', 'id'),
              (SELECT MAX(id) FROM public.users));

SELECT setval(pg_get_serial_sequence('public.tags', 'id'),
              (SELECT MAX(id) FROM public.tags));

SELECT setval(pg_get_serial_sequence('public.recipes', 'id'),
              (SELECT MAX(id) FROM public.recipes));

SELECT setval(pg_get_serial_sequence('public.sections', 'id'),
              (SELECT MAX(id) FROM public.sections));

SELECT setval(pg_get_serial_sequence('public.steps', 'id'),
              (SELECT MAX(id) FROM public.steps));

SELECT setval(pg_get_serial_sequence('public.ingredients', 'id'),
              (SELECT MAX(id) FROM public.ingredients));

SELECT setval(pg_get_serial_sequence('public.recipe_tags', 'id'),
              (SELECT MAX(id) FROM public.recipe_tags));
          
SELECT setval(pg_get_serial_sequence('public.saved_recipes', 'id'),
              (SELECT MAX(id) FROM public.saved_recipes));

COMMIT;
