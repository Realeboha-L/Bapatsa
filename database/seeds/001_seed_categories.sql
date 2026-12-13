BEGIN;

-- =========================================================
-- LEVEL 1: MAIN CATEGORIES
-- =========================================================

INSERT INTO category (
    category_name,
    slug,
    description,
    parent_category_id,
    is_active
)
VALUES
    ('Electronics', 'electronics', 'Phones, computers and electronic devices.', NULL, TRUE),
    ('Vehicles', 'vehicles', 'Cars, motorcycles and vehicle accessories.', NULL, TRUE),
    ('Property', 'property', 'Houses, apartments and land.', NULL, TRUE),
    ('Fashion', 'fashion', 'Clothing, shoes and fashion accessories.', NULL, TRUE),
    ('Home & Garden', 'home-garden', 'Furniture, appliances and garden equipment.', NULL, TRUE),
    ('Sports & Recreation', 'sports-recreation', 'Sports equipment and recreational items.', NULL, TRUE),
    ('Services', 'services', 'Services offered by individuals and businesses.', NULL, TRUE),
    ('Other', 'other', 'Items that do not fit into other categories.', NULL, TRUE)

ON CONFLICT (slug)
DO UPDATE SET
    category_name = EXCLUDED.category_name,
    description = EXCLUDED.description,
    parent_category_id = NULL,
    is_active = TRUE;


-- =========================================================
-- LEVEL 2: SUBCATEGORIES
-- =========================================================

WITH subcategories (
    category_name,
    slug,
    description,
    parent_slug
) AS (
    VALUES
    -- Electronics
    ('Phones', 'phones', 'Mobile phones and smartphones.', 'electronics'),
    ('Computers & Laptops', 'computers-laptops', 'Computers, laptops and related devices.', 'electronics'),
    ('TVs & Audio', 'tvs-audio', 'Televisions, speakers and audio equipment.', 'electronics'),
    ('Accessories', 'electronics-accessories', 'Electronic accessories and peripherals.', 'electronics'),

    -- Vehicles
    ('Cars', 'cars', 'Cars and other passenger vehicles.', 'vehicles'),
    ('Motorcycles', 'motorcycles', 'Motorcycles and scooters.', 'vehicles'),
    ('Parts & Accessories', 'vehicle-parts-accessories', 'Vehicle parts and accessories.', 'vehicles'),

    -- Property
    ('Houses', 'houses', 'Houses available for sale or rent.', 'property'),
    ('Apartments', 'apartments', 'Apartments and flats available for sale or rent.', 'property'),
    ('Land', 'land', 'Residential, commercial and agricultural land.', 'property'),

    -- Fashion
    ('Clothing', 'clothing', 'Clothing for different ages and styles.', 'fashion'),
    ('Shoes', 'shoes', 'Shoes and footwear.', 'fashion'),
    ('Bags & Accessories', 'bags-accessories', 'Bags, jewellery and fashion accessories.', 'fashion'),

    -- Home & Garden
    ('Furniture', 'furniture', 'Household and office furniture.', 'home-garden'),
    ('Appliances', 'appliances', 'Household and kitchen appliances.', 'home-garden'),
    ('Garden Equipment', 'garden-equipment', 'Garden tools and equipment.', 'home-garden'),

    -- Sports & Recreation
    ('Sports Equipment', 'sports-equipment', 'Equipment for different sports.', 'sports-recreation'),
    ('Outdoor Activities', 'outdoor-activities', 'Camping and outdoor recreational equipment.', 'sports-recreation'),

    -- Services
    ('Beauty & Personal Care', 'beauty-personal-care', 'Beauty, grooming and personal care services.', 'services'),
    ('Event & Equipment Hire', 'event-equipment-hire', 'Event equipment and rental services.', 'services'),
    ('Events & Catering', 'events-catering', 'Event planning, catering and media services.', 'services'),
    ('Home & Maintenance', 'home-maintenance', 'Household maintenance and repair services.', 'services'),
    ('Professional & Personal Services', 'professional-personal-services', 'Professional, educational and personal services.', 'services'),
    ('Other Services', 'other-services', 'Other services not listed elsewhere.', 'services'),

    -- Other
    ('Other Items', 'other-items', 'Items not covered by the available categories.', 'other')
)

