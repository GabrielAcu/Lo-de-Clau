import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { X, Plus, Minus, Trash2, ShoppingCart, ArrowLeft, Bike, Store, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getFallbackProductImage } from '../utils/categoryIcons';
import { requestPhoneNotifications } from '../utils/notifications';

const Cart = () => {
    const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, total, clearCart } = useCart();
    const { user, profile } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState('cart'); // 'cart' | 'checkout'
    const [submitting, setSubmitting] = useState(false);
    const [savedAddress, setSavedAddress] = useState('');
    const [addressMode, setAddressMode] = useState('saved'); // 'saved' | 'other'
    const [form, setForm] = useState({
        nombre: '',
        telefono: '',
        tipo_entrega: 'delivery', // 'delivery' | 'retiro'
        direccion: '',
        metodo_pago: 'Efectivo',
        aclaracion: ''
    });

    useEffect(() => {
        let localAddr = '';
        try {
            localAddr = localStorage.getItem('lodeclau_saved_address') || '';
        } catch {
            // ignore
        }
        const registeredAddr = profile?.direccion || user?.direccion || localAddr || '';
        setSavedAddress(registeredAddr);
        setAddressMode(registeredAddr ? 'saved' : 'other');

        if (profile || user) {
            setForm((prev) => ({
                ...prev,
                nombre: prev.nombre || profile?.nombre || user?.nombre || '',
                telefono: prev.telefono || profile?.telefono || user?.telefono || '',
                direccion: prev.direccion || registeredAddr
            }));
        } else if (registeredAddr) {
            setForm((prev) => ({ ...prev, direccion: prev.direccion || registeredAddr }));
        }
    }, [profile, user, isCartOpen]);

    useEffect(() => {
        if (!isCartOpen) {
            setStep('cart');
        }
    }, [isCartOpen]);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (submitting || cart.length === 0) return;

        if (!form.nombre.trim()) {
            alert('Por favor ingresá tu nombre');
            return;
        }
        const selectedDeliveryAddress = addressMode === 'saved' && savedAddress
            ? savedAddress
            : form.direccion.trim();

        if (form.tipo_entrega === 'delivery' && !selectedDeliveryAddress) {
            alert('Por favor ingresá tu dirección para el envío');
            return;
        }

        setSubmitting(true);
        // Pedir permiso de notificaciones del teléfono en el gesto del usuario al confirmar pedido
        requestPhoneNotifications().catch(() => {});
        try {
            const direccionFinal = form.tipo_entrega === 'delivery'
                ? selectedDeliveryAddress
                : 'Retiro en el local';

            if (form.tipo_entrega === 'delivery' && selectedDeliveryAddress && !savedAddress) {
                try {
                    localStorage.setItem('lodeclau_saved_address', selectedDeliveryAddress);
                } catch {
                    // ignore
                }
            }

            const ventaData = {
                total: Number(total),
                cliente_nombre: form.nombre.trim(),
                cliente_telefono: form.telefono.trim() || null,
                metodo_pago: form.metodo_pago,
                estado: 'pendiente',
                detalles: {
                    items: cart.map((item) => ({
                        id: item.id,
                        nombre: item.nombre,
                        precio: Number(item.precio),
                        quantity: item.quantity,
                        cantidad: item.quantity
                    })),
                    tipo_entrega: form.tipo_entrega,
                    direccion_envio: direccionFinal,
                    user_id: user?.id || null,
                    mensajes: []
                },
                notas: form.aclaracion.trim() || null
            };

            const { data: ventaCreada, error } = await supabase
                .from('ventas')
                .insert(ventaData)
                .select()
                .single();

            if (error) throw error;

            if (ventaCreada?.id) {
                const detalles = cart.map((item) => ({
                    venta_id: ventaCreada.id,
                    producto_id: typeof item.id === 'number' ? item.id : null,
                    cantidad: item.quantity,
                    precio_unitario: Number(item.precio),
                    subtotal: Number(item.precio) * item.quantity
                }));
                await supabase.from('detalle_ventas').insert(detalles);

                try {
                    localStorage.setItem('lodeclau_last_order_id', String(ventaCreada.id));
                } catch {
                    // ignore storage errors
                }

                clearCart();
                setStep('cart');
                setIsCartOpen(false);
                navigate(`/pedido/${ventaCreada.id}`);
            }
        } catch (err) {
            console.error('Error al enviar pedido:', err);
            alert('No se pudo enviar el pedido: ' + (err.message || 'Intentá nuevamente'));
        } finally {
            setSubmitting(false);
        }
    };

    const sharedProps = {
        cart,
        total,
        step,
        setStep,
        form,
        setForm,
        savedAddress,
        addressMode,
        setAddressMode,
        submitting,
        updateQuantity,
        removeFromCart,
        handlePlaceOrder,
        close: () => setIsCartOpen(false)
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]"
                    />

                    {/* MOBILE BOTTOM SHEET */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 bg-[#1a1a1c] rounded-t-[26px] z-[70] max-h-[90vh] flex flex-col md:hidden border-t border-white/10"
                    >
                        <CartContent {...sharedProps} />
                    </motion.div>

                    {/* DESKTOP SIDEBAR */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed top-0 right-0 bottom-0 w-[420px] bg-[#1a1a1c] z-[70] shadow-2xl hidden md:flex flex-col border-l border-white/10"
                    >
                        <CartContent {...sharedProps} />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

const CartContent = ({
    cart,
    total,
    step,
    setStep,
    form,
    setForm,
    savedAddress,
    addressMode,
    setAddressMode,
    submitting,
    updateQuantity,
    removeFromCart,
    handlePlaceOrder,
    close
}) => (
    <>
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
                {step === 'checkout' && (
                    <button
                        type="button"
                        onClick={() => setStep('cart')}
                        className="p-1.5 rounded-full hover:bg-white/10 text-gray-300 hover:text-white bg-transparent border-0 cursor-pointer"
                    >
                        <ArrowLeft size={20} />
                    </button>
                )}
                <h2 className="text-lg font-bold text-white flex items-center gap-2 m-0">
                    <ShoppingCart className="text-[#e44d26]" size={20} />
                    {step === 'cart' ? 'Tu Pedido' : 'Datos para Enviar'}
                </h2>
            </div>
            <button
                type="button"
                onClick={close}
                className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
            >
                <X size={22} />
            </button>
        </div>

        {/* Body */}
        {step === 'cart' ? (
            <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4 py-12">
                            <ShoppingCart size={44} opacity={0.4} />
                            <p className="m-0">Tu carrito está vacío</p>
                            <button
                                type="button"
                                onClick={close}
                                className="text-[#e44d26] font-bold hover:underline bg-transparent border-0 cursor-pointer"
                            >
                                Ver Menú
                            </button>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <motion.div
                                layout
                                key={item.id}
                                className="bg-white/5 rounded-xl p-3 flex gap-3 items-center border border-white/10"
                            >
                                <div className="w-14 h-14 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                                    <img
                                        src={getFallbackProductImage(item)}
                                        alt={item.nombre}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-semibold text-sm truncate m-0">{item.nombre}</h4>
                                    <p className="text-[#f5a623] font-bold text-sm m-0 mt-0.5">
                                        ${(Number(item.precio) * item.quantity).toLocaleString('es-AR')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-1.5 bg-black/30 rounded-lg p-1">
                                    <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, -1)}
                                        disabled={item.quantity <= 1}
                                        className="w-7 h-7 flex items-center justify-center text-white hover:text-[#e44d26] disabled:opacity-30 bg-transparent border-0 cursor-pointer"
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="text-white font-bold w-5 text-center text-sm">{item.quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, 1)}
                                        className="w-7 h-7 flex items-center justify-center text-white hover:text-[#e44d26] bg-transparent border-0 cursor-pointer"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeFromCart(item.id)}
                                    className="text-gray-400 hover:text-red-400 p-1.5 bg-transparent border-0 cursor-pointer"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </motion.div>
                        ))
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="p-5 border-t border-white/10 bg-[#141416]">
                        <div className="flex justify-between items-end mb-4">
                            <span className="text-gray-400 font-medium">Total</span>
                            <span className="text-2xl font-extrabold text-[#f5a623]">
                                ${Number(total).toLocaleString('es-AR')}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setStep('checkout')}
                            className="w-full bg-[#e44d26] hover:bg-[#cf3f1a] text-white font-bold py-3.5 rounded-xl shadow-lg transition-all cursor-pointer border-0 text-base"
                        >
                            Continuar con mi Pedido →
                        </button>
                    </div>
                )}
            </>
        ) : (
            <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {/* Tipo de entrega */}
                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, tipo_entrega: 'delivery' })}
                            className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
                                form.tipo_entrega === 'delivery'
                                    ? 'bg-[#e44d26] text-white border-[#e44d26]'
                                    : 'bg-white/5 text-gray-300 border-white/10'
                            }`}
                        >
                            <Bike size={18} /> Delivery
                        </button>
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, tipo_entrega: 'retiro' })}
                            className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
                                form.tipo_entrega === 'retiro'
                                    ? 'bg-[#e44d26] text-white border-[#e44d26]'
                                    : 'bg-white/5 text-gray-300 border-white/10'
                            }`}
                        >
                            <Store size={18} /> Retiro en local
                        </button>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Tu Nombre *</label>
                        <input
                            type="text"
                            required
                            placeholder="Ej: Martín Gómez"
                            value={form.nombre}
                            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Teléfono de contacto *</label>
                        <input
                            type="tel"
                            required
                            placeholder="Ej: 11 5555-4444"
                            value={form.telefono}
                            onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                        />
                    </div>

                    {form.tipo_entrega === 'delivery' && (
                        <div className="space-y-2.5">
                            <label className="block text-xs font-semibold text-gray-300">Dirección de envío *</label>

                            {savedAddress && (
                                <div className="space-y-2">
                                    <button
                                        type="button"
                                        onClick={() => setAddressMode('saved')}
                                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-all cursor-pointer ${
                                            addressMode === 'saved'
                                                ? 'bg-[#e44d26]/15 border-[#e44d26] text-white'
                                                : 'bg-white/5 border-white/10 text-gray-300'
                                        }`}
                                    >
                                        <div className="font-bold text-xs text-[#f5a623]">📍 Usar mi domicilio registrado</div>
                                        <div className="mt-0.5 truncate">{savedAddress}</div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAddressMode('other');
                                            if (form.direccion === savedAddress) {
                                                setForm({ ...form, direccion: '' });
                                            }
                                        }}
                                        className={`w-full text-left px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                            addressMode === 'other'
                                                ? 'bg-[#e44d26]/15 border-[#e44d26] text-white'
                                                : 'bg-white/5 border-white/10 text-gray-300'
                                        }`}
                                    >
                                        ✏️ Enviar a otra dirección (ej: casa de un amigo)
                                    </button>
                                </div>
                            )}

                            {(!savedAddress || addressMode === 'other') && (
                                <input
                                    type="text"
                                    required
                                    placeholder="Calle, altura, piso/depto..."
                                    value={form.direccion}
                                    onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                                />
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">¿Cómo vas a pagar?</label>
                        <select
                            value={form.metodo_pago}
                            onChange={(e) => setForm({ ...form, metodo_pago: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#242428] border border-white/15 text-white text-sm"
                        >
                            <option value="Efectivo">💵 Efectivo</option>
                            <option value="Transferencia">🏦 Transferencia</option>
                            <option value="Tarjeta / MercadoPago">💳 Tarjeta / MercadoPago</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Aclaraciones (opcional)</label>
                        <input
                            type="text"
                            placeholder="Ej: Sin aceitunas, timbre roto, pago con $20.000..."
                            value={form.aclaracion}
                            onChange={(e) => setForm({ ...form, aclaracion: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                        />
                    </div>
                </div>

                <div className="p-5 border-t border-white/10 bg-[#141416]">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-gray-400 text-sm">Total a pagar</span>
                        <span className="text-2xl font-extrabold text-[#f5a623]">
                            ${Number(total).toLocaleString('es-AR')}
                        </span>
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer border-0 text-base disabled:opacity-60"
                    >
                        <CheckCircle2 size={20} />
                        {submitting ? 'Enviando a cocina...' : 'Enviar Pedido Ahora'}
                    </button>
                </div>
            </form>
        )}
    </>
);

export default Cart;
