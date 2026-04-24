-- ============================================
-- 1. 建表
-- ============================================

create table restaurants (
  id text primary key,
  name text not null,
  cuisine text not null,
  price text not null,
  neighborhood text not null,
  rating numeric(3,1) not null,
  reviews int not null default 0,
  bookings_today int not null default 0,
  about text,
  slots text[] default '{}',
  seating_types text[] default '{}',
  badges text[] default '{}'
);

create table menu_items (
  id uuid default gen_random_uuid() primary key,
  restaurant_id text not null references restaurants(id) on delete cascade,
  name text not null,
  description text,
  price text not null,
  sort_order int default 0
);

create table collections (
  id text primary key,
  title text not null,
  subtitle text
);

create table collection_restaurants (
  collection_id text not null references collections(id) on delete cascade,
  restaurant_id text not null references restaurants(id) on delete cascade,
  sort_order int default 0,
  primary key (collection_id, restaurant_id)
);

create table profiles (
  id text primary key,
  name text not null,
  email text not null,
  member_since text not null,
  member_tier text not null,
  total_dines int default 0,
  avatar_initial text not null,
  city text not null
);

create table taste_profiles (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references profiles(id),
  summary text,
  cuisines text[] default '{}',
  vibes text[] default '{}',
  spend text[] default '{}',
  avoids text[] default '{}',
  insights jsonb default '[]',
  updated_at timestamptz default now()
);

create table reservations (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references profiles(id),
  restaurant_id text not null references restaurants(id),
  date timestamptz not null,
  time text not null,
  party_size int not null,
  seating_type text not null,
  created_at timestamptz default now()
);

create table favorites (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references profiles(id),
  restaurant_id text not null references restaurants(id),
  created_at timestamptz default now(),
  unique(user_id, restaurant_id)
);

create table notify_requests (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references profiles(id),
  restaurant_id text not null references restaurants(id),
  date timestamptz not null,
  time text not null,
  party_size int not null,
  created_at timestamptz default now()
);

create table reviews (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references profiles(id),
  restaurant_id text not null references restaurants(id),
  restaurant_name text not null,
  rating int not null check (rating between 1 and 5),
  text text not null,
  dined_on text,
  created_at timestamptz default now()
);

-- ============================================
-- 2. 餐厅种子数据
-- ============================================

insert into restaurants (id, name, cuisine, price, neighborhood, rating, reviews, bookings_today, about, slots, seating_types, badges) values
(
  'carbone', 'Carbone', 'Italian', '$$$$', 'Greenwich Village', 4.8, 2841, 142,
  'An homage to the Italian-American restaurants of mid-century New York. Tableside service, tuxedoed captains, and a vibe that simply cannot be replicated. The spicy rigatoni vodka has become the most-Instagrammed pasta in the city — and rightfully so.',
  array['5:45 PM','6:00 PM','9:30 PM','9:45 PM'],
  array['Indoor','Bar'],
  array['The Hit List']
),
(
  'tatiana', 'Tatiana by Kwame Onwuachi', 'Afro-Caribbean', '$$$', 'Lincoln Square', 4.9, 1620, 98,
  'Chef Kwame Onwuachi''s love letter to the Bronx, served inside Lincoln Center. Every dish tells a story of the African diaspora — jerk chicken bao, suya-spiced lamb, oxtail dumplings — done with precision and heart.',
  array['5:30 PM','6:15 PM','8:00 PM','10:00 PM'],
  array['Indoor','Bar'],
  array['Top Rated']
),
(
  'noda', 'Shion 69 Leonard Street', 'Omakase', '$$$$', 'Tribeca', 5.0, 412, 18,
  'Edomae-style omakase at a 12-seat hinoki counter. Chef Shion Uino sources fish flown daily from Toyosu Market in Tokyo. Each piece is seasoned at the bar — no soy sauce bottle in sight.',
  array['6:00 PM','8:30 PM'],
  array['Counter'],
  array['Notable']
),
(
  'lucali', 'Lucali', 'Pizza', '$$', 'Carroll Gardens', 4.7, 3104, 67,
  'The neighborhood pizzeria that refuses to take shortcuts. Mark Iacono hand-stretches every dough, and the coal-fired oven does the rest. BYOB and candlelit — bring a great bottle and your favorite person.',
  array['5:15 PM','7:45 PM','9:00 PM'],
  array['Indoor'],
  array[]::text[]
),
(
  'westbourne', 'Westbourne', 'American · Rooftop', '$$$', 'SoHo', 4.6, 1188, 55,
  'All-day cafe and rooftop bar in SoHo. Westbourne sources from regenerative farms, composts obsessively, and still makes one of the best margaritas in the city. The rooftop catches the best light in lower Manhattan from 5 to 7 PM.',
  array['5:00 PM','5:45 PM','6:30 PM','8:15 PM','9:45 PM'],
  array['Indoor','Outdoor','Bar'],
  array[]::text[]
),
(
  'keens', 'Keens Steakhouse', 'Steakhouse', '$$$$', 'Midtown', 4.7, 4502, 89,
  'Since 1885. One of the oldest and most storied restaurants in New York City. The ceiling is covered with 50,000 churchwarden pipes. Order the mutton chop — it''s the only one in the city, and it''s extraordinary.',
  array['5:30 PM','7:00 PM','9:15 PM'],
  array['Indoor','Bar'],
  array[]::text[]
),
(
  'casa-enrique', 'Casa Enrique', 'Mexican', '$$', 'Long Island City', 4.8, 982, 41,
  'Chiapaneco home cooking from Chef Cosme Aguilar, the only Michelin-starred Mexican restaurant in NYC. The mole de Mama Cuca takes three days to make and it shows. Worth crossing a borough for.',
  array['5:00 PM','6:00 PM','7:30 PM','10:00 PM'],
  array['Indoor','Outdoor'],
  array[]::text[]
),
(
  'atomix', 'Atomix', 'Korean Tasting', '$$$$', 'NoMad', 5.0, 612, 12,
  'A 14-course progressive Korean tasting menu from Chefs Junghyun and Ellia Park. Each course arrives with a hand-illustrated card explaining the dish''s cultural origin. One of the most thoughtful dining experiences in the world.',
  array['6:00 PM','8:45 PM'],
  array['Counter'],
  array['Top Rated']
);

