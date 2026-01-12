import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Leer archivo .env manualmente para evitar dependencias extra
const envPath = path.resolve(process.cwd(), '.env')
const envContent = fs.readFileSync(envPath, 'utf8')
const env = {}
envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=')
    if (key && value) env[key.trim()] = value.trim()
})

const supabaseUrl = env.VITE_SUPABASE_URL
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
    console.log('--- Verificando conexión con Supabase ---')

    // Intentar consultar la tabla categorias
    const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .limit(1)

    if (error) {
        if (error.code === 'PGRST116' || error.message.includes('not found')) {
            console.error('❌ Error: La tabla "categorias" no existe. ¿Ejecutaste el script SQL en el SQL Editor de Supabase?')
        } else {
            console.error('❌ Error de conexión:', error.message)
        }
        process.exit(1)
    } else {
        console.log('✅ Conexión exitosa y tabla "categorias" encontrada.')
        process.exit(0)
    }
}

testConnection()
