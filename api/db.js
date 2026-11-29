import { getSql } from './_db.js';
import { getAuthUser } from './_auth.js';

const ALLOWED_TABLES = new Set([
    'categorias',
    'productos',
    'insumos',
    'gastos',
    'compras',
    'ventas',
    'detalle_ventas',
    'menu_diario',
    'platos_menu',
    'v_productos_con_costo',
    'v_insumos_alertas',
    'v_resumen_financiero_mes'
]);

const PUBLIC_READ_TABLES = new Set([
    'categorias',
    'productos',
    'menu_diario',
    'platos_menu',
    'v_productos_con_costo'
]);

const PUBLIC_INSERT_TABLES = new Set([
    'ventas',
    'detalle_ventas'
]);

// Relaciones soportadas para selects anidados estilo: "*, categorias(nombre)"
const RELATIONS = {
    productos: { categorias: { fk: 'categoria_id', table: 'categorias' } },
    compras: { insumos: { fk: 'insumo_id', table: 'insumos' } },
    detalle_ventas: { productos: { fk: 'producto_id', table: 'productos' } },
    platos_menu: { menu_diario: { fk: 'menu_id', table: 'menu_diario' } }
};

const VALID_IDENT = /^[a-z_][a-z0-9_]*$/i;

const NUMERIC_COLUMNS = new Set([
    'precio',
    'costo_produccion',
    'margen_ganancia',
    'precio_sugerido',
    'stock_actual',
    'stock_minimo',
    'costo_unitario',
    'costo_total',
    'cantidad',
    'monto',
    'total',
    'precio_unitario',
    'subtotal',
    'orden',
    'precio_calculado',
    'margen_real',
    'cantidad_a_comprar',
    'ventas_totales',
    'gastos_totales',
    'dinero_disponible'
]);

function normalizeRow(row) {
    if (!row || typeof row !== 'object') return row;
    const out = {};
    for (const [key, val] of Object.entries(row)) {
        if (NUMERIC_COLUMNS.has(key) && typeof val === 'string' && val.trim() !== '' && !Number.isNaN(Number(val))) {
            out[key] = Number(val);
        } else if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
            out[key] = normalizeRow(val);
        } else {
            out[key] = val;
        }
    }
    return out;
}

function assertValidIdent(name, label = 'identificador') {
    if (!VALID_IDENT.test(String(name))) {
        throw new Error(`Nombre de ${label} inválido: ${name}`);
    }
    return name;
}

function parseSelect(table, selectStr) {
    if (!selectStr || selectStr.trim() === '*') {
        return { columns: '*', relations: [] };
    }

    const relations = [];
    const cleaned = selectStr.replace(/([a-z_][a-z0-9_]*)\s*\(([^)]+)\)/gi, (_m, relName, relCols) => {
        if (RELATIONS[table]?.[relName]) {
            const cols = relCols
                .split(',')
                .map((c) => c.trim())
                .filter(Boolean);
            cols.forEach((c) => {
                if (c !== '*') assertValidIdent(c, 'columna de relación');
            });
            relations.push({
                name: relName,
                fk: RELATIONS[table][relName].fk,
                targetTable: RELATIONS[table][relName].table,
                cols
            });
        }
        return '';
    });

    const parts = cleaned
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

    if (parts.length === 0 || parts.includes('*')) {
        return { columns: '*', relations };
    }

    // Asegurar que incluimos las FK necesarias para resolver relaciones
    const colSet = new Set(parts.map((c) => assertValidIdent(c, 'columna')));
    relations.forEach((r) => colSet.add(r.fk));

    return { columns: Array.from(colSet).join(', '), relations };
}

function buildWhere(filters = [], params = []) {
    if (!Array.isArray(filters) || filters.length === 0) return '';

    const clauses = [];
    for (const f of filters) {
        const col = assertValidIdent(f.column, 'columna de filtro');
        const op = f.op;

        if (op === 'eq') {
            params.push(f.value);
            clauses.push(`${col} = $${params.length}`);
        } else if (op === 'neq') {
            params.push(f.value);
            clauses.push(`${col} != $${params.length}`);
        } else if (op === 'gt') {
            params.push(f.value);
            clauses.push(`${col} > $${params.length}`);
        } else if (op === 'gte') {
            params.push(f.value);
            clauses.push(`${col} >= $${params.length}`);
        } else if (op === 'lt') {
            params.push(f.value);
            clauses.push(`${col} < $${params.length}`);
        } else if (op === 'lte') {
            params.push(f.value);
            clauses.push(`${col} <= $${params.length}`);
        } else if (op === 'in' && Array.isArray(f.value)) {
            if (f.value.length === 0) {
                clauses.push('1 = 0');
            } else {
                const placeholders = f.value.map((v) => {
                    params.push(v);
                    return `$${params.length}`;
                });
                clauses.push(`${col} IN (${placeholders.join(', ')})`);
            }
        } else if (op === 'is') {
            if (f.value === null) clauses.push(`${col} IS NULL`);
            else if (f.value === true) clauses.push(`${col} IS TRUE`);
            else if (f.value === false) clauses.push(`${col} IS FALSE`);
        }
    }

    return clauses.length > 0 ? ` WHERE ${clauses.join(' AND ')}` : '';
}