-- ============================================
-- 3. 菜单种子数据
-- ============================================

insert into menu_items (restaurant_id, name, description, price, sort_order) values
-- Carbone
('carbone', 'Spicy Rigatoni Vodka', 'The dish everyone orders — and no one regrets', '$32', 1),
('carbone', 'Caesar alla ZZ', 'Tableside, with silver cart theatrics', '$24', 2),
('carbone', 'Veal Parmesan', 'Pan-fried, blanketed in mozzarella, serves two', '$68', 3),
('carbone', 'Lobster Fra Diavolo', '1¼ lb Maine lobster, tomato, chili', '$72', 4),
('carbone', 'Bone-in Ribeye', '40-day dry-aged, for two', '$145', 5),
('carbone', 'Lemon Cheesecake', 'No-bake, light, barely sweet', '$18', 6),
('carbone', 'Tiramisu', 'Classic, done perfectly', '$16', 7),
-- Tatiana
('tatiana', 'Oxtail Dumplings', 'Braised oxtail, ginger scallion broth, crispy shallots', '$24', 1),
('tatiana', 'Jerk Chicken Bao', 'Scotch bonnet, pickled papaya, charred pineapple', '$19', 2),
('tatiana', 'Suya-Spiced Lamb Chops', 'West African peanut spice crust, cucumber raita', '$48', 3),
('tatiana', 'Ackee & Salt Cod Fritters', 'Peppa sauce, pickled escallion', '$18', 4),
('tatiana', 'Jollof Rice', 'Party rice, smoked tomato base, crispy bottom', '$14', 5),
('tatiana', 'Rum Cake', 'Dark rum soaked, vanilla ice cream', '$16', 6),
-- Shion
('noda', 'Omakase — Early Seating', '~18 courses. Hiramasa, toro, uni, and seasonal selections. Wine pairing available.', '$395 / person', 1),
('noda', 'Omakase — Late Seating', 'Same menu, different energy. Often more relaxed.', '$395 / person', 2),
('noda', 'Sake Pairing', 'Four pours curated to the progression', '$95 / person', 3),
('noda', 'Wine Pairing', 'Four pours, Burgundy-focused', '$110 / person', 4),
-- Lucali
('lucali', 'Pizza (whole pie)', 'Tomato, fresh mozzarella, basil — served as an entire pie', '$28', 1),
('lucali', 'Calzone', 'Ricotta, mozzarella, folded and baked, topped with tomato sauce', '$24', 2),
('lucali', 'Toppings (each)', 'Pepperoni, sausage, mushroom, olives, anchovies', '$3', 3),
('lucali', 'BYOB', 'No corkage fee — bring whatever you''d like', 'Complimentary', 4),
-- Westbourne
('westbourne', 'Rooftop Margarita', 'Tequila, lime, tajín rim, house salt', '$19', 1),
('westbourne', 'Tuna Crudo', 'Yuzu kosho, cucumber, radish, sesame oil', '$22', 2),
('westbourne', 'Roasted Half Chicken', 'Herb jus, spring onion, crispy skin', '$38', 3),
('westbourne', 'Grilled Branzino', 'Charred lemon, caper butter, heirloom tomatoes', '$42', 4),
('westbourne', 'Smash Burger', 'Double patty, American cheese, special sauce, sesame bun', '$22', 5),
('westbourne', 'Passion Fruit Panna Cotta', 'Mango coulis, toasted coconut', '$14', 6),
-- Keens
('keens', 'Keens Mutton Chop', 'The dish that defines this restaurant. Simply broiled, with au jus.', '$65', 1),
('keens', 'Dry-Aged Porterhouse (for two)', 'USDA Prime, 28-day dry-aged, carved tableside', '$195', 2),
('keens', 'Shellfish Plateau', 'Oysters, shrimp, lobster, clams', '$78', 3),
('keens', 'Creamed Spinach', 'Classic, heavy cream, garlic, parmesan', '$14', 4),
('keens', 'Hash Browns', 'Shredded, crispy-edged, perfectly salty', '$12', 5),
('keens', 'Single Malt Scotch Selection', '60+ bottles — ask for the list', 'From $22', 6),
-- Casa Enrique
('casa-enrique', 'Mole de Mama Cuca', 'Chiapaneco black mole, chicken, sesame — three days to make', '$34', 1),
('casa-enrique', 'Tamales de Rajas', 'Roasted poblano strips, Chihuahua cheese, corn masa', '$18', 2),
('casa-enrique', 'Queso Fundido', 'Melted Chihuahua cheese, chorizo, flour tortillas', '$16', 3),
('casa-enrique', 'Cochinita Pibil', 'Slow-roasted pork, achiote, pickled red onion, habanero', '$28', 4),
('casa-enrique', 'Enchiladas Verdes', 'Roasted tomatillo salsa, pulled chicken, crema', '$22', 5),
('casa-enrique', 'Churros con Chocolate', 'Crispy, cinnamon-dusted, thick Mexican hot chocolate', '$12', 6),
-- Atomix
('atomix', 'Tasting Menu', '14 courses. Aged beef tartare, haenyeo-dived abalone, black truffle doenjang.', '$385 / person', 1),
('atomix', 'Wine Pairing', '8-pour pairing with natural and minimal-intervention wines', '$175 / person', 2),
('atomix', 'Soju & Makgeolli Pairing', 'Curated Korean beverage pairing', '$95 / person', 3),
('atomix', 'Non-Alcoholic Pairing', 'Fermented teas, shrubs, and Korean grain drinks', '$75 / person', 4);

