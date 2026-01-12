
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url';

// Fix for __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Leer variables de entorno
const envPath = path.resolve(process.cwd(), '.env')
let env = {}

try {
    const envContent = fs.readFileSync(envPath, 'utf8')
    envContent.split('\n').forEach(line => {
        const [key, value] = line.split('=')
        if (key && value) env[key.trim()] = value.trim()
    })
} catch (e) {
    console.warn("No se pudo leer .env, intentando usar process.env")
    env = process.env
}

const supabaseUrl = env.VITE_SUPABASE_URL
const supabaseKey = env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Falta VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function seed() {
    console.log('🌱 Iniciando carga de datos de prueba (Seed)...')

    // 1. Limpiar datos existentes para evitar duplicados sin constraints
    console.log('Limpiando tablas...')
    await supabase.from('platos_menu').delete().neq('id', 0)
    await supabase.from('menu_diario').delete().neq('id', 0)
    await supabase.from('productos').delete().neq('id', 0)
    await supabase.from('categorias').delete().neq('id', 0)

    // 2. Insertar Categorías Reales (extraídas de index.php)
    const categoriesData = [
        { nombre: 'Pizzas', imagen_bg: '/img/bg-cat-pizza.png', icono: '/img/pizza.png', orden: 1 },
        { nombre: 'Empanadas', imagen_bg: '/2018/08/bg-cat-empanadas.png', icono: null, orden: 2 },
        { nombre: 'Sanguches', imagen_bg: '/img/17.jpeg', icono: null, orden: 3 },
        { nombre: 'Guarniciones', imagen_bg: '/img/101-removebg-preview.png', icono: null, orden: 4 },
        { nombre: 'Platos Caseros', imagen_bg: '/img/plato-ñoqui.jpeg', icono: null, orden: 5 },
        { nombre: 'Postres', imagen_bg: '/img/gelatina.jpg', icono: null, orden: 6 }
    ]

    console.log('Inserting categories...')
    // Insert simple
    const { data: cats, error: catError } = await supabase
        .from('categorias')
        .insert(categoriesData)
        .select()

    if (catError) {
        console.error('❌ Error insertando categorías:', catError)
        return
    }
    console.log(`✅ ${cats.length} categorías insertadas/actualizadas.`)

    // Mapa de IDs de categorías para insertar productos
    const catMap = cats.reduce((acc, cat) => ({ ...acc, [cat.nombre]: cat.id }), {})

    // 3. Insertar Productos de Ejemplo (ya que no encontramos la lista completa)
    const productsData = [
        // Pizzas
        { categoria_id: catMap['Pizzas'], nombre: 'Pizza Muzzarella', descripcion: 'Salsa de tomate, muzzarella y orégano.', precio: 8000, disponible: true },
        { categoria_id: catMap['Pizzas'], nombre: 'Pizza Especial', descripcion: 'Salsa, muzzarella, jamón y morrones.', precio: 9500, disponible: true },
        // Empanadas
        { categoria_id: catMap['Empanadas'], nombre: 'Empanada Carne', descripcion: 'Carne cortada a cuchillo, suave.', precio: 1200, disponible: true },
        { categoria_id: catMap['Empanadas'], nombre: 'Empanada Jamón y Queso', descripcion: 'Clásica de jamón y queso.', precio: 1200, disponible: true },
        // Sanguches
        { categoria_id: catMap['Sanguches'], nombre: 'Sanguche Milanesa', descripcion: 'Con lechuga y tomate.', precio: 6500, disponible: true },
        // Postres
        { categoria_id: catMap['Postres'], nombre: 'Flan Casero', descripcion: 'Con dulce de leche o crema.', precio: 2500, disponible: true },
    ]

    console.log('Inserting products...')
    const { error: prodError } = await supabase
        .from('productos')
        .insert(productsData) // Usamos insert simple

    if (prodError) console.error('❌ Error insertando productos:', prodError)
    else console.log('✅ Productos de ejemplo insertados.')

    // 4. Insertar Menú del Día (Ejemplo para Martes basado en index.php)
    // Título: Menú del Martes, Mensaje: ¡Buen provecho en tu Martes!
    const menuData = {
        dia_semana: 2, // Martes
        titulo: 'Menú del Martes',
        mensaje_final: '¡Buen provecho en tu Martes!'
    }

    console.log('Inserting daily menu...')
    const { data: menu, error: menuError } = await supabase
        .from('menu_diario')
        .insert(menuData)
        .select()
        .single()

    if (menuError) {
        console.error('❌ Error insertando menú diario:', menuError)
    } else {
        // Platos del menú
        const platosMenuData = [
            {
                menu_id: menu.id,
                nombre: 'Ñoquis Caseros',
                descripcion: 'Con salsa bolognesa o estofado.',
                precio: 15.99, // Precio del index.php original
                imagen_url: '/img/plato-ñoqui.jpeg'
            },
            {
                menu_id: menu.id,
                nombre: 'Pastas Varias',
                descripcion: 'Sorrentinos o Ravioles.',
                precio: 12.50, // Precio del index.php original
                imagen_url: '/img/platoPastas.jpeg'
            }
        ]

        const { error: platosError } = await supabase
            .from('platos_menu')
            .delete().eq('menu_id', menu.id) // Borrar anteriores para no duplicar en seed repetidos
            .then(() => supabase.from('platos_menu').insert(platosMenuData))

        if (platosError) console.error('❌ Error insertando platos del menú:', platosError)
        else console.log('✅ Menú del Martes insertado correctamente.')
    }

    console.log('✨ Seed completado. Revisa tu aplicación.')
}

seed()
