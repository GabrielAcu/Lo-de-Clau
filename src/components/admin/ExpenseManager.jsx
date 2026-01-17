import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './ExpenseManager.css';

const CATEGORIES = [
    { id: 'insumos', label: '🌾 Insumos', icon: '🌾' },
    { id: 'servicios', label: '💡 Servicios', icon: '💡' },
    { id: 'alquiler', label: '🏠 Alquiler', icon: '🏠' },
    { id: 'packaging', label: '📦 Packaging', icon: '📦' },
    { id: 'delivery', label: '🛵 Delivery', icon: '🛵' },
    { id: 'personal', label: '👥 Personal', icon: '👥' },
    { id: 'otros', label: '🔧 Otros', icon: '🔧' }
];

const ExpenseManager = () => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        categoria: 'insumos',
        descripcion: '',
        monto: '',
        fecha: new Date().toISOString().split('T')[0],
        proveedor: ''
    });

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('gastos')
            .select('*')
            .order('fecha', { ascending: false });

        if (!error) {
            setExpenses(data);
        }
        setLoading(false);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.monto || !formData.descripcion) return;

        const { error } = await supabase
            .from('gastos')
            .insert([{
                ...formData,
                monto: parseFloat(formData.monto)
            }]);

        if (!error) {
            setFormData({
                categoria: 'insumos',
                descripcion: '',
                monto: '',
                fecha: new Date().toISOString().split('T')[0],
                proveedor: ''
            });
            fetchExpenses();
        } else {
            alert("Error al guardar el gasto: " + error.message);
        }
    };

    const totalMes = expenses.reduce((sum, exp) => sum + parseFloat(exp.monto), 0);

    return (
        <div className="expense-manager">
            <h2>Gestor de Gastos</h2>

            <div className="expense-form-container">
                <h3>Registrar Gasto</h3>
                <form className="expense-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Categoría</label>
                        <select name="categoria" value={formData.categoria} onChange={handleChange}>
                            {CATEGORIES.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Fecha</label>
                        <input
                            type="date"
                            name="fecha"
                            value={formData.fecha}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group full-width">
                        <label>Descripción</label>
                        <input
                            type="text"
                            name="descripcion"
                            placeholder="Ej: Harina 000 - 25kg"
                            value={formData.descripcion}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Monto ($)</label>
                        <input
                            type="number"
                            name="monto"
                            placeholder="0.00"
                            step="0.01"
                            value={formData.monto}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Proveedor (Opcional)</label>
                        <input
                            type="text"
                            name="proveedor"
                            placeholder="Ej: Molino San José"
                            value={formData.proveedor}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group full-width">
                        <button type="submit" className="save-btn">Guardar Gasto</button>
                    </div>
                </form>
            </div>

            <div className="expense-list-container">
                <div className="list-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3>Gastos del Mes</h3>
                    <div className="total-highlight" style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#d32f2f' }}>
                        Total: ${totalMes.toLocaleString()}
                    </div>
                </div>

                {loading ? (
                    <p>Cargando gastos...</p>
                ) : (
                    <div className="expense-list">
                        {expenses.map(expense => (
                            <div key={expense.id} className="expense-item">
                                <div className="expense-info">
                                    <h4>{CATEGORIES.find(c => c.id === expense.categoria)?.icon} {expense.descripcion}</h4>
                                    <p>{new Date(expense.fecha).toLocaleDateString()} - {expense.proveedor || 'Sin proveedor'}</p>
                                </div>
                                <div className="expense-amount">
                                    -${parseFloat(expense.id ? expense.monto : 0).toLocaleString()}
                                </div>
                            </div>
                        ))}
                        {expenses.length === 0 && <p style={{ textAlign: 'center', color: '#888' }}>No hay gastos registrados este mes.</p>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExpenseManager;