-- ============================================
-- 4. 合集种子数据
-- ============================================

insert into collections (id, title, subtitle) values
('hit-list', 'The Hit List', 'The hottest tables in NYC right now'),
('date-night', 'Date Night', 'Romantic spots that always deliver'),
('hot-this-week', 'Hot This Week', 'Trending bookings near you'),
('tasting-menus', 'Tasting Menus Worth Every Penny', 'Course by course, these are New York''s finest'),
('neighborhood-classics', 'Neighborhood Classics', 'Unpretentious, beloved, and impossible to replicate'),
('splurge-worthy', 'Splurge-Worthy', 'For the occasions that deserve something extraordinary');

insert into collection_restaurants (collection_id, restaurant_id, sort_order) values
('hit-list', 'carbone', 1),
('hit-list', 'tatiana', 2),
('hit-list', 'atomix', 3),
('hit-list', 'noda', 4),
('date-night', 'carbone', 1),
('date-night', 'lucali', 2),
('date-night', 'keens', 3),
('date-night', 'westbourne', 4),
('hot-this-week', 'westbourne', 1),
('hot-this-week', 'casa-enrique', 2),
('hot-this-week', 'tatiana', 3),
('hot-this-week', 'lucali', 4),
('tasting-menus', 'atomix', 1),
('tasting-menus', 'noda', 2),
('tasting-menus', 'tatiana', 3),
('tasting-menus', 'carbone', 4),
('neighborhood-classics', 'lucali', 1),
('neighborhood-classics', 'casa-enrique', 2),
('neighborhood-classics', 'keens', 3),
('neighborhood-classics', 'westbourne', 4),
('splurge-worthy', 'keens', 1),
('splurge-worthy', 'carbone', 2),
('splurge-worthy', 'noda', 3),
('splurge-worthy', 'atomix', 4);

