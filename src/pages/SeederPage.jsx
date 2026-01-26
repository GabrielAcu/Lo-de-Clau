import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

const pizzas = [
    {
        nombre: "Pizza Margarita",
        descripcion: "La esencia de la pizza italiana. Salsa de tomate natural, mozzarella derretida y un toque de albahaca fresca. Simple, equilibrada y llena de sabor. Ideal para quienes saben que lo clásico nunca falla.",
        precio: 8500
    },
    {
        nombre: "Pizza Pepperoni",
        descripcion: "La favorita de los amantes del sabor intenso. Rodajas generosas de pepperoni crujiente sobre queso mozzarella burbujeante y salsa de tomate especiada. Cada bocado es potente, jugoso y adictivo.",
        precio: 9200
    },
    {
        nombre: "Pizza Cuatro Quesos",
        descripcion: "Un festín para los verdaderos amantes del queso. Mozzarella, parmesano, gorgonzola y provolone fundidos a la perfección. Cremosa, aromática y con un sabor profundo que se queda en la memoria.",
        precio: 9800
    },
    {
        nombre: "Pizza Hawaiana",
        descripcion: "El contraste perfecto entre dulce y salado. Jamón jugoso y piña caramelizada sobre mozzarella fundida. Refrescante, atrevida y sorprendentemente deliciosa. Una pizza que divide opiniones… y conquista paladares.",
        precio: 9000
    },
    {
        nombre: "Pizza Napolitana",
        descripcion: "Sencilla, intensa y llena de tradición. Tomate, mozzarella, anchoas y aceitunas negras. Un sabor auténtico, ligeramente salino, que recuerda al Mediterráneo y a las pizzerías tradicionales de Italia.",
        precio: 9500
    },
    {
        nombre: "Pizza Jamón y Champiñones",
        descripcion: "Equilibrio perfecto en cada porción. Jamón suave y champiñones frescos salteados sobre una base de queso fundido. Una combinación clásica, reconfortante y siempre deliciosa.",
        precio: 9200
    },
    {
        nombre: "Pizza Vegetariana",
        descripcion: "Ligera, colorida y llena de frescura. Pimientos, cebolla, champiñones, aceitunas y tomate fresco sobre mozzarella derretida. Ideal para quienes buscan sabor sin excesos, sin renunciar al placer.",
        precio: 8900
    },
    {
        nombre: "Pizza BBQ Pollo",
        descripcion: "Ahumada, jugosa y llena de carácter. Pollo marinado, salsa BBQ, cebolla morada y queso fundido. Dulce, intensa y con un toque ahumado que despierta el apetito desde el primer aroma.",
        precio: 10500
    },
    {
        nombre: "Pizza Calabresa",
        descripcion: "Picante, sabrosa y con personalidad. Longaniza calabresa ligeramente picante, cebolla y mozzarella fundida. Perfecta para quienes buscan una pizza con fuerza y un final inolvidable.",
        precio: 9600
    },
    {
        nombre: "Pizza Especial de la Casa",
        descripcion: "Nuestra creación estrella. Una combinación irresistible de ingredientes seleccionados, pensada para sorprender. Cada pizzería tiene su secreto… y esta pizza es el nuestro.",
        precio: 11000
    }
];

const SeederPage = () => {
    const [status, setStatus] = useState('Idle');
    const [logs, setLogs] = useState([]);

    const seedPizzas = async () => {
        setStatus('Scanning Categories...');
        setLogs(prev => [...prev, "Buscando categoría 'Pizzas'..."]);

        try {
            // 1. Find Category ID
            const { data: categories, error: catError } = await supabase
                .from('categorias')
                .select('id')
                .ilike('nombre', '%Pizza%') // Flexible match
                .limit(1);

            if (catError) throw catError;

            if (!categories || categories.length === 0) {
                setLogs(prev => [...prev, "❌ Error: No se encontró la categoría 'Pizzas'."]);
                setStatus('Error');
                return;
            }

            const categoryId = categories[0].id;
            setLogs(prev => [...prev, `✅ Categoría encontrada: ID ${categoryId}`]);

            // 2. Insert Products
            setStatus('Inserting Products...');
            const productsToInsert = pizzas.map(p => ({
                ...p,
                categoria_id: categoryId,
                imagen: '/img/pizza.png', // Placeholder
                disponible: true
            }));

            const { data, error: insertError } = await supabase
                .from('productos')
                .insert(productsToInsert)
                .select();

            if (insertError) throw insertError;

            setLogs(prev => [...prev, `✅ Éxito! ${data.length} pizzas agregadas.`]);
            setStatus('Done');

        } catch (error) {
            console.error(error);
            setLogs(prev => [...prev, `❌ Error: ${error.message}`]);
            setStatus('Error');
        }
    };

    return (
        <div className="min-h-screen bg-black text-white p-10 flex flex-col items-center">
            <h1 className="text-3xl font-bold mb-6">Database Seeder</h1>
            <button
                onClick={seedPizzas}
                disabled={status === 'Inserting Products...' || status === 'Done'}
                className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-bold disabled:opacity-50"
            >
                {status === 'Done' ? 'Completado' : 'Sembrar Pizzas'}
            </button>

            <div className="mt-8 bg-gray-900 p-4 rounded w-full max-w-2xl font-mono text-sm border border-gray-700">
                {logs.map((log, i) => <div key={i} className="mb-1">{log}</div>)}
            </div>
        </div>
    );
};

export default SeederPage;
