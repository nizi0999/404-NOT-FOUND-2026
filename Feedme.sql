-- Feedme demo. Run once in a blank SQLite database.
PRAGMA foreign_keys = ON;
BEGIN;
CREATE TABLE pantry (
 id INTEGER PRIMARY KEY,
 food TEXT NOT NULL COLLATE NOCASE,
 quantity REAL NOT NULL CHECK(quantity>0),
 unit TEXT NOT NULL,
 expiry_date TEXT NOT NULL,
 status TEXT DEFAULT 'Available' CHECK(status IN ('Available','Used','Wasted'))
);
CREATE TABLE recipes (
 id INTEGER PRIMARY KEY,
 name TEXT NOT NULL UNIQUE,
 minutes INTEGER NOT NULL,
 method TEXT NOT NULL
);
CREATE TABLE ingredients (
 recipe_id INTEGER REFERENCES recipes(id),
 food TEXT NOT NULL COLLATE NOCASE,
 per_person REAL NOT NULL,
 unit TEXT NOT NULL,
 PRIMARY KEY(recipe_id,food)
);
INSERT INTO pantry(food,quantity,unit,expiry_date) VALUES
 ('Spinach',150,'g',date('now')),
 ('Milk',1000,'ml',date('now','+1 day')),
 ('Tomato',250,'g',date('now','+2 days')),
 ('Egg',6,'each',date('now','+3 days')),
 ('Banana',3,'each',date('now','+5 days')),
 ('Oats',400,'g',date('now','+60 days'));

INSERT INTO recipes VALUES (1, 'Spinach & tomato omelette', 10, 'Halve the cherry tomatoes, wash the spinach and pat the leaves dry. Beat the eggs in a bowl until the yolks and whites blend. Warm a non-stick frying pan over medium heat. Cook the tomatoes cut side down for 2 minutes. Add the spinach and stir until it wilts. Let excess moisture evaporate before pouring in the eggs. Tilt the pan so the egg reaches the edges. Turn the heat down and cover for 2–3 minutes, until the centre is set. Fold in half and slide onto a plate. Cook one omelette at a time.');
INSERT INTO ingredients VALUES (1, 'spinach', 40, 'g');
INSERT INTO ingredients VALUES (1, 'tomato', 80, 'g');
INSERT INTO ingredients VALUES (1, 'egg', 2, 'each');

INSERT INTO recipes VALUES (2, 'Tomato & spinach pasta', 20, 'Boil the pasta according to the packet. While it cooks, chop the tomatoes and grate the cheese. Reserve a mug of pasta water, then drain. Put the tomatoes and two spoonfuls of that water in the warm pot. Simmer for about 4 minutes, crushing the tomatoes with a spoon. Add spinach and toss until wilted. Return the pasta, remove from the heat and stir in the cheddar. Loosen with pasta water a spoonful at a time until the sauce coats the pasta.');
INSERT INTO ingredients VALUES (2, 'tomato', 100, 'g');
INSERT INTO ingredients VALUES (2, 'spinach', 40, 'g');
INSERT INTO ingredients VALUES (2, 'pasta', 90, 'g');
INSERT INTO ingredients VALUES (2, 'cheddar', 20, 'g');

INSERT INTO recipes VALUES (3, 'Banana porridge', 8, 'Peel the banana. Slice half into rounds and mash the other half with a fork. Stir the oats, milk and mashed banana together in a small saucepan. Bring to a gentle simmer over medium heat. Reduce the heat and stir for 4–5 minutes, scraping the bottom of the pan to stop the oats sticking. Take off the heat and rest for a minute. Thin with a splash of water if needed, then top with the banana rounds.');
INSERT INTO ingredients VALUES (3, 'banana', 1, 'each');
INSERT INTO ingredients VALUES (3, 'oats', 45, 'g');
INSERT INTO ingredients VALUES (3, 'milk', 200, 'ml');

