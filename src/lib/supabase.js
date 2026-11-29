// Cliente liviano hacia nuestra API serverless de Vercel + Neon PostgreSQL
// Mantiene la misma interfaz .from(...).select().eq()... para compatibilidad total con los componentes existentes.

const TOKEN_KEY = 'lodeclau_auth_token';

export function getStoredToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

export function setStoredToken(token) {
    try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        else localStorage.removeItem(TOKEN_KEY);
    } catch {
        // ignore storage errors
    }
}

async function apiRequest(path, body = null, method = 'POST') {
    const token = getStoredToken();
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
        return {
            data: null,
            error: json.error?.message ? json.error : { message: json.error || `Error HTTP ${res.status}` }
        };
    }
    return json;
}

class NeonQueryBuilder {
    constructor(table) {
        this._table = table;
        this._action = 'select';
        this._select = '*';
        this._filters = [];
        this._order = [];
        this._limit = null;
        this._payload = null;
        this._single = false;
    }

    select(columns = '*') {
        if (this._action === 'select') {
            this._select = columns;
        }
        return this;
    }

    insert(payload) {
        this._action = 'insert';
        this._payload = payload;
        return this;
    }

    update(payload) {
        this._action = 'update';
        this._payload = payload;
        return this;
    }

    delete() {
        this._action = 'delete';
        return this;
    }

    eq(column, value) {
        this._filters.push({ column, op: 'eq', value });
        return this;
    }

    neq(column, value) {
        this._filters.push({ column, op: 'neq', value });
        return this;
    }

    gt(column, value) {
        this._filters.push({ column, op: 'gt', value });
        return this;
    }

    gte(column, value) {
        this._filters.push({ column, op: 'gte', value });
        return this;
    }

    lt(column, value) {
        this._filters.push({ column, op: 'lt', value });
        return this;
    }

    lte(column, value) {
        this._filters.push({ column, op: 'lte', value });
        return this;
    }

    in(column, values) {
        this._filters.push({ column, op: 'in', value: values });
        return this;
    }

    is(column, value) {
        this._filters.push({ column, op: 'is', value });
        return this;
    }

    order(column, { ascending = true } = {}) {
        this._order.push({ column, ascending });
        return this;
    }

    limit(count) {
        this._limit = count;
        return this;
    }

    single() {
        this._single = true;
        return this;
    }

    async _execute() {
        return apiRequest('/api/db', {
            table: this._table,
            action: this._action,
            select: this._select,
            filters: this._filters,
            order: this._order,
            limit: this._limit,
            payload: this._payload,
            single: this._single
        });
    }

    then(resolve, reject) {
        return this._execute().then(resolve, reject);
    }
}

export const db = {
    from(table) {
        return new NeonQueryBuilder(table);
    }
};

// Alias exportado como `supabase` para mantener compatibilidad con los imports existentes
export const supabase = db;
