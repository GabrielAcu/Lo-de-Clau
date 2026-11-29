import { neon } from '@neondatabase/serverless';

export function getSql() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        throw new Error('Falta la variable de entorno DATABASE_URL de Neon.');
    }
    return neon(url);
}
