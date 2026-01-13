-- Seed data for shop_types
INSERT INTO shop_types (type_name, description, icon, is_active)
VALUES 
    ('Grocery', 'General store selling food and household items', 'shopping-cart', true),
    ('Pharmacy', 'Medicine and healthcare products', 'activity', true),
    ('Electronics', 'Electrical appliances and gadgets', 'smartphone', true),
    ('Clothing', 'Apparel and fashion accessories', 'shopping-bag', true),
    ('Mobile Services', 'Mobile recharge and banking agent services', 'wifi', true),
    ('Bakery', 'Bread, cakes, and other baked goods', 'coffee', true),
    ('Hardware', 'Tools and construction materials', 'tool', true),
    ('Stationery', 'Books, pens, and office supplies', 'book', true),
    ('Restaurant', 'Food service establishment', 'award', true),
    ('Other', 'Other types of businesses', 'grid', true)
ON CONFLICT (type_name) DO NOTHING;
