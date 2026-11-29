// src/utils/financialCalculations.js

// Estados que cuentan como dinero real cobrado
export const PAID_ORDER_STATUSES = ['completada', 'entregado'];

// Obtener ventas cobradas del mes actual
export const getVentasMesActual = async (supabase) => {
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
        .from('ventas')
        .select('total, estado')
        .in('estado', PAID_ORDER_STATUSES)
        .gte('fecha', inicioMes.toISOString());

    if (error) {
        console.error("Error al obtener ventas:", error);
        return 0;
    }
    return (data || []).reduce((sum, venta) => sum + parseFloat(venta.total || 0), 0);
};

// Obtener gastos del mes actual
export const getGastosMesActual = async (supabase) => {
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
        .from('gastos')
        .select('monto')
        .gte('fecha', inicioMes.toISOString().split('T')[0]);

    if (error) {
        console.error("Error al obtener gastos:", error);
        return 0;
    }
    return data.reduce((sum, gasto) => sum + parseFloat(gasto.monto || 0), 0);
};

// Calcular dinero disponible
export const getDineroDisponible = async (supabase) => {
    const ventas = await getVentasMesActual(supabase);
    const gastos = await getGastosMesActual(supabase);
    return ventas - gastos;
};

// Calcular rentabilidad
export const getRentabilidad = async (supabase) => {
    const ventas = await getVentasMesActual(supabase);
    const gastos = await getGastosMesActual(supabase);

    if (ventas === 0) return 0;
    return ((ventas - gastos) / ventas) * 100;
};

// Obtener distribución de gastos por categoría
export const getDistribucionGastos = async (supabase) => {
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
        .from('gastos')
        .select('categoria, monto')
        .gte('fecha', inicioMes.toISOString().split('T')[0]);

    if (error) {
        console.error("Error al obtener distribución de gastos:", error);
        return [];
    }

    const distribucion = {};
    data.forEach(gasto => {
        const cat = gasto.categoria || 'Otros';
        if (!distribucion[cat]) {
            distribucion[cat] = 0;
        }
        distribucion[cat] += parseFloat(gasto.monto || 0);
    });

    return Object.entries(distribucion).map(([categoria, monto]) => ({
        name: categoria,
        value: monto
    }));
};

// Obtener histórico real de ventas vs gastos (últimos 6 meses)
export const getHistoricoFinanciero = async (supabase) => {
    const nombresMes = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const ahora = new Date();
    const inicio = new Date(ahora.getFullYear(), ahora.getMonth() - 5, 1);

    const [{ data: ventasData }, { data: gastosData }] = await Promise.all([
        supabase
            .from('ventas')
            .select('total, fecha, estado')
            .in('estado', PAID_ORDER_STATUSES)
            .gte('fecha', inicio.toISOString()),
        supabase
            .from('gastos')
            .select('monto, fecha')
            .gte('fecha', inicio.toISOString().split('T')[0])
    ]);

    const meses = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        meses.push({ key, mes: nombresMes[d.getMonth()], ventas: 0, gastos: 0 });
    }

    const byKey = new Map(meses.map((m) => [m.key, m]));

    (ventasData || []).forEach((v) => {
        if (!v.fecha) return;
        const d = new Date(v.fecha);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const slot = byKey.get(key);
        if (slot) slot.ventas += parseFloat(v.total || 0);
    });

    (gastosData || []).forEach((g) => {
        if (!g.fecha) return;
        const key = String(g.fecha).slice(0, 7);
        const slot = byKey.get(key);
        if (slot) slot.gastos += parseFloat(g.monto || 0);
    });

    return meses.map(({ mes, ventas, gastos }) => ({ mes, ventas, gastos }));
};
