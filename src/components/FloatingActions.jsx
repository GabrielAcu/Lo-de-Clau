
import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';

const FloatingActions = () => {
    const phoneNumber = "5491160426111"; // Format for links

    return (
        <div className="floating-actions">
            <a
                href={`https://wa.me/${phoneNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="floating-btn whatsapp-btn-img"
                aria-label="Contactar por WhatsApp"
            >
                <img src="/img/logoWhatasapp.png" alt="WhatsApp" />
            </a>
            <a
                href={`tel:+${phoneNumber}`}
                className="floating-btn phone-btn"
                aria-label="Llamar por teléfono"
            >
                <Phone size={32} />
            </a>
        </div>
    );
};

export default FloatingActions;
