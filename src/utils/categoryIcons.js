import { Pizza, Croissant, Sandwich, Salad, UtensilsCrossed, CakeSlice, Utensils, Drumstick, CupSoda } from 'lucide-react';

export function getCategoryIconComponent(nombre = '') {
    const key = String(nombre).toLowerCase().trim();
    if (key.includes('pizza')) return Pizza;
    if (key.includes('empanada')) return Croissant;
    if (key.includes('pollo')) return Drumstick;
    if (key.includes('bebida')) return CupSoda;
    if (key.includes('sanguche') || key.includes('sandwich')) return Sandwich;
    if (key.includes('guarnici')) return Salad;
    if (key.includes('plato')) return UtensilsCrossed;
    if (key.includes('postre')) return CakeSlice;
    return Utensils;
}

export function getFallbackProductImage(product = {}) {
    if (product.imagen_url) return product.imagen_url;
    if (product.image) return product.image;

    const name = String(product.nombre || '').toLowerCase();
    if (name.includes('muzza') && (name.includes('jam') || name.includes('especial') || name.includes('morr'))) {
        return '/2018/10/Muzza-jamon-morrones-prueba.jpg';
    }
    if (name.includes('especial') && name.includes('pizza')) {
        return '/2018/10/Muzza-jamon-morrones-prueba.jpg';
    }
    if (name.includes('muzza') || name.includes('pizza')) {
        return '/2018/08/Muzza-prueba.jpg';
    }
    if (name.includes('jam') && name.includes('queso')) {
        return '/2018/10/Jamon-y-queso.jpg';
    }
    if (name.includes('carne')) {
        return '/2018/10/Carne-a-cuchillo.jpg';
    }
    if (name.includes('pollo')) {
        return '/2018/10/Pollo-empanada.jpg';
    }
    if (name.includes('empanada')) {
        return '/2018/10/Carne.jpg';
    }
    if (name.includes('flan') || name.includes('postre')) {
        return '/2018/09/Flan-casero.jpg';
    }
    return '/2018/08/bg-cat-platos.png';
}
