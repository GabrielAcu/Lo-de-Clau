
import React from 'react';
import { useCart } from '../context/CartContext';
import { ShoppingCart, X, Plus, Minus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
    const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, total, clearCart } = useCart();
    const { user, profile } = useAuth();
    const navigate = useNavigate();

    if (!isCartOpen) {
        if (cart.length === 0) return null;
        return (
            <button
                onClick={() => setIsCartOpen(true)}
                className="floating-cart-btn"
            >
                <ShoppingCart size={24} />
                <span className="cart-badge">{cart.reduce((acc, item) => acc + item.quantity, 0)}</span>
            </button>
        );
    }

    const handleCheckout = async () => {
        if (!user) {
            alert('Por favor inicia sesión para realizar el pedido.');
            navigate('/login');
            setIsCartOpen(false);
            return;
        }

        // 1. Save to Supabase
        const orderData = {
            user_id: user.id,
            productos: cart,
            total: total,
            estado: 'pendiente',
            direccion_envio: profile?.direccion || 'No especificada',
            metodo_pago: 'Efectivo / Transferencia' // Simplified for now
        };

        const { error } = await supabase.from('pedidos').insert(orderData);

        if (error) {
            alert('Error al guardar el pedido: ' + error.message);
            return;
        }

        // 2. Build WhatsApp Message
        const itemsList = cart.map(item => `- ${item.quantity}x ${item.nombre} ($${item.precio * item.quantity})`).join('%0A');
        const message = `Hola! Quiero realizar un pedido:%0A%0A${itemsList}%0A%0ATotal: $${total}%0A%0ADirección: ${orderData.direccion_envio}%0ANombre: ${profile?.nombre || 'Usuario'}`;

        const phoneNumber = "5491160426111";
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

        // 3. Clear Cart and Redirect
        clearCart();
        setIsCartOpen(false);
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="cart-overlay">
            <div className="cart-sidebar">
                <div className="cart-header">
                    <h3>Tu Pedido</h3>
                    <button onClick={() => setIsCartOpen(false)} className="close-cart"><X /></button>
                </div>

                <div className="cart-items">
                    {cart.length === 0 ? (
                        <p className="empty-cart-msg">Tu carrito está vacío.</p>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="cart-item">
                                <div className="cart-item-details">
                                    <h4>{item.nombre}</h4>
                                    <p>${item.precio * item.quantity}</p>
                                </div>
                                <div className="cart-controls">
                                    <button onClick={() => updateQuantity(item.id, -1)} disabled={item.quantity <= 1}><Minus size={16} /></button>
                                    <span>{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.id, 1)}><Plus size={16} /></button>
                                    <button onClick={() => removeFromCart(item.id)} className="remove-btn"><Trash2 size={16} /></button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-total">
                            <span>Total:</span>
                            <span>${total}</span>
                        </div>
                        <button onClick={handleCheckout} className="checkout-btn">
                            Confirmar Pedido (WhatsApp)
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
