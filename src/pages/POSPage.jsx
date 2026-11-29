import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { PAID_ORDER_STATUSES } from '../utils/financialCalculations';
import {
    playNewOrderSound,
    ADMIN_SOUND_OPTIONS,
    getSavedAdminSound,
    setSavedAdminSound
} from '../utils/printComanda';
import {
    Settings, LogOut, Bell, Calculator, Flame, Volume2, VolumeX,
    CheckCircle2, Clock, Delete, RotateCcw, Plus, Minus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import OrdersManager from '../components/admin/OrdersManager';
import './POSPage.css';

// Nombres preferidos para los 8 botones gigantes de memoria muscular
const TOP_8_MATCHERS = [
    { match: 'muzzarella', color: '#ea580c', short: 'Muzza' },
    { match: 'especial', color: '#dc2626', short: 'Especial' },
    { match: 'napolitana', color: '#d97706', short: 'Napolitana' },
    { match: 'fugazzeta', color: '#7c3aed', short: 'Fugazzeta' },
    { match: 'empanada carne', color: '#b45309', short: 'Emp. Carne' },
    { match: 'jamón y queso', color: '#0284c7', short: 'Emp. J&Q' },
    { match: 'coca', color: '#16a34a', short: 'Coca 1.5L' },
    { match: 'fainá', color: '#4f46e5', short: 'Fainá' }
];

const FALLBACK_COLORS = ['#ea580c', '#dc2626', '#d97706', '#7c3aed', '#b45309', '#0284c7', '#16a34a', '#4f46e5'];

const POSPage = () => {
    const [mode, setMode] = useState('comandas'); // 'comandas' | 'monto' | 'top8'
    const [todaySales, setTodaySales] = useState(0);
    const [pendingCount, setPendingCount] = useState(0);
    const [latestPendingId, setLatestPendingId] = useState(null);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [selectedSound, setSelectedSound] = useState(getSavedAdminSound());

    // Estado de Monto Rápido (calculadora gigante)
    const [amountStr, setAmountStr] = useState('');
    const [savingQuick, setSavingQuick] = useState(false);

    // Estado de Top 8 Botones Gigantes
    const [topProducts, setTopProducts] = useState([]);
    const [topCart, setTopCart] = useState([]);

    const knownPendingRef = useRef(new Set());
    const initPollRef = useRef(false);

    const { signOut } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    useEffect(() => {
        loadTopProducts();
        pollLiveStatus();
        const timer = setInterval(pollLiveStatus, 5000);
        return () => clearInterval(timer);
    }, [soundEnabled]);

    const loadTopProducts = async () => {
        try {
            const { data } = await supabase
                .from('productos')
                .select('id, nombre, precio')
                .order('id', { ascending: true });

            const list = data || [];
            const picked = [];
            const usedIds = new Set();

            for (const rule of TOP_8_MATCHERS) {
                const found = list.find(
                    (p) => !usedIds.has(p.id) && p.nombre.toLowerCase().includes(rule.match)
                );
                if (found) {
                    usedIds.add(found.id);
                    picked.push({ ...found, color: rule.color, shortLabel: rule.short });
                }
            }

            // Completar hasta 8 si faltó alguno
            for (const p of list) {
                if (picked.length >= 8) break;
                if (!usedIds.has(p.id)) {
                    usedIds.add(p.id);
                    picked.push({
                        ...p,
                        color: FALLBACK_COLORS[picked.length % FALLBACK_COLORS.length],
                        shortLabel: p.nombre.replace(/^Pizza\s+/i, '').slice(0, 14)
                    });
                }
            }

            setTopProducts(picked);
        } catch (err) {
            console.error('Error cargando Top 8:', err);
        }
    };

    const pollLiveStatus = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];

            const [{ data: pendingData }, { data: salesData }] = await Promise.all([
                supabase
                    .from('ventas')
                    .select('id, estado')
                    .eq('estado', 'pendiente')
                    .order('created_at', { ascending: false }),
                supabase
                    .from('ventas')
                    .select('total, estado')
                    .in('estado', PAID_ORDER_STATUSES)
                    .gte('fecha', today)
            ]);

            const pendings = pendingData || [];
            setPendingCount(pendings.length);
            setLatestPendingId(pendings[0]?.id || null);

            if (initPollRef.current) {
                const brandNew = pendings.filter((p) => !knownPendingRef.current.has(p.id));
                if (brandNew.length > 0) {
                    if (soundEnabled) playNewOrderSound();
                    toast.success(`🔔 ¡Nuevo pedido recibido! (#${brandNew[0].id})`);
                }
            }
            knownPendingRef.current = new Set(pendings.map((p) => p.id));
            initPollRef.current = true;

            const total = (salesData || []).reduce((sum, s) => sum + Number(s.total || 0), 0);
            setTodaySales(total);
        } catch (err) {
            console.error('Error en polling mostrador:', err);
        }
    };

    // --- Lógica Teclado Numérico Gigante ---
    const handleKeyPress = (val) => {
        if (val === 'C') {
            setAmountStr('');
            return;
        }
        if (val === 'BACK') {
            setAmountStr((prev) => prev.slice(0, -1));
            return;
        }
        if (amountStr.length >= 7) return;
        if (amountStr === '' && (val === '0' || val === '00')) return;
        setAmountStr((prev) => prev + val);
    };

    const quickAmount = Number(amountStr || 0);

    const handleQuickCharge = async (metodoPago, estado) => {
        if (quickAmount <= 0 || savingQuick) return;
        setSavingQuick(true);
        try {
            const { error } = await supabase.from('ventas').insert({
                total: quickAmount,
                cliente_nombre: 'Mostrador Rápido',
                metodo_pago: metodoPago,
                estado,
                detalles: {
                    items: [{ nombre: 'Venta Rápida Mostrador', cantidad: 1, precio: quickAmount }],
                    tipo_entrega: 'retiro',
                    direccion_envio: 'Mostrador'
                },
                notas: estado === 'pendiente' ? 'Monto rápido — Paga al recibir' : 'Cobro rápido mostrador'
            });

            if (error) throw error;

            if (estado === 'entregado') {
                toast.success(`✅ Cobrado $${quickAmount.toLocaleString('es-AR')} (${metodoPago})`);
            } else {
                toast.success(`⏳ Orden pendiente por $${quickAmount.toLocaleString('es-AR')} creada`);
            }
            setAmountStr('');
            pollLiveStatus();
        } catch (err) {
            toast.error('Error al guardar: ' + err.message);
        } finally {
            setSavingQuick(false);
        }
    };

    // --- Lógica Top 8 Botones Gigantes ---
    const getTopQty = (id) => topCart.find((i) => i.id === id)?.cantidad || 0;

    const addTopProduct = (prod) => {
        setTopCart((prev) => {
            const exists = prev.find((i) => i.id === prod.id);
            if (exists) {
                return prev.map((i) => (i.id === prod.id ? { ...i, cantidad: i.cantidad + 1 } : i));
            }
            return [...prev, { ...prod, cantidad: 1 }];
        });
    };

    const updateTopQty = (id, delta) => {
        setTopCart((prev) =>
            prev
                .map((i) => (i.id === id ? { ...i, cantidad: i.cantidad + delta } : i))
                .filter((i) => i.cantidad > 0)
        );
    };

    const topTotal = topCart.reduce((sum, i) => sum + Number(i.precio || 0) * i.cantidad, 0);
    const topItemsCount = topCart.reduce((sum, i) => sum + i.cantidad, 0);

    const handleTopOrder = async (estado) => {
        if (topCart.length === 0 || savingQuick) return;
        setSavingQuick(true);
        try {
            const { data: venta, error } = await supabase
                .from('ventas')
                .insert({
                    total: topTotal,
                    cliente_nombre: 'Mostrador Top 8',
                    metodo_pago: 'Efectivo',
                    estado,
                    detalles: {
                        items: topCart.map((i) => ({
                            id: i.id,
                            nombre: i.nombre,
                            precio: Number(i.precio),
                            cantidad: i.cantidad,
                            quantity: i.cantidad
                        })),
                        tipo_entrega: 'retiro',
                        direccion_envio: 'Mostrador'
                    },
                    notas: estado === 'pendiente' ? 'Mostrador — Paga al recibir' : 'Cobrado en mostrador'
                })
                .select()
                .single();

            if (error) throw error;

            if (venta?.id) {
                const detalles = topCart.map((i) => ({
                    venta_id: venta.id,
                    producto_id: i.id,
                    cantidad: i.cantidad,
                    precio_unitario: Number(i.precio),
                    subtotal: Number(i.precio) * i.cantidad
                }));
                await supabase.from('detalle_ventas').insert(detalles);
            }

            if (estado === 'entregado') {
                toast.success(`✅ Cobrado $${topTotal.toLocaleString('es-AR')}`);
            } else {
                toast.success(`🛵 Orden #${venta?.id || ''} creada como Pendiente`);
            }
            setTopCart([]);
            pollLiveStatus();
        } catch (err) {
            toast.error('Error al guardar: ' + err.message);
        } finally {
            setSavingQuick(false);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <div style={{ minHeight: '100vh', background: '#121212', color: '#fff', paddingBottom: '40px' }}>
            {/* Barra superior limpia */}
            <header style={{
                position: 'sticky',
                top: 0,
                zIndex: 40,
                background: 'rgba(18, 18, 20, 0.95)',
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
                padding: '12px 16px'
            }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>🍕 Lo de Clau — Mostrador</div>
                        <div style={{ fontSize: '0.8rem', color: '#4ade80', fontWeight: 700 }}>
                            Cobrado hoy: ${todaySales.toLocaleString('es-AR')}
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <select
                            value={selectedSound}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSelectedSound(val);
                                setSavedAdminSound(val);
                                playNewOrderSound(val);
                            }}
                            title="Sonido de alerta"
                            style={{
                                padding: '7px 10px',
                                borderRadius: '10px',
                                background: '#1e1e22',
                                border: '1px solid rgba(255,255,255,0.16)',
                                color: '#fff',
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            {ADMIN_SOUND_OPTIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>{opt.label}</option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => {
                                const next = !soundEnabled;
                                setSoundEnabled(next);
                                if (next) playNewOrderSound(selectedSound);
                            }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '8px 12px',
                                borderRadius: '10px',
                                background: soundEnabled ? 'rgba(74, 222, 128, 0.16)' : 'rgba(255,255,255,0.07)',
                                border: soundEnabled ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(255,255,255,0.14)',
                                color: soundEnabled ? '#4ade80' : '#9ca3af',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                cursor: 'pointer'
                            }}
                        >
                            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                            <span className="hidden sm:inline">{soundEnabled ? 'Campana ON' : 'Campana OFF'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate('/admin')}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '8px 12px',
                                borderRadius: '10px',
                                background: 'rgba(255,255,255,0.08)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                color: '#fff',
                                fontWeight: 600,
                                fontSize: '0.82rem',
                                cursor: 'pointer'
                            }}
                        >
                            <Settings size={16} /> Admin
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Cerrar sesión"
                            style={{
                                padding: '8px',
                                borderRadius: '10px',
                                background: 'rgba(255,255,255,0.06)',
                                border: '1px solid rgba(255,255,255,0.12)',
                                color: '#d1d5db',
                                cursor: 'pointer'
                            }}
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>

                {/* Banner de alerta si entra un pedido web mientras estás en Monto Rápido o Top 8 */}
                {pendingCount > 0 && mode !== 'comandas' && (
                    <div style={{ maxWidth: '1100px', margin: '10px auto 0' }}>
                        <button
                            type="button"
                            onClick={() => setMode('comandas')}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                border: '1px solid #f59e0b',
                                background: 'linear-gradient(90deg, #d97706, #ea580c)',
                                color: '#fff',
                                fontWeight: 800,
                                fontSize: '0.95rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                cursor: 'pointer'
                            }}
                        >
                            <span>🔔 ¡TENÉS {pendingCount} PEDIDO(S) NUEVO(S){latestPendingId ? ` (#${latestPendingId})` : ''}!</span>
                            <span style={{ background: 'rgba(0,0,0,0.28)', padding: '4px 10px', borderRadius: '999px', fontSize: '0.82rem' }}>
                                Ver e Imprimir →
                            </span>
                        </button>
                    </div>
                )}

                {/* Selector de los 3 modos grandes */}
                <div style={{ maxWidth: '1100px', margin: '12px auto 0', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                    <button
                        type="button"
                        onClick={() => setMode('comandas')}
                        style={modeTabStyle(mode === 'comandas')}
                    >
                        <Bell size={17} />
                        <span>Comandas {pendingCount > 0 ? `(${pendingCount})` : ''}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('monto')}
                        style={modeTabStyle(mode === 'monto')}
                    >
                        <Calculator size={17} />
                        <span>⚡ Monto Rápido</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('top8')}
                        style={modeTabStyle(mode === 'top8')}
                    >
                        <Flame size={17} />
                        <span>🍕 Top 8</span>
                    </button>
                </div>
            </header>

            {/* Contenido principal */}
            <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '16px' }}>
                {/* MODO 1: MONITOR DE COMANDAS EN VIVO */}
                {mode === 'comandas' && <OrdersManager />}

                {/* MODO 2: MONTO RÁPIDO (TECLADO NUMÉRICO GIGANTE) */}
                {mode === 'monto' && (
                    <div style={{ maxWidth: '420px', margin: '8px auto' }}>
                        {/* Visor grande */}
                        <div style={{
                            background: '#19191b',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '20px',
                            padding: '20px',
                            textAlign: 'right',
                            marginBottom: '14px'
                        }}>
                            <div style={{ fontSize: '0.78rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                Monto de la venta
                            </div>
                            <div style={{ fontSize: '2.7rem', fontWeight: 900, color: quickAmount > 0 ? '#f5a623' : '#52525b', lineHeight: 1.15, marginTop: '4px' }}>
                                ${quickAmount.toLocaleString('es-AR')}
                            </div>
                        </div>

                        {/* Teclado gigante */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'BACK'].map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => handleKeyPress(key)}
                                    style={{
                                        height: '64px',
                                        borderRadius: '16px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        background: key === 'BACK' ? 'rgba(239, 68, 68, 0.16)' : '#1e1e22',
                                        color: key === 'BACK' ? '#f87171' : '#fff',
                                        fontSize: '1.45rem',
                                        fontWeight: 800,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {key === 'BACK' ? <Delete size={24} /> : key}
                                </button>
                            ))}
                        </div>

                        {/* Botones de acción instantánea */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                            <button
                                type="button"
                                disabled={quickAmount <= 0 || savingQuick}
                                onClick={() => handleQuickCharge('Efectivo', 'entregado')}
                                style={quickActionStyle('#16a34a', quickAmount <= 0)}
                            >
                                💵 Efectivo
                            </button>
                            <button
                                type="button"
                                disabled={quickAmount <= 0 || savingQuick}
                                onClick={() => handleQuickCharge('Transferencia', 'entregado')}
                                style={quickActionStyle('#0284c7', quickAmount <= 0)}
                            >
                                🏦 Transferencia
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px' }}>
                            <button
                                type="button"
                                disabled={quickAmount <= 0 || savingQuick}
                                onClick={() => handleQuickCharge('Efectivo', 'pendiente')}
                                style={{
                                    padding: '14px',
                                    borderRadius: '14px',
                                    border: '1px solid rgba(245, 158, 11, 0.5)',
                                    background: 'rgba(245, 158, 11, 0.15)',
                                    color: '#fbbf24',
                                    fontWeight: 800,
                                    fontSize: '0.92rem',
                                    cursor: quickAmount <= 0 ? 'not-allowed' : 'pointer',
                                    opacity: quickAmount <= 0 ? 0.45 : 1
                                }}
                            >
                                ⏳ Paga al recibir (Pendiente)
                            </button>
                            <button
                                type="button"
                                onClick={() => handleKeyPress('C')}
                                title="Limpiar"
                                style={{
                                    padding: '14px 18px',
                                    borderRadius: '14px',
                                    border: '1px solid rgba(255,255,255,0.14)',
                                    background: '#1e1e22',
                                    color: '#9ca3af',
                                    cursor: 'pointer'
                                }}
                            >
                                <RotateCcw size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* MODO 3: TOP 8 BOTONES GIGANTES */}
                {mode === 'top8' && (
                    <div style={{ maxWidth: '720px', margin: '4px auto' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '18px' }} className="sm:!grid-cols-4">
                            {topProducts.map((prod) => {
                                const qty = getTopQty(prod.id);
                                return (
                                    <div
                                        key={prod.id}
                                        style={{
                                            borderRadius: '18px',
                                            background: prod.color,
                                            padding: '16px 12px',
                                            minHeight: '118px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            boxShadow: qty > 0 ? '0 0 0 3px #fff' : '0 6px 16px rgba(0,0,0,0.3)',
                                            position: 'relative',
                                            cursor: 'pointer'
                                        }}
                                        onClick={() => addTopProduct(prod)}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 900, fontSize: '1.08rem', lineHeight: 1.15, color: '#fff' }}>
                                                {prod.shortLabel}
                                            </div>
                                            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'rgba(255,255,255,0.9)', marginTop: '4px' }}>
                                                ${Number(prod.precio).toLocaleString('es-AR')}
                                            </div>
                                        </div>

                                        {qty > 0 ? (
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    background: 'rgba(0,0,0,0.38)',
                                                    borderRadius: '10px',
                                                    padding: '4px 6px',
                                                    marginTop: '8px'
                                                }}
                                            >
                                                <button type="button" onClick={() => updateTopQty(prod.id, -1)} style={miniBtn}>
                                                    <Minus size={15} />
                                                </button>
                                                <span style={{ fontWeight: 900, fontSize: '1.05rem' }}>{qty}</span>
                                                <button type="button" onClick={() => updateTopQty(prod.id, 1)} style={miniBtn}>
                                                    <Plus size={15} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.8)', marginTop: '8px' }}>
                                                + Tocar para sumar
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Barra de confirmación del Top 8 */}
                        {topItemsCount > 0 && (
                            <div style={{
                                background: '#19191b',
                                border: '1px solid rgba(255,255,255,0.14)',
                                borderRadius: '18px',
                                padding: '16px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: '#d1d5db', fontWeight: 700 }}>
                                        {topItemsCount} {topItemsCount === 1 ? 'ítem' : 'ítems'} seleccionados
                                    </span>
                                    <span style={{ color: '#f5a623', fontWeight: 900, fontSize: '1.4rem' }}>
                                        ${topTotal.toLocaleString('es-AR')}
                                    </span>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    <button
                                        type="button"
                                        disabled={savingQuick}
                                        onClick={() => handleTopOrder('entregado')}
                                        style={quickActionStyle('#16a34a', false)}
                                    >
                                        <CheckCircle2 size={18} /> Ya pagó
                                    </button>
                                    <button
                                        type="button"
                                        disabled={savingQuick}
                                        onClick={() => handleTopOrder('pendiente')}
                                        style={quickActionStyle('#d97706', false)}
                                    >
                                        <Clock size={18} /> Paga al recibir
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setTopCart([])}
                                    style={{ background: 'transparent', border: 'none', color: '#9ca3af', fontSize: '0.82rem', cursor: 'pointer' }}
                                >
                                    Limpiar selección
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

const modeTabStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '11px 8px',
    borderRadius: '12px',
    border: active ? '1px solid #e44d26' : '1px solid rgba(255,255,255,0.12)',
    background: active ? '#e44d26' : '#1c1c20',
    color: '#fff',
    fontWeight: 800,
    fontSize: '0.86rem',
    cursor: 'pointer'
});

const quickActionStyle = (bg, disabled) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '15px 12px',
    borderRadius: '14px',
    border: 'none',
    background: bg,
    color: '#fff',
    fontWeight: 800,
    fontSize: '0.96rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1
});

const miniBtn = {
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    border: 'none',
    background: 'rgba(255,255,255,0.2)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
};

export default POSPage;
