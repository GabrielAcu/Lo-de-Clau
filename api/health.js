import { getSql } from './_db.js';

export default async function handler(req, res) {
    try {
        const sql = getSql();
        const tables = await sql`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_type = 'BASE TABLE'
            ORDER BY table_name
        `;

        return res.status(200).json({
            ok: true,
            database: 'Neon PostgreSQL',
            tables: tables.map((t) => t.table_name),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            error: error.message
        });
    }
}
