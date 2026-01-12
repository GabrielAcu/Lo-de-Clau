import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Utensils } from 'lucide-react';

const DailyMenu = () => {
    const [selectedDay, setSelectedDay] = useState(new Date().getDay() || 1); // Por defecto el día actual (1-7)
    const [menu, setMenu] = useState(null);
    const [plates, setPlates] = useState([]);
    const [loading, setLoading] = useState(false);

    const days = [
        { id: 1, name: 'Lunes' },
        { id: 2, name: 'Martes' },
        { id: 3, name: 'Miércoles' },
        { id: 4, name: 'Jueves' },
        { id: 5, name: 'Viernes' },
        { id: 6, name: 'Sábado' },
        { id: 7, name: 'Domingo' },
    ];

    useEffect(() => {
        fetchMenu(selectedDay);
    }, [selectedDay]);

    const fetchMenu = async (dayId) => {
        setLoading(true);
        try {
            // 1. Obtener el encabezado del menú para el día
            const { data: menuData, error: menuError } = await supabase
                .from('menu_diario')
                .select('*')
                .eq('dia_semana', dayId)
                .single();

            if (menuError && menuError.code !== 'PGRST116') throw menuError;

            setMenu(menuData);

            if (menuData) {
                // 2. Obtener los platos asociados
                const { data: platesData, error: platesError } = await supabase
                    .from('platos_menu')
                    .select('*')
                    .eq('menu_id', menuData.id);

                if (platesError) throw platesError;
                setPlates(platesData || []);
            } else {
                setPlates([]);
            }
        } catch (error) {
            console.error('Error fetching menu:', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="daily-menu-section">
            <div className="days-tabs">
                {days.map((day) => (
                    <button
                        key={day.id}
                        className={`day-tab ${selectedDay === day.id ? 'active' : ''}`}
                        onClick={() => setSelectedDay(day.id)}
                    >
                        {day.name}
                    </button>
                ))}
            </div>

            <div className="menu-display">
                {loading ? (
                    <div className="loading-state">
                        <Loader2 className="animate-spin" size={48} />
                        <p>Cargando menú...</p>
                    </div>
                ) : menu ? (
                    <div className="menu-content">
                        <h3 className="menu-title">{menu.titulo}</h3>
                        <div className="plates-grid">
                            {plates.length > 0 ? (
                                plates.map((plate) => (
                                    <div key={plate.id} className="plate-card">
                                        {plate.imagen_url && (
                                            <div className="plate-image">
                                                <img src={plate.imagen_url} alt={plate.nombre} loading="lazy" />
                                            </div>
                                        )}
                                        <div className="plate-info">
                                            <h4>{plate.nombre}</h4>
                                            <p className="plate-description">{plate.descripcion}</p>
                                            {plate.price && <span className="plate-price">${plate.price}</span>}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-plates">No hay platos cargados para hoy.</p>
                            )}
                        </div>
                        {menu.mensaje_final && <p className="mensaje-final">{menu.mensaje_final}</p>}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Utensils size={48} />
                        <p>Todavía no hay un menú cargado para el {days.find(d => d.id === selectedDay)?.name}.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DailyMenu;