INSERT INTO recipes VALUES (4, 'Apple yoghurt bowl', 5, 'Wash and core the apple. Grate half into a bowl and cut the rest into small cubes. Mix the grated apple and its juice with the yoghurt. Stir in half the oats. Let the mixture stand for 2 minutes to soften. Divide into bowls and add the diced apple and remaining oats for crunch.');
INSERT INTO ingredients VALUES (4, 'apple', 1, 'each');
INSERT INTO ingredients VALUES (4, 'yoghurt', 150, 'g');
INSERT INTO ingredients VALUES (4, 'oats', 30, 'g');

INSERT INTO recipes VALUES (5, 'Bread omelette', 10, 'Whisk the eggs in a shallow bowl wide enough to fit the bread. Cut thick slices in half if needed. Heat the oil in a frying pan over medium heat. Dip the bread briefly on both sides in the beaten egg. Lay the slices flat in the pan without overlapping. Pour any remaining egg around the bread. Cook for 2–3 minutes per side, until golden and set all the way through. Cut into triangles and serve warm.');
INSERT INTO ingredients VALUES (5, 'bread', 2, 'slices');
INSERT INTO ingredients VALUES (5, 'egg', 2, 'each');
INSERT INTO ingredients VALUES (5, 'oil', 1, 'tsp');

INSERT INTO recipes VALUES (6, 'Banana pancakes', 15, 'Mash a very ripe banana to a smooth purée. Beat in the eggs and baking powder. Brush a non-stick pan with oil and heat on medium-low. Use two tablespoons of batter per pancake so they are easy to turn. Cook until bubbles appear and the edges hold their shape, about 2 minutes. Flip gently and cook until the centre sets. Repeat with the remaining batter, stirring it between batches. Stack and serve warm.');
INSERT INTO ingredients VALUES (6, 'banana', 1, 'each');
INSERT INTO ingredients VALUES (6, 'egg', 2, 'each');
INSERT INTO ingredients VALUES (6, 'baking powder', 0.25, 'tsp');
INSERT INTO ingredients VALUES (6, 'oil', 1, 'tsp');

INSERT INTO recipes VALUES (7, 'Shakshuka', 25, 'Dice the onion, crush the garlic and roughly chop the tomatoes. Warm the oil in a frying pan with a lid. Soften the onion for 5 minutes. Stir in the garlic for 30 seconds, then add the tomatoes. Simmer uncovered for about 10 minutes. Crush the tomatoes until the sauce is thick enough to hold a small hollow. Make one hollow per egg. Crack an egg into each, cover and cook gently until the eggs are set. Spoon the sauce around each egg to serve.');
INSERT INTO ingredients VALUES (7, 'tomato', 250, 'g');
INSERT INTO ingredients VALUES (7, 'onion', 0.5, 'each');
INSERT INTO ingredients VALUES (7, 'garlic', 1, 'clove');
INSERT INTO ingredients VALUES (7, 'egg', 2, 'each');
INSERT INTO ingredients VALUES (7, 'olive oil', 1, 'tsp');

INSERT INTO recipes VALUES (8, 'Creamy tomato soup', 25, 'Finely dice the onion and roughly chop the tomatoes. Prepare the vegetable stock according to its packet. Heat the oil in a deep saucepan and soften the onion over medium heat for 5 minutes. Add tomatoes and prepared stock. Simmer for 15 minutes, stirring occasionally, until the tomatoes collapse. Remove from the heat and mash or use a stick blender. Stir in the milk and warm gently without boiling.');
INSERT INTO ingredients VALUES (8, 'tomato', 250, 'g');
INSERT INTO ingredients VALUES (8, 'onion', 0.5, 'each');
INSERT INTO ingredients VALUES (8, 'milk', 50, 'ml');
INSERT INTO ingredients VALUES (8, 'vegetable stock', 150, 'ml');
INSERT INTO ingredients VALUES (8, 'olive oil', 1, 'tsp');