INSERT INTO category (
    category_name,
    slug,
    description,
    parent_category_id,
    is_active
)
SELECT
    s.category_name,
    s.slug,
    s.description,
    p.category_id,
    TRUE
FROM subcategories s
JOIN category p ON p.slug = s.parent_slug
ON CONFLICT (slug)
DO UPDATE SET
    category_name = EXCLUDED.category_name,
    description = EXCLUDED.description,
    parent_category_id = EXCLUDED.parent_category_id,
    is_active = TRUE;


-- =========================================================
-- LEVEL 3: SPECIFIC SERVICE CATEGORIES
-- =========================================================

WITH service_categories (
    category_name,
    slug,
    description,
    parent_slug
) AS (
    VALUES
    -- Beauty & Personal Care
    ('Nails', 'nails', 'Manicures, pedicures, nail art and nail treatments.', 'beauty-personal-care'),
    ('Hair', 'hair', 'Hair styling, braiding, treatments and hair care.', 'beauty-personal-care'),
    ('Makeup', 'makeup', 'Professional makeup and beauty applications.', 'beauty-personal-care'),
    ('Barbering', 'barbering', 'Haircuts, shaving and barber services.', 'beauty-personal-care'),

    -- Event & Equipment Hire
    ('Tent Hire', 'tent-hire', 'Rental of tents for events and gatherings.', 'event-equipment-hire'),
    ('Chairs & Tables Hire', 'chairs-tables-hire', 'Rental of chairs, tables and seating equipment.', 'event-equipment-hire'),
    ('Sound & Lighting Hire', 'sound-lighting-hire', 'Rental of sound systems and lighting equipment.', 'event-equipment-hire'),
    ('Event Décor', 'event-decor', 'Event decoration and styling services.', 'event-equipment-hire'),

    -- Events & Catering
    ('Catering', 'catering', 'Food preparation and catering services.', 'events-catering'),
    ('Photography & Videography', 'photography-videography', 'Event and professional photography or video services.', 'events-catering'),

    -- Home & Maintenance
    ('Cleaning', 'cleaning', 'Domestic, commercial and specialised cleaning.', 'home-maintenance'),
    ('Plumbing', 'plumbing', 'Plumbing installation, maintenance and repairs.', 'home-maintenance'),
    ('Electrical', 'electrical', 'Electrical installation and repair services.', 'home-maintenance'),
    ('Carpentry', 'carpentry', 'Woodwork, furniture making and carpentry.', 'home-maintenance'),
    ('Appliance Repairs', 'appliance-repairs', 'Repair and maintenance of household appliances.', 'home-maintenance'),
    ('Gardening & Landscaping', 'gardening-landscaping', 'Gardening, landscaping and yard maintenance.', 'home-maintenance'),

    -- Professional & Personal Services
    ('Tutoring', 'tutoring', 'Academic tutoring and educational support.', 'professional-personal-services'),
    ('IT & Computer Services', 'it-computer-services', 'Computer support, software and IT services.', 'professional-personal-services'),
    ('Tailoring & Alterations', 'tailoring-alterations', 'Clothing alterations, tailoring and sewing.', 'professional-personal-services'),
    ('Laundry', 'laundry', 'Laundry, washing and ironing services.', 'professional-personal-services'),
    ('Moving & Transport', 'moving-transport', 'Moving, delivery and transport services.', 'professional-personal-services')
)

INSERT INTO category (
    category_name,
    slug,
    description,
    parent_category_id,
    is_active
)
SELECT
    s.category_name,
    s.slug,
    s.description,
    p.category_id,
    TRUE
FROM service_categories s
JOIN category p ON p.slug = s.parent_slug
ON CONFLICT (slug)
DO UPDATE SET
    category_name = EXCLUDED.category_name,
    description = EXCLUDED.description,
    parent_category_id = EXCLUDED.parent_category_id,
    is_active = TRUE;

COMMIT;

