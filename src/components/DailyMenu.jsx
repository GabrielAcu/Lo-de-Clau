import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, CalendarDays, Plus, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

const DAYS = [
    { id: 1, name: 'Lunes', short: 'Lun' },
    { id: 2, name: 'Martes', short: 'Mar' },
    { id: 3, name: 'Miércoles', short: 'Mié' },
    { id: 4, name: 'Jueves', short: 'Jue' },
    { id: 5, name: 'Viernes', short: 'Vie' },
    { id: 6, name: 'Sábado', short: 'Sáb' },
    { id: 7, name: 'Domingo', short: 'Dom' }
];

// Platos sugeridos por defecto si todavía no se cargó un menú del día en la base de datos
const DEFAULT_DAILY_PLATES = {
    1: [
        { id: 'def-1a', nombre: 'Milanesa con Papas', descripcion: 'Milanesa casera crocante acompañada de papas doradas.', precio: 8200, imagen_url: '/2018/10/Milanesa-con-papas.jpg' },
        { id: 'def-1b', nombre: 'Arroz con Pollo', descripcion: 'Arroz casero con pollo y vegetales frescos.', precio: 7500, imagen_url: '/2018/09/Arroz-con-pollo.jpg' }
    ],
    2: [
        { id: 'def-2a', nombre: 'Lentejas a la Española', descripcion: 'Guiso casero abundante bien condimentado.', precio: 7800, imagen_url: '/2018/10/Lentejas-a-la-española.jpg' },
        { id: 'def-2b', nombre: 'Pata y Muslo con Papas', descripcion: 'Pollo al horno dorado con papas.', precio: 7200, imagen_url: '/2018/10/PATA-MUSLO-PAPAS.png' }
    ],
    3: [
        { id: 'def-3a', nombre: 'Pechugas con Papas', descripcion: 'Pechuga jugosa al horno con guarnición de papas.', precio: 7500, imagen_url: '/2018/10/PECHUGAS-CON-PAPAS.png' },
        { id: 'def-3b', nombre: 'Pizza Muzzarella', descripcion: 'Clásica pizza casera recién salida del horno.', precio: 8000, imagen_url: '/2018/08/Muzza-prueba.jpg' }
    ],
    4: [
        { id: 'def-4a', nombre: 'Arroz con Pollo', descripcion: 'Receta tradicional casera en porción generosa.', precio: 7500, imagen_url: '/2018/09/Arroz-con-pollo.jpg' },
        { id: 'def-4b', nombre: 'Sándwich de Milanesa', descripcion: 'En pan fresco con lechuga y tomate.', precio: 6800, imagen_url: '/2018/10/Sandwich-de-milanesa.jpg' }
    ],
    5: [
        { id: 'def-5a', nombre: 'Pizza Especial', descripcion: 'Muzzarella, jamón cocido y morrones asados.', precio: 9500, imagen_url: '/2018/10/Muzza-jamon-morrones-prueba.jpg' },
        { id: 'def-5b', nombre: 'Empanadas de Carne a Cuchillo', descripcion: 'Jugosas y caseras al horno.', precio: 1350, imagen_url: '/2018/10/Carne-a-cuchillo.jpg' }
    ],
    6: [
        { id: 'def-6a', nombre: 'Pollo Entero al Spiedo', descripcion: 'Ideal para compartir en familia.', precio: 14500, imagen_url: '/2018/09/Pollo-entero.jpg' },
        { id: 'def-6b', nombre: 'Pizza Fugazzeta Rellena', descripcion: 'Doble masa rellena con abundante muzzarella.', precio: 11500, imagen_url: '/2018/10/Fugazzeta-rellena.jpg' }
    ],
    7: [
        { id: 'def-7a', nombre: 'Pollo Entero al Spiedo', descripcion: 'Clásico de domingo con papas al horno.', precio: 14500, imagen_url: '/2018/09/Pollo-entero.jpg' },
        { id: 'def-7b', nombre: 'Flan Casero', descripcion: 'El postre ideal para cerrar el almuerzo.', precio: 3200, imagen_url: '/2018/09/Flan-casero.jpg' }
    ]
};