async function attachRelations(sql, rows, relations) {
    if (!rows || rows.length === 0 || !relations || relations.length === 0) {
        return rows;
    }

    for (const rel of relations) {
        const ids = [...new Set(rows.map((r) => r[rel.fk]).filter((v) => v !== null && v !== undefined))];
        if (ids.length === 0) {
            rows.forEach((r) => { r[rel.name] = null; });
            continue;
        }

        const selectCols = rel.cols.includes('*')
            ? '*'
            : Array.from(new Set(['id', ...rel.cols])).join(', ');
        const placeholders = ids.map((_, idx) => `$${idx + 1}`).join(', ');
        const relRows = await sql.query(
            `SELECT ${selectCols} FROM ${rel.targetTable} WHERE id IN (${placeholders})`,
            ids
        );

        const map = new Map(relRows.map((item) => [String(item.id), item]));
        rows.forEach((r) => {
            const fkVal = r[rel.fk];
            r[rel.name] = fkVal !== null && fkVal !== undefined ? (map.get(String(fkVal)) || null) : null;
        });
    }

    return rows;
}

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: { message: 'Método no permitido' } });
    }

    try {
        const {
            table,
            action = 'select',
            select = '*',
            filters = [],
            order = [],
            limit = null,
            payload = null,
            single = false
        } = req.body || {};

        if (!table || !ALLOWED_TABLES.has(table)) {
            return res.status(400).json({ error: { message: `Tabla no permitida: ${table}` } });
        }

        // Control de acceso
        const isPublicRead = action === 'select' && PUBLIC_READ_TABLES.has(table);
        const isPublicInsert = action === 'insert' && PUBLIC_INSERT_TABLES.has(table);

        if (!isPublicRead && !isPublicInsert) {
            const authUser = getAuthUser(req);
            if (!authUser || authUser.rol !== 'admin') {
                return res.status(401).json({ error: { message: 'Se requiere sesión de administrador' } });
            }
        }

        const sql = getSql();
        let rows = [];

        if (action === 'select') {
            const { columns, relations } = parseSelect(table, select);
            const params = [];
            let query = `SELECT ${columns} FROM ${table}`;
            query += buildWhere(filters, params);

            if (Array.isArray(order) && order.length > 0) {
                const orderParts = order.map((o) => {
                    const col = assertValidIdent(o.column, 'columna de orden');
                    return `${col} ${o.ascending === false ? 'DESC' : 'ASC'}`;
                });
                query += ` ORDER BY ${orderParts.join(', ')}`;
            }

            if (limit && Number.isInteger(Number(limit)) && Number(limit) > 0) {
                params.push(Number(limit));
                query += ` LIMIT $${params.length}`;
            }

            rows = await sql.query(query, params);
            rows = await attachRelations(sql, rows, relations);
        } else if (action === 'insert') {
            const items = Array.isArray(payload) ? payload : [payload];
            if (items.length === 0 || !items[0]) {
                return res.status(400).json({ error: { message: 'Payload vacío para insert' } });
            }

            const cols = Object.keys(items[0]).map((c) => assertValidIdent(c, 'columna de insert'));
            const params = [];
            const valueGroups = items.map((item) => {
                const group = cols.map((c) => {
                    const val = item[c];
                    params.push(val !== undefined && typeof val === 'object' && val !== null ? JSON.stringify(val) : (val ?? null));
                    return `$${params.length}`;
                });
                return `(${group.join(', ')})`;
            });

            const query = `INSERT INTO ${table} (${cols.join(', ')}) VALUES ${valueGroups.join(', ')} RETURNING *`;
            rows = await sql.query(query, params);
        } else if (action === 'update') {
            if (!payload || typeof payload !== 'object') {
                return res.status(400).json({ error: { message: 'Payload vacío para update' } });
            }
            const cols = Object.keys(payload).map((c) => assertValidIdent(c, 'columna de update'));
            const params = [];
            const setParts = cols.map((c) => {
                const val = payload[c];
                params.push(val !== undefined && typeof val === 'object' && val !== null ? JSON.stringify(val) : (val ?? null));
                return `${c} = $${params.length}`;
            });

            const whereClause = buildWhere(filters, params);
            if (!whereClause) {
                return res.status(400).json({ error: { message: 'Update requiere al menos un filtro' } });
            }

            const query = `UPDATE ${table} SET ${setParts.join(', ')}${whereClause} RETURNING *`;
            rows = await sql.query(query, params);
        } else if (action === 'delete') {
            const params = [];
            const whereClause = buildWhere(filters, params);
            if (!whereClause) {
                return res.status(400).json({ error: { message: 'Delete requiere al menos un filtro' } });
            }

            const query = `DELETE FROM ${table}${whereClause} RETURNING *`;
            rows = await sql.query(query, params);
        } else {
            return res.status(400).json({ error: { message: `Acción no soportada: ${action}` } });
        }

        rows = rows.map(normalizeRow);

        if (single) {
            return res.status(200).json({ data: rows[0] || null, error: null });
        }

        return res.status(200).json({ data: rows, error: null });
    } catch (error) {
        console.error('DB API error:', error);
        return res.status(500).json({
            data: null,
            error: { message: error.message || 'Error en consulta a Neon' }
        });
    }
}
