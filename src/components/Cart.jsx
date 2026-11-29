import React from 'react';
import { useCart } from '../context/CartContext';
import { X, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Cart = () => {
    const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, total, clearCart } = useCart();
    const { user, profile } = useAuth();
    const navigate = useNavigate();

    // Floating Button for Desktop only (if desired) or redundant if Navbar covers it.
    // Let's keep a floating button only if cart has items and it's NOT open, mostly for visual feedback?
    // Actually, on mobile we have BottomNav. On Desktop we have Navbar. 
    // Let's remove the floating button to clean up UI, assuming Navbar has the trigger.

    const handleCheckout = async () => {
        if (!user) {
            // alert('Por favor inicia sesión para realizar el pedido.');
            // navigate('/login');
            // setIsCartOpen(false);
            // return;
            // Allow guest checkout or prompt login in a better way? 
            // For now, let's keep it simple: redirect to login but maybe persist state?
            if (window.confirm('Necesitas iniciar sesión para confirmar. ¿Ir a login?')) {
                navigate('/login');
                setIsCartOpen(false);
            }
            return;
        }

        const direccionEnvio = profile?.direccion || 'No especificada';
        const ventaData = {
            total: Number(total),
            cliente_nombre: profile?.nombre || user?.nombre || user?.email || 'Cliente Web',
            cliente_telefono: profile?.telefono || user?.telefono || null,
            metodo_pago: 'Efectivo / Transferencia',
            estado: 'pendiente',
            detalles: {
                items: cart.map(item => ({
                    id: item.id,
                    nombre: item.nombre,
                    precio: Number(item.precio),
                    quantity: item.quantity,
                    cantidad: item.quantity
                })),
                direccion_envio: direccionEnvio,
                user_id: user.id
            },
            notas: `Pedido web - Dirección: ${direccionEnvio}`
        };

        const { data: ventaCreada, error } = await supabase
            .from('ventas')
            .insert(ventaData)
            .select()
            .single();

        if (error) {
            alert('Error al guardar el pedido: ' + error.message);
            return;
        }

        if (ventaCreada?.id) {
            const detalles = cart.map(item => ({
                venta_id: ventaCreada.id,
                producto_id: item.id,
                cantidad: item.quantity,
                precio_unitario: Number(item.precio),
                subtotal: Number(item.precio) * item.quantity
            }));
            await supabase.from('detalle_ventas').insert(detalles);
        }

        const itemsList = cart.map(item => `- ${item.quantity}x ${item.nombre} ($${item.precio * item.quantity})`).join('%0A');
        const message = `Hola! Quiero realizar un pedido:%0A%0A${itemsList}%0A%0ATotal: $${total}%0A%0ADirección: ${direccionEnvio}%0ANombre: ${profile?.nombre || user?.nombre || 'Usuario'}`;

        const phoneNumber = "5491160426111";
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

        clearCart();
        setIsCartOpen(false);
        window.open(whatsappUrl, '_blank');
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
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
                    />

                    {/* Cart Container - Responsive Layout */}
                    {/* Mobile: Bottom Sheet (slides up) */}
                    {/* Desktop: Sidebar (slides left) */}
                    <motion.div
                        className="fixed bg-[#1a1a1a] z-[70] shadow-2xl flex flex-col border-t md:border-l border-white/10
                                   bottom-0 left-0 right-0 rounded-t-[20px] max-h-[90vh] h-auto
                                   md:top-0 md:bottom-0 md:left-auto md:right-0 md:w-[400px] md:h-full md:rounded-none md:max-h-none"
                        initial={{ y: "100%", x: 0 }} // Default mobile initial
                        animate={{ y: 0, x: 0 }}
                        exit={{ y: "100%", x: 0 }} // Default mobile exit
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        // Override/Constraint for Desktop via media queries is tricky with basic framer initial/exit.
                        // We can use variants or conditionally render animation props based on window width, 
                        // BUT a simpler CSS-based overrides or separated components might be cleaner.
                        // For this single component, let's try a dynamic style approach or variants.
                        variants={{
                            mobile: { y: "100%", x: 0, opacity: 0 },
                            mobileOpen: { y: 0, x: 0, opacity: 1 },
                            desktop: { x: "100%", y: 0, opacity: 0 },
                            desktopOpen: { x: 0, y: 0, opacity: 1 }
                        }}
                        // We need to know if it's mobile or desktop to choose variant.
                        // CSS media queries don't control Framer state directly.
                        // Let's rely on standard Tailwind classes for positioning, and use a simple "Slide In" that works for both if we orient it right?
                        // Actually, sliding from bottom on desktop looks weird. 
                        // Let's assume Mobile First strictly here for logic:
                        // If we want different animations, strictly we need JS media query or two different motion divs.
                        // Let's go with a Right Slide for sidebar (Desktop) and up slide for Bottom Sheet (Mobile).
                        style={{
                            // Check "window.innerWidth" in render is risky for hydration, but fine for SPA.
                            // Better: use a CSS class for transform origin/direction? No, framer controls transform.
                        }}
                    >
                        {/* Responsive Animation Handler is complex in one go. 
                             Let's split usage: 
                             We will render TWO motion divs? No, duplicate state.
                             Let's stick to a Sidebar style on Desktop, and Sheet on Mobile.
                             We can pass `initial` and `animate` conditionally if we had a hook useWindowSize.
                             For now, let's hardcode a "Right Slide" for simplicity or try to detect.
                             Actually, modern solution: Class-based conditional rendering.
                         */}

                    </motion.div>

                    {/* 
                       Separated implementation for cleaner animation handling without window hooks 
                    */}

                    {/* MOBILE BOTTOM SHEET */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 bg-[#1e1e1e] rounded-t-[30px] z-[70] max-h-[85vh] flex flex-col md:hidden border-t border-white/10"
                    >
                        <CartContent
                            cart={cart}
                            total={total}
                            updateQuantity={updateQuantity}
                            removeFromCart={removeFromCart}
                            handleCheckout={handleCheckout}
                            close={() => setIsCartOpen(false)}
                            mode="mobile"
                        />
                    </motion.div>

                    {/* DESKTOP SIDEBAR */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed top-0 right-0 bottom-0 w-[400px] bg-[#1a1a1a] z-[70] shadow-2xl hidden md:flex flex-col border-l border-white/10"
                    >
                        <CartContent
                            cart={cart}
                            total={total}
                            updateQuantity={updateQuantity}
                            removeFromCart={removeFromCart}
                            handleCheckout={handleCheckout}
                            close={() => setIsCartOpen(false)}
                            mode="desktop"
                        />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// Sub-component for content to reuse logic
const CartContent = ({ cart, total, updateQuantity, removeFromCart, handleCheckout, close, mode }) => (
    <>
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <ShoppingCart className="text-primary" /> Tu Pedido
            </h2>
            <button onClick={close} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                <X size={24} />
            </button>
        </div>

        {/* Scrollable Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
                    <ShoppingCart size={48} opacity={0.5} />
                    <p>Tu carrito está vacío</p>
                    <button onClick={close} className="text-primary font-medium hover:underline">
                        Ver Menú
                    </button>
                </div>
            ) : (
                cart.map(item => (
                    <motion.div
                        layout
                        key={item.id}
                        className="bg-white/5 rounded-xl p-3 flex gap-3 items-center border border-white/5"
                    >
                        {/* Image Thumb */}
                        <div className="w-16 h-16 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                            {item.imagen_url ? (
                                <img src={item.imagen_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">IMG</div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <h4 className="text-white font-medium truncate">{item.nombre}</h4>
                            <p className="text-primary font-bold">${item.precio * item.quantity}</p>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2 bg-black/20 rounded-lg p-1">
                            <button
                                onClick={() => updateQuantity(item.id, -1)}
                                disabled={item.quantity <= 1}
                                className="w-6 h-6 flex items-center justify-center text-white hover:text-primary disabled:opacity-30"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="text-white font-medium w-4 text-center text-sm">{item.quantity}</span>
                            <button
                                onClick={() => updateQuantity(item.id, 1)}
                                className="w-6 h-6 flex items-center justify-center text-white hover:text-primary"
                            >
                                <Plus size={14} />
                            </button>
                        </div>

                        <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-500 p-2">
                            <Trash2 size={18} />
                        </button>
                    </motion.div>
                ))
            )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
            <div className="p-6 border-t border-white/10 bg-[#151515]">
                <div className="flex justify-between items-end mb-4">
                    <span className="text-gray-400">Total</span>
                    <span className="text-3xl font-bold text-primary">${total}</span>
                </div>
                <button
                    onClick={handleCheckout}
                    className="w-full bg-gradient-to-r from-primary to-orange-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-orange-500/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                    Confirmar por WhatsApp
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.592 2.654-.696c1.005.578 1.913.923 3.015.923 3.179 0 5.765-2.587 5.766-5.767.001-3.182-2.584-5.768-5.765-5.768zm7.1 11.233c.097-.247 1.636-2.56 1.748-2.67 1.132-1.127 1.769-2.695 1.769-4.301 0-3.355-2.73-6.085-6.086-6.085s-6.085 2.73-6.085 6.085c0 1.62.652 3.155 1.796 4.27 1.127 1.096 2.597 1.724 4.195 1.724.471 0 .93-.057 1.365-.164l2.977.781-.795-2.899c.732-.885 1.121-1.996 1.116-3.158 0-.012-.001-.024-.001-.036zm-3.518-8.156c-1.986-1.987-5.216-1.987-7.202 0-1.987 1.986-1.987 5.216 0 7.202 1.986 1.987 5.216 1.987 7.202 0 1.987-1.986 1.987-5.216 0-7.202z" />
                    </svg>
                </button>
            </div>
        )}
    </>
);

export default Cart;
