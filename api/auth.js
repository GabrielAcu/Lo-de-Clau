import { getSql } from './_db.js';
import { hashPassword, verifyPassword, signToken, getAuthUser } from './_auth.js';

export default async function handler(req, res) {
    if (req.method !== 'POST' && req.method !== 'GET') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    try {
        const sql = getSql();

        // Asegurar columna direccion sin requerir migración manual
        await sql`ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS direccion TEXT`;

        // GET /api/auth -> devuelve usuario autenticado actual
        if (req.method === 'GET') {
            const decoded = getAuthUser(req);
            if (!decoded) {
                return res.status(200).json({ user: null });
            }
            const rows = await sql`
                SELECT id, email, nombre, telefono, direccion, rol, created_at
                FROM usuarios
                WHERE id = ${decoded.id}
                LIMIT 1
            `;
            const user = rows[0] || null;
            return res.status(200).json({ user });
        }

        const { action, email, password, nombre, telefono, direccion } = req.body || {};

        if (action === 'register') {
            if (!email || !password) {
                return res.status(400).json({ error: 'Email y contraseña requeridos' });
            }

            const normalizedEmail = String(email).trim().toLowerCase();
            const existing = await sql`
                SELECT id FROM usuarios WHERE email = ${normalizedEmail} LIMIT 1
            `;
            if (existing.length > 0) {
                return res.status(409).json({ error: 'Ya existe una cuenta con ese email' });
            }

            // El primer usuario registrado en el sistema se crea automáticamente como admin
            const countRows = await sql`SELECT COUNT(*)::int AS total FROM usuarios`;
            const rol = countRows[0]?.total === 0 ? 'admin' : 'cliente';

            const passwordHash = hashPassword(password);
            const inserted = await sql`
                INSERT INTO usuarios (email, password_hash, nombre, telefono, direccion, rol)
                VALUES (${normalizedEmail}, ${passwordHash}, ${nombre || normalizedEmail.split('@')[0]}, ${telefono || null}, ${direccion || null}, ${rol})
                RETURNING id, email, nombre, telefono, direccion, rol, created_at
            `;
            const user = inserted[0];
            const token = signToken({ id: user.id, email: user.email, rol: user.rol });

            return res.status(201).json({ user, token });
        }

        if (action === 'login') {
            if (!email || !password) {
                return res.status(400).json({ error: 'Email y contraseña requeridos' });
            }

            const normalizedEmail = String(email).trim().toLowerCase();
            const rows = await sql`
                SELECT id, email, password_hash, nombre, telefono, direccion, rol, created_at
                FROM usuarios
                WHERE email = ${normalizedEmail}
                LIMIT 1
            `;
            const found = rows[0];
            if (!found || !verifyPassword(password, found.password_hash)) {
                return res.status(401).json({ error: 'Email o contraseña incorrectos' });
            }

            const user = {
                id: found.id,
                email: found.email,
                nombre: found.nombre,
                telefono: found.telefono,
                direccion: found.direccion || null,
                rol: found.rol,
                created_at: found.created_at
            };
            const token = signToken({ id: user.id, email: user.email, rol: user.rol });

            return res.status(200).json({ user, token });
        }

        return res.status(400).json({ error: 'Acción no válida' });
    } catch (error) {
        console.error('Auth API error:', error);
        return res.status(500).json({ error: error.message || 'Error en autenticación' });
    }
}