-- ============================================
-- 5. 用户种子数据
-- ============================================

insert into profiles (id, name, email, member_since, member_tier, total_dines, avatar_initial, city) values
('demo-user', 'Alex Chen', 'alex.chen@gmail.com', 'March 2021', 'Resy Insider', 47, 'A', 'New York');

insert into taste_profiles (user_id, summary, cuisines, vibes, spend, avoids, insights) values
(
  'demo-user',
  'You prefer lively, chef-driven Japanese and Italian restaurants in downtown neighborhoods. You consistently book late dinners for two and lean toward tasting menus over à la carte.',
  array['Japanese','Italian','Korean','French'],
  array['Lively','Chef-driven','Date night','Intimate'],
  array['$$$ – $$$$','Tasting menus'],
  array['Buffets','Chains','Loud sports bars'],
  '[
    {"icon": "clock", "text": "You tend to dine late — 80% of bookings after 8pm"},
    {"icon": "pin", "text": "You stay close to home — 70% of dinners within 1 mile of West Village"}
  ]'::jsonb
);

-- ============================================
-- 6. 预约种子数据
-- ============================================

insert into reservations (user_id, restaurant_id, date, time, party_size, seating_type) values
('demo-user', 'westbourne', now() + interval '3 days',   '7:30 PM', 2, 'Outdoor'),
('demo-user', 'atomix',    now() + interval '12 days',  '8:45 PM', 2, 'Counter'),
('demo-user', 'carbone',   now() - interval '14 days',  '9:30 PM', 2, 'Indoor'),
('demo-user', 'tatiana',   now() - interval '32 days',  '8:00 PM', 4, 'Indoor'),
('demo-user', 'noda',      now() - interval '61 days',  '6:00 PM', 2, 'Counter'),
('demo-user', 'lucali',    now() - interval '90 days',  '7:45 PM', 2, 'Indoor'),
('demo-user', 'keens',     now() - interval '120 days', '7:00 PM', 3, 'Indoor');

-- ============================================
-- 7. 收藏种子数据
-- ============================================

insert into favorites (user_id, restaurant_id) values
('demo-user', 'tatiana'),
('demo-user', 'atomix'),
('demo-user', 'carbone'),
('demo-user', 'noda'),
('demo-user', 'lucali');

-- ============================================
-- 8. Notify 种子数据
-- ============================================

insert into notify_requests (user_id, restaurant_id, date, time, party_size) values
('demo-user', 'carbone', now() + interval '7 days',  '8:00 PM', 4),
('demo-user', 'noda',    now() + interval '21 days', '6:00 PM', 2);

-- ============================================
-- 9. 评价种子数据
-- ============================================

insert into reviews (user_id, restaurant_id, restaurant_name, rating, text, dined_on) values
(
  'demo-user', 'tatiana', 'Tatiana by Kwame Onwuachi', 5,
  'Absolutely electric energy from the moment we walked in. The braised oxtail pâté is the dish I''ll be thinking about for weeks — rich, deeply spiced, and perfectly balanced by the crisp toast and pickles. Service was sharp without feeling stiff. We''ll be back for the tasting menu next time.',
  'Apr 12, 2026'
),
(
  'demo-user', 'westbourne', 'Westbourne', 4,
  'Bright, plant-forward, and easy to love. Cocktails were creative and the room felt great on a Saturday afternoon.',
  'Mar 29, 2026'
),
(
  'demo-user', 'carbone', 'Carbone', 3,
  'Spicy rigatoni still slaps, but the room felt rushed and a touch overpriced for what arrived. Solid, not transcendent.',
  'Feb 14, 2026'
);
