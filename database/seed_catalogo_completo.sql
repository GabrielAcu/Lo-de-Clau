-- ============================================
-- LO DE CLAU - CATÁLOGO COMPLETO DESDE /public/2018
-- Ejecutar en Neon SQL Editor (https://console.neon.tech)
-- Script seguro: no borra ventas ni usuarios y evita duplicados.
-- ============================================

-- 1. Asegurar las 8 categorías con sus portadas reales
INSERT INTO categorias (nombre, imagen_bg, activa, orden)
VALUES
  ('Pizzas', '/2018/08/bg-cat-pizza.png', true, 1),
  ('Empanadas', '/2018/08/bg-cat-empanadas.png', true, 2),
  ('Pollo', '/2018/08/bg-cat-pollo.png', true, 3),
  ('Platos Caseros', '/2018/08/bg-cat-platos.png', true, 4),
  ('Sanguches', '/2018/10/Sandwich-de-milanesa.jpg', true, 5),
  ('Guarniciones', '/2018/08/bg-cat-guarniciones.png', true, 6),
  ('Bebidas', '/2018/08/bg-portada-bebidas.png', true, 7),
  ('Postres', '/2018/08/bg-cat-postres.png', true, 8)
ON CONFLICT (nombre) DO UPDATE SET
  imagen_bg = EXCLUDED.imagen_bg,
  activa = EXCLUDED.activa,
  orden = EXCLUDED.orden;

-- 2. Actualizar fotos de los productos iniciales que ya existían sin imagen_url
UPDATE productos SET imagen_url = '/2018/08/Muzza-prueba.jpg' WHERE nombre = 'Pizza Muzzarella' AND (imagen_url IS NULL OR imagen_url = '');
UPDATE productos SET imagen_url = '/2018/10/Muzza-jamon-morrones-prueba.jpg' WHERE nombre = 'Pizza Especial' AND (imagen_url IS NULL OR imagen_url = '');
UPDATE productos SET imagen_url = '/2018/10/Carne.jpg' WHERE nombre = 'Empanada Carne' AND (imagen_url IS NULL OR imagen_url = '');
UPDATE productos SET imagen_url = '/2018/10/Jamon-y-queso.jpg' WHERE nombre = 'Empanada Jamón y Queso' AND (imagen_url IS NULL OR imagen_url = '');

-- 3. Insertar todos los productos del catálogo (67 productos reales con sus fotos)
WITH catalogo(cat_nombre, nombre, descripcion, precio, costo, imagen_url) AS (
  VALUES
    -- PIZZAS
    ('Pizzas', 'Pizza Muzzarella', 'Salsa de tomate casera, abundante muzzarella, aceitunas y orégano.', 8000, 3000, '/2018/08/Muzza-prueba.jpg'),
    ('Pizzas', 'Pizza Muzzarella con Jamón', 'Salsa de tomate, muzzarella fundida y fetas de jamón cocido.', 9000, 3400, '/2018/08/Muzza-jamon-prueba.jpg'),
    ('Pizzas', 'Pizza Especial', 'Salsa de tomate, muzzarella, jamón cocido y morrones asados.', 9500, 3600, '/2018/10/Muzza-jamon-morrones-prueba.jpg'),
    ('Pizzas', 'Pizza Napolitana', 'Muzzarella, rodajas de tomate fresco, ajo y perejil.', 9200, 3500, '/2018/10/Napolitana-prueba.jpg'),
    ('Pizzas', 'Pizza Calabresa', 'Muzzarella y rodajas de longaniza calabresa.', 9800, 3800, '/2018/10/Calabresa.jpg'),
    ('Pizzas', 'Pizza Cantimpalo', 'Salsa de tomate, muzzarella y cantimpalo seleccionado.', 9800, 3800, '/2018/10/Cantimpalo.jpg'),
    ('Pizzas', 'Pizza Fugazza', 'Cebolla dorada al horno con aceite de oliva y orégano.', 8200, 3000, '/2018/10/Fugazza.jpg'),
    ('Pizzas', 'Pizza Fugazzeta', 'Abundante muzzarella cubierta con cebolla caramelizada.', 9400, 3600, '/2018/10/Fugazzeta.jpg'),
    ('Pizzas', 'Pizza Fugazzeta Rellena', 'Doble masa rellena de muzzarella y jamón con cebolla gratinada.', 11500, 4400, '/2018/10/Fugazzeta-rellena.jpg'),
    ('Pizzas', 'Pizza Anchoas', 'Salsa de tomate y filetes de anchoas.', 9600, 3700, '/2018/10/Anchoas.jpg'),
    ('Pizzas', 'Pizza Atún', 'Muzzarella, atún seleccionado y toque de cebolla.', 10200, 4000, '/2018/10/Atun.jpg'),
    ('Pizzas', 'Pizza Champignones', 'Muzzarella fundida con champignones salteados.', 9900, 3800, '/2018/10/Champignones.jpg'),
    ('Pizzas', 'Pizza Crazy Cheese', 'Combinación especial de quesos fundidos y gratinados.', 10500, 4100, '/2018/10/Crazy-Cheese-pizza.jpg'),
    ('Pizzas', 'Pizza Hawaiana', 'Muzzarella, jamón cocido y rodajas de ananá.', 9800, 3800, '/2018/10/Hawaiana.jpg'),
    ('Pizzas', 'Pizza Jamón y Huevo', 'Muzzarella, jamón cocido y huevo duro rallado.', 9600, 3700, '/2018/10/Jamon-y-huevo.jpg'),
    ('Pizzas', 'Pizza Palmitos', 'Muzzarella, jamón, palmitos y salsa golf.', 10500, 4100, '/2018/10/Palmitos.jpg'),
    ('Pizzas', 'Pizza Panceta y Huevo', 'Muzzarella, panceta crocante y huevo.', 10200, 4000, '/2018/08/Panceta-y-huevo.jpg'),
    ('Pizzas', 'Pizza Pizzaiola', 'Salsa de tomate condimentada con ajo, aceite y orégano.', 7800, 2800, '/2018/10/Pizzaiola.jpg'),
    ('Pizzas', 'Pizza Primavera', 'Muzzarella, tomate fresco, jamón, huevo y morrones.', 10200, 3900, '/2018/10/Primavera-prueba.jpg'),
    ('Pizzas', 'Pizza Provolone', 'Muzzarella y queso provolone gratinado.', 10200, 4000, '/2018/10/Provolone.jpg'),
    ('Pizzas', 'Pizza Roquefort', 'Muzzarella y queso azul roquefort.', 10200, 4000, '/2018/10/Roquefort.jpg'),
    ('Pizzas', 'Pizza Rúcula y Jamón Crudo', 'Muzzarella, jamón crudo, rúcula fresca y parmesano.', 11200, 4400, '/2018/10/Rucula-y-crudo.jpg'),
    ('Pizzas', 'Pizza Rúcula y Parmesano', 'Muzzarella, rúcula fresca y láminas de parmesano.', 9800, 3800, '/2018/10/Rucula-y-parmesano.jpg'),
    ('Pizzas', 'Pizza Vegetariana', 'Muzzarella y vegetales frescos salteados de estación.', 9600, 3600, '/2018/10/Vegetariana.jpg'),
    ('Pizzas', 'Fainá', 'Porción de fainá clásica al horno.', 1500, 500, '/2018/08/faina.png'),
    ('Pizzas', 'Fainá con Muzzarella', 'Porción de fainá gratinada con muzzarella.', 2200, 800, '/2018/10/Faina-con-muzza.jpg'),

    -- EMPANADAS
    ('Empanadas', 'Empanada Carne', 'Empanada casera de carne vacuna bien condimentada.', 1200, 450, '/2018/10/Carne.jpg'),
    ('Empanadas', 'Empanada Carne Suave', 'Carne picada suave con cebolla, huevo y aceitunas.', 1200, 450, '/2018/09/Carne-suave-1.jpg'),
    ('Empanadas', 'Empanada Carne a Cuchillo', 'Carne cortada a cuchillo jugosa estilo tradicional.', 1350, 520, '/2018/10/Carne-a-cuchillo.jpg'),
    ('Empanadas', 'Empanada Jamón y Queso', 'Clásica de jamón cocido y abundante muzzarella.', 1200, 450, '/2018/10/Jamon-y-queso.jpg'),
    ('Empanadas', 'Empanada Pollo', 'Pollo desmenuzado con salsa casera suave.', 1200, 450, '/2018/10/Pollo-empanada.jpg'),
    ('Empanadas', 'Empanada Pollo y Puerro', 'Pollo cremoso salteado con puerro.', 1300, 500, '/2018/10/POLLO-Y-PUERRO.png'),
    ('Empanadas', 'Empanada Cebolla y Queso', 'Cebolla caramelizada y muzzarella fundida.', 1200, 450, '/2018/10/Cebolla-y-queso.jpg'),
    ('Empanadas', 'Empanada Capresse', 'Tomate fresco, muzzarella y albahaca.', 1250, 470, '/2018/10/Capresse.jpg'),
    ('Empanadas', 'Empanada Humita', 'Choclo cremoso con salsa blanca casera.', 1200, 450, '/2018/10/Humita.jpg'),
    ('Empanadas', 'Empanada Verdura', 'Verdura salteada con queso rallado y salsa blanca.', 1200, 450, '/2018/10/Verdura.jpg'),
    ('Empanadas', 'Empanada Espinaca', 'Espinaca fresca cremosa con muzzarella.', 1250, 470, '/2018/09/ESPINACA.png'),
    ('Empanadas', 'Empanada Roquefort', 'Queso roquefort y muzzarella.', 1350, 520, '/2018/10/Roquefort-1.jpg'),
    ('Empanadas', 'Empanada Cantimpalo', 'Cantimpalo y muzzarella fundida.', 1350, 520, '/2018/10/Cantimpalo-1.jpg'),
    ('Empanadas', 'Empanada Atún', 'Atún con salsa de tomate y cebolla.', 1350, 520, '/2018/10/ATUN.png'),
    ('Empanadas', 'Empanada Ananá y Jamón', 'Jamón cocido, queso y ananá.', 1350, 520, '/2018/10/ANANA-Y-JAMON.png'),
    ('Empanadas', 'Empanada Panceta y Ciruela', 'Panceta ahumada, muzzarella y ciruela.', 1400, 540, '/2018/10/PANCETA-Y-CIRUELA.png'),

    -- POLLO
    ('Pollo', 'Pollo Entero al Spiedo', 'Pollo entero dorado y jugoso al horno.', 14500, 5800, '/2018/09/Pollo-entero.jpg'),
    ('Pollo', 'Medio Pollo', 'Medio pollo dorado al horno.', 7800, 3100, '/2018/10/Medio-pollo.png'),
    ('Pollo', 'Pata y Muslo', 'Porción de pata y muslo al horno.', 5500, 2200, '/2018/10/PATA-Y-MUSLO.png'),
    ('Pollo', 'Pata y Muslo con Papas', 'Pata y muslo acompañado de papas doradas.', 7200, 2800, '/2018/10/PATA-MUSLO-PAPAS.png'),
    ('Pollo', 'Pechuga al Horno', 'Porción de pechuga jugosa.', 5800, 2300, '/2018/10/PECHUGA.png'),
    ('Pollo', 'Pechugas con Papas', 'Pechuga al horno acompañada de papas.', 7500, 2900, '/2018/10/PECHUGAS-CON-PAPAS.png'),

    -- PLATOS CASEROS
    ('Platos Caseros', 'Arroz con Pollo', 'Arroz casero con pollo, vegetales y condimentos.', 7500, 2900, '/2018/09/Arroz-con-pollo.jpg'),
    ('Platos Caseros', 'Milanesa con Papas', 'Milanesa casera acompañada de papas fritas.', 8200, 3200, '/2018/10/Milanesa-con-papas.jpg'),
    ('Platos Caseros', 'Lentejas a la Española', 'Guiso abundante de lentejas estilo español.', 7800, 3000, '/2018/10/Lentejas-a-la-española.jpg'),

    -- SANGUCHES
    ('Sanguches', 'Sándwich de Milanesa', 'Milanesa casera en pan fresco con lechuga y tomate.', 6800, 2600, '/2018/10/Sandwich-de-milanesa.jpg'),

    -- GUARNICIONES
    ('Guarniciones', 'Papas al Horno', 'Porción abundante de papas doradas al horno.', 4200, 1500, '/2018/09/PAPAAL-HONOR-1.png'),
    ('Guarniciones', 'Papas a la Provenzal', 'Papas fritas con ajo y perejil fresco.', 4500, 1600, '/2018/09/PROVENZAL1.png'),
    ('Guarniciones', 'Ensalada Rusa', 'Papa, zanahoria, arvejas y mayonesa casera.', 3800, 1400, '/2018/10/Ensalada-Rusa.jpg'),
    ('Guarniciones', 'Ensalada Lechuga y Tomate', 'Ensalada fresca de lechuga y tomate.', 3200, 1100, '/2018/10/Lechuga-y-tomate.jpg'),
    ('Guarniciones', 'Ensalada Tomate y Huevo', 'Tomate fresco en rodajas con huevo duro.', 3500, 1250, '/2018/10/TOMATE-Y-HUEVO.png'),
    ('Guarniciones', 'Ensalada Zanahoria y Huevo', 'Zanahoria rallada fresca con huevo duro.', 3500, 1250, '/2018/10/Zanahoria-y-huevo.jpg'),
    ('Guarniciones', 'Ensalada Remolacha y Huevo', 'Remolacha cocida con huevo duro.', 3600, 1300, '/2018/10/Remolacha-y-huevo.jpg'),
    ('Guarniciones', 'Ensalada Rúcula y Parmesano', 'Rúcula fresca con láminas de queso parmesano.', 4200, 1600, '/2018/10/Rucula-y-parmesano-ensalada.jpg'),
    ('Guarniciones', 'Salsa Chimichurri', 'Potecito de chimichurri casero.', 1200, 400, '/2018/10/CHIMICHURRI.png'),

    -- BEBIDAS
    ('Bebidas', 'Gaseosa 600 ml', 'Línea Coca-Cola 600 ml bien fría.', 2200, 900, '/2018/10/600-ml.jpg'),
    ('Bebidas', 'Línea Coca-Cola 1.5 L', 'Botella familiar de 1.5 litros.', 3800, 1600, '/2018/10/linea-coca-15litros.jpg'),
    ('Bebidas', 'Agua Mineral 1.5 L', 'Agua mineral sin gas 1.5 litros.', 2400, 950, '/2018/10/agua-15-litros.jpg'),
    ('Bebidas', 'Cerveza Heineken 500 ml', 'Lata Heineken 500 ml bien helada.', 3500, 1500, '/2018/10/Heineken-500ml.jpg'),
    ('Bebidas', 'Salentein Brut Nature', 'Espumante Salentein Brut Nature 750 ml.', 16500, 7500, '/2018/10/Salentein-brut-nature.jpg'),

    -- POSTRES
    ('Postres', 'Flan Casero', 'Flan casero con caramelo.', 3200, 1100, '/2018/09/Flan-casero.jpg'),
    ('Postres', 'Mousse de Chocolate', 'Porción de mousse cremosa de chocolate.', 3500, 1300, '/2018/10/Mousse-de-chocolate.jpg'),
    ('Postres', 'Dulce de Leche (Adicional)', 'Porción extra de dulce de leche repostero.', 900, 300, '/2018/10/Dulce-de-leche.jpg')
)
INSERT INTO productos (categoria_id, nombre, descripcion, precio, costo_produccion, margen_ganancia, imagen_url, disponible)
SELECT c.id, v.nombre, v.descripcion, v.precio, v.costo, 60, v.imagen_url, true
FROM catalogo v
JOIN categorias c ON c.nombre = v.cat_nombre
WHERE NOT EXISTS (
  SELECT 1 FROM productos p WHERE p.nombre = v.nombre
);