const DailyMenu = () => {
    const todayIndex = new Date().getDay();
    const initialDay = todayIndex === 0 ? 7 : todayIndex;
    const [selectedDay, setSelectedDay] = useState(initialDay);
    const [menu, setMenu] = useState(null);
    const [plates, setPlates] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        fetchMenu(selectedDay);
    }, [selectedDay]);

    const fetchMenu = async (dayId) => {
        setLoading(true);
        try {
            const { data: menuData, error: menuError } = await supabase
                .from('menu_diario')
                .select('*')
                .eq('dia_semana', dayId)
                .single();

            if (menuError) throw menuError;

            if (menuData) {
                setMenu(menuData);
                const { data: platesData, error: platesError } = await supabase
                    .from('platos_menu')
                    .select('*')
                    .eq('menu_id', menuData.id);

                if (platesError) throw platesError;
                setPlates(platesData && platesData.length > 0 ? platesData : (DEFAULT_DAILY_PLATES[dayId] || []));
            } else {
                setMenu(null);
                setPlates(DEFAULT_DAILY_PLATES[dayId] || []);
            }
        } catch (error) {
            console.error('Error fetching daily menu:', error?.message || error);
            setMenu(null);
            setPlates(DEFAULT_DAILY_PLATES[dayId] || []);
        } finally {
            setLoading(false);
        }
    };

    const selectedDayObj = DAYS.find((d) => d.id === selectedDay);

    return (
        <section id="diario" aria-label="Plato del Día" className="scroll-mt-32">
            <div className="bg-[#19191b] border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-[#e44d26]/10 rounded-full blur-[100px] pointer-events-none" />

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 relative z-10">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold text-[#f5a623]">
                            <Sparkles size={14} /> Recomendación del chef
                        </span>
                        <h2
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="text-3xl md:text-4xl font-bold text-white mt-1"
                        >
                            {menu?.titulo || `Plato del Día — ${selectedDayObj?.name}`}
                        </h2>
                    </div>

                    {/* Selector de días */}
                    <div className="flex flex-wrap gap-2">
                        {DAYS.map((day) => {
                            const isActive = selectedDay === day.id;
                            return (
                                <button
                                    key={day.id}
                                    type="button"
                                    onClick={() => setSelectedDay(day.id)}
                                    className={`px-3.5 py-2 rounded-full text-xs md:text-sm font-semibold transition-all cursor-pointer border ${
                                        isActive
                                            ? 'bg-[#e44d26] text-white border-[#e44d26] shadow-md shadow-[#e44d26]/25'
                                            : 'bg-white/[0.04] text-gray-300 border-white/10 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <span className="hidden sm:inline">{day.name}</span>
                                    <span className="sm:hidden">{day.short}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Contenido de platos */}
                <div className="relative z-10">
                    {loading ? (
                        <div className="flex items-center justify-center py-12 text-gray-400 gap-3">
                            <Loader2 className="animate-spin text-[#e44d26]" size={28} />
                            <span>Cargando platos del día...</span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {plates.map((plate) => {
                                const precio = Number(plate.precio ?? plate.price ?? 0);
                                return (
                                    <div
                                        key={plate.id}
                                        className="group flex flex-col sm:flex-row bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-2xl overflow-hidden transition-all duration-300"
                                    >
                                        <div className="w-full sm:w-44 h-44 sm:h-auto flex-shrink-0 overflow-hidden bg-black/30">
                                            <img
                                                src={plate.imagen_url || '/2018/08/bg-cat-platos.png'}
                                                alt={plate.nombre}
                                                loading="lazy"
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        </div>

                                        <div className="flex-1 p-5 flex flex-col justify-between">
                                            <div>
                                                <div className="flex items-center gap-2 text-xs text-[#f5a623] font-semibold uppercase tracking-wider mb-1">
                                                    <CalendarDays size={13} />
                                                    <span>{selectedDayObj?.name}</span>
                                                </div>
                                                <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                                                    {plate.nombre}
                                                </h3>
                                                {plate.descripcion && (
                                                    <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
                                                        {plate.descripcion}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10">
                                                <span className="text-xl font-bold text-[#f5a623]">
                                                    ${precio.toLocaleString('es-AR')}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => addToCart({
                                                        id: plate.id,
                                                        nombre: plate.nombre,
                                                        precio,
                                                        imagen_url: plate.imagen_url
                                                    })}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#e44d26] hover:bg-[#cf3f1a] text-white text-xs md:text-sm font-bold transition-all active:scale-95 cursor-pointer border-0"
                                                >
                                                    <Plus size={16} />
                                                    <span>Agregar</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {menu?.mensaje_final && (
                        <p className="text-center text-sm text-gray-300 italic mt-6">
                            {menu.mensaje_final}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
};

export default DailyMenu;