INSERT INTO recipes VALUES (9, 'Chocolate avocado mousse', 10, 'Scoop the flesh of a soft avocado into a bowl. Add peeled ripe banana and mash with a fork. Sift the cocoa powder over the fruit, then stir from the edges into the centre to avoid dry pockets. Beat in honey. If the mixture is too stiff, add water a teaspoon at a time until glossy and smooth. Divide into small glasses. Serve immediately or chill for a firmer texture.');
INSERT INTO ingredients VALUES (9, 'avocado', 0.5, 'each');
INSERT INTO ingredients VALUES (9, 'banana', 0.5, 'each');
INSERT INTO ingredients VALUES (9, 'cocoa', 1, 'tbsp');
INSERT INTO ingredients VALUES (9, 'honey', 1, 'tsp');

INSERT INTO recipes VALUES (10, 'Tahini lentils', 15, 'Use ready-cooked lentils. Drain and rinse them. Slice the onion thinly and squeeze the lemon. Warm the oil in a frying pan. Fry the onion over medium heat for 6–8 minutes until golden at the edges. Whisk the tahini with lemon juice. Add water one spoonful at a time until it forms a pourable dressing. Stir the lentils into the onion and heat through. Remove from the heat and fold in the dressing just before serving.');
INSERT INTO ingredients VALUES (10, 'cooked lentils', 180, 'g');
INSERT INTO ingredients VALUES (10, 'tahini', 1, 'tbsp');
INSERT INTO ingredients VALUES (10, 'lemon', 0.5, 'each');
INSERT INTO ingredients VALUES (10, 'onion', 0.5, 'each');
INSERT INTO ingredients VALUES (10, 'olive oil', 1, 'tsp');

INSERT INTO recipes VALUES (11, 'Oat pancakes', 15, 'Use fine oats or grind rolled oats to a coarse flour. Stir in the baking powder. Whisk the milk and egg together. Stir into the oats and leave for 5 minutes to thicken. Melt a little butter over medium heat. Spoon small portions into the pan, leaving room to spread. When the edges look dry, flip and cook the other side until the centre is set. Repeat with the remaining batter.');
INSERT INTO ingredients VALUES (11, 'oats', 50, 'g');
INSERT INTO ingredients VALUES (11, 'milk', 80, 'ml');
INSERT INTO ingredients VALUES (11, 'egg', 1, 'each');
INSERT INTO ingredients VALUES (11, 'baking powder', 0.5, 'tsp');
INSERT INTO ingredients VALUES (11, 'butter', 5, 'g');

INSERT INTO recipes VALUES (12, 'Berry pancakes', 20, 'Rinse and dry the blueberries. Combine the flour and baking powder in a bowl and make a well in the centre. Beat the egg with the milk. Gradually stir the liquid into the flour until no dry patches remain. Heat a lightly oiled pan over medium heat. Pour in small circles of batter and scatter half the berries across them. Flip once bubbles burst on the surface. Cook until golden and set in the middle. Serve with the remaining berries.');
INSERT INTO ingredients VALUES (12, 'flour', 80, 'g');
INSERT INTO ingredients VALUES (12, 'milk', 100, 'ml');
INSERT INTO ingredients VALUES (12, 'egg', 1, 'each');
INSERT INTO ingredients VALUES (12, 'oil', 1, 'tsp');
INSERT INTO ingredients VALUES (12, 'blueberries', 50, 'g');
INSERT INTO ingredients VALUES (12, 'baking powder', 0.5, 'tsp');

CREATE VIEW expiring_soon AS
SELECT food, quantity, unit, expiry_date FROM pantry
WHERE status='Available' AND expiry_date BETWEEN date('now') AND date('now','+3 days')
ORDER BY expiry_date;
COMMIT;

-- Demo 1. Which items need using first?
SELECT * FROM expiring_soon;

-- Demo 2. Which recipes use those foods?
SELECT r.name, r.minutes, COUNT(DISTINCT i.food) AS urgent_ingredients
FROM recipes r JOIN ingredients i ON r.id=i.recipe_id
JOIN expiring_soon e ON i.food=e.food
GROUP BY r.id ORDER BY urgent_ingredients DESC, r.minutes;
