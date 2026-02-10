USE yearbook_db;

INSERT INTO pages (title) VALUES ('Seed Page');

SET @p_id = LAST_INSERT_ID();

INSERT INTO page_elements (page_id, type, x, y, width, height, content) VALUES 
    
    (@p_id, 'text', 150, 20, 300, 40, 'seed.sql Test'),

    (@p_id, 'photo', 30, 80, 250, 140, 'https://static.vecteezy.com/system/resources/thumbnails/057/068/323/small/single-fresh-red-strawberry-on-table-green-background-food-fruit-sweet-macro-juicy-plant-image-photo.jpg'),
    (@p_id, 'text', 30, 225, 200, 30, 'Strawberry...'),

    
    (@p_id, 'photo', 320, 80, 200, 150, 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Image_created_with_a_mobile_phone.png/1280px-Image_created_with_a_mobile_phone.png'),
    (@p_id, 'text', 320, 235, 150, 30, 'Nokia Phone'),
    
    (@p_id, 'text', 50, 300, 500, 30, 'Test text box 1. Random text in between...'),

    (@p_id, 'photo', 100, 380, 400, 266, 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Labrador_Retriever_portrait.jpg/1200px-Labrador_Retriever_portrait.jpg'),
    (@p_id, 'text', 150, 650, 200, 30, 'A Dog'),

    
    (@p_id, 'text', 450, 750, 150, 30, 'Page 1');