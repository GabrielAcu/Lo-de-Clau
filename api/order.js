import { getSql } from './_db.js';

export default async function handler(req, res) {
    try {
        const sql = getSql();

        // GET /api/order?id=123 -> seguimiento público de un pedido específico
        if (req.method === 'GET') {
            const id = Number(req.query?.id);
            if (!id || !Number.isInteger(id)) {
                return res.status(400).json({ error: 'ID de pedido inválido' });
            }

            const rows = await sql`
                SELECT id, total, fecha, cliente_nombre, cliente_telefono, metodo_pago, estado, detalles, notas, created_at
                FROM ventas
                WHERE id = ${id}
                LIMIT 1
            `;

            if (!rows || rows.length === 0) {
                return res.status(404).json({ error: 'Pedido no encontrado' });
            }

            const order = rows[0];
            return res.status(200).json({
                order: {
                    ...order,
                    total: Number(order.total || 0)
                }
            });
        }

        // POST /api/order -> respuesta del cliente a un aviso del local
        if (req.method === 'POST') {
            const { id, mensaje } = req.body || {};
            const orderId = Number(id);
            const texto = String(mensaje || '').trim();

            if (!orderId || !Number.isInteger(orderId) || !texto) {
                return res.status(400).json({ error: 'Datos inválidos' });
            }

            const rows = await sql`SELECT id, detalles FROM ventas WHERE id = ${orderId} LIMIT 1`;
            if (!rows || rows.length === 0) {
                return res.status(404).json({ error: 'Pedido no encontrado' });
            }

            const currentDetalles = rows[0].detalles && typeof rows[0].detalles === 'object'
                ? rows[0].detalles
                : { items: [] };

            const mensajes = Array.isArray(currentDetalles.mensajes) ? [...currentDetalles.mensajes] : [];
            mensajes.push({
                de: 'cliente',
                texto: texto.slice(0, 400),
                fecha: new Date().toISOString()
            });

            const updatedDetalles = { ...currentDetalles, mensajes };

            const updated = await sql`
                UPDATE ventas
                SET detalles = ${JSON.stringify(updatedDetalles)}::jsonb
                WHERE id = ${orderId}
                RETURNING id, total, fecha, cliente_nombre, cliente_telefono, metodo_pago, estado, detalles, notas, created_at
            `;

            return res.status(200).json({
                order: {
                    ...updated[0],
                    total: Number(updated[0].total || 0)
                }
            });
        }

        return res.status(405).json({ error: 'Método no permitido' });
    } catch (error) {
        console.error('Order API error:', error);
        return res.status(500).json({ error: error.message || 'Error en pedido' });
    }
}
