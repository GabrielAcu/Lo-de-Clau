// src/utils/financialCalculations.js

// Obtener ventas del mes actual
export const getVentasMesActual = async (supabase) => {
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
        .from('ventas')
        .select('total')
        .gte('fecha', inicioMes.toISOString());

    if (error) {
        console.error("Error al obtener ventas:", error);
        return 0;
    }
    return data.reduce((sum, venta) => sum + parseFloat(venta.total || 0), 0);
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

// Obtener histórico de ventas vs gastos (últimos 6 meses)
export const getHistoricoFinanciero = async (supabase) => {
    // Para simplificar por ahora, devolvemos datos vacíos o simulados si no hay una tabla histórica compleja
    // En un futuro se podría iterar mes a mes
    const meses = ['Ago', 'Sep', 'Oct', 'Nov', 'Dic', 'Ene'];
    return meses.map(mes => ({
        mes,
        ventas: Math.floor(Math.random() * 100000) + 50000,
        gastos: Math.floor(Math.random() * 50000) + 20000
    }));
};
