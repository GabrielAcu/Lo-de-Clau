import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './UnitSelector.css';

const UnitSelector = ({
    value,
    onChange,
    unitId,
    showConversion = true,
    disabled = false,
    className = ''
}) => {
    const [units, setUnits] = useState([]);
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [convertedValue, setConvertedValue] = useState(null);

    useEffect(() => {
        if (unitId) {
            loadCompatibleUnits(unitId);
        }
    }, [unitId]);

    useEffect(() => {
        if (value && selectedUnit && unitId) {
            calculateConversion();
        }
    }, [value, selectedUnit, unitId]);

    const loadCompatibleUnits = async (baseUnitId) => {
        try {
            // Obtener la categoría de la unidad base
            const { data: baseUnit } = await supabase
                .from('unidades_medida')
                .select('categoria_id, nombre, abreviatura')
                .eq('id', baseUnitId)
                .single();

            if (!baseUnit) return;

            // Obtener todas las unidades de la misma categoría
            const { data: compatibleUnits } = await supabase
                .from('unidades_medida')
                .select('id, nombre, abreviatura, es_base')
                .eq('categoria_id', baseUnit.categoria_id)
                .order('es_base', { ascending: false })
                .order('nombre');

            setUnits(compatibleUnits || []);

            // Seleccionar la unidad base por defecto
            const defaultUnit = compatibleUnits?.find(u => u.id === baseUnitId);
            setSelectedUnit(defaultUnit);
        } catch (error) {
            console.error('Error loading compatible units:', error);
        }
    };

    const calculateConversion = async () => {
        if (!value || !selectedUnit || selectedUnit.id === unitId) {
            setConvertedValue(null);
            return;
        }

        try {
            // Buscar factor de conversión
            const { data: conversion } = await supabase
                .from('conversiones_unidades')
                .select('factor')
                .eq('unidad_origen_id', unitId)
                .eq('unidad_destino_id', selectedUnit.id)
                .single();

            if (conversion) {
                const converted = parseFloat(value) * conversion.factor;
                setConvertedValue(converted);
            }
        } catch (error) {
            console.error('Error calculating conversion:', error);
        }
    };

    const handleUnitChange = (e) => {
        const newUnitId = parseInt(e.target.value);
        const newUnit = units.find(u => u.id === newUnitId);
        setSelectedUnit(newUnit);

        if (onChange) {
            onChange(newUnitId);
        }
    };

    if (units.length === 0) {
        return <span className="unit-loading">Cargando unidades...</span>;
    }

    return (
        <div className={`unit-selector ${className}`}>
            <select
                value={selectedUnit?.id || ''}
                onChange={handleUnitChange}
                disabled={disabled}
                className="unit-select"
            >
                {units.map(unit => (
                    <option key={unit.id} value={unit.id}>
                        {unit.abreviatura}
                    </option>
                ))}
            </select>

            {showConversion && convertedValue !== null && (
                <span className="unit-conversion">
                    ({convertedValue.toFixed(convertedValue < 1 ? 3 : 0)} {selectedUnit?.abreviatura})
                </span>
            )}
        </div>
    );
};

export default UnitSelector;
