
import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabase'
import { Plus, Edit, Trash2, X, Upload } from 'lucide-react'

const AdminDashboard = () => {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)

    // Form State
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        categoria_id: '',
        imagen_url: '' // We will handle file upload separately in a real implementation
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        const { data: prodData } = await supabase.from('productos').select('*, categorias(nombre)').order('id')
        const { data: catData } = await supabase.from('categorias').select('*')

        if (prodData) setProducts(prodData)
        if (catData) setCategories(catData)
        setLoading(false)
    }

    const handleDelete = async (id) => {
        if (!confirm('¿Estás seguro de eliminar este producto?')) return
        const { error } = await supabase.from('productos').delete().eq('id', id)
        if (!error) fetchData()
    }

    const handleEdit = (product) => {
        setEditingProduct(product)
        setFormData({
            nombre: product.nombre,
            descripcion: product.descripcion || '',
            precio: product.precio,
            categoria_id: product.categoria_id,
            imagen_url: product.imagen_url || ''
        })
        setIsModalOpen(true)
    }

    const handleAddNew = () => {
        setEditingProduct(null)
        setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            categoria_id: categories[0]?.id || '',
            imagen_url: ''
        })
        setIsModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const dataToSave = { ...formData, precio: parseFloat(formData.precio) }

        if (editingProduct) {
            await supabase.from('productos').update(dataToSave).eq('id', editingProduct.id)
        } else {
            await supabase.from('productos').insert(dataToSave)
        }

        setIsModalOpen(false)
        fetchData()
    }

    return (
        <div className="admin-page-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <div className="admin-content" style={{ flex: 1, padding: '20px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', color: 'white' }}>
                    <h1 style={{ fontSize: '2rem' }}>Panel de Administración</h1>
                    <button
                        onClick={handleAddNew}
                        style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '10px 20px', backgroundColor: '#e44d26', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        <Plus size={20} /> Nuevo Producto
                    </button>
                </div>

                <div className="products-table-container" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: '15px', padding: '20px', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                                <th style={{ padding: '15px', textAlign: 'left' }}>Producto</th>
                                <th style={{ padding: '15px', textAlign: 'left' }}>Categoría</th>
                                <th style={{ padding: '15px', textAlign: 'left' }}>Precio</th>
                                <th style={{ padding: '15px', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <td style={{ padding: '15px' }}>
                                        <div style={{ fontWeight: 'bold' }}>{product.nombre}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#ccc' }}>{product.descripcion}</div>
                                    </td>
                                    <td style={{ padding: '15px' }}>{product.categorias?.nombre}</td>
                                    <td style={{ padding: '15px' }}>${product.precio}</td>
                                    <td style={{ padding: '15px', textAlign: 'right' }}>
                                        <button onClick={() => handleEdit(product)} style={{ background: 'none', border: 'none', color: '#58c762', cursor: 'pointer', marginRight: '10px' }}><Edit size={18} /></button>
                                        <button onClick={() => handleDelete(product.id)} style={{ background: 'none', border: 'none', color: '#ff6b6b', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 3000 }}>
                    <div style={{ background: '#333', padding: '30px', borderRadius: '15px', width: '90%', maxWidth: '500px', position: 'relative', color: 'white' }}>
                        <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X /></button>
                        <h2 style={{ marginBottom: '20px' }}>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <input
                                placeholder="Nombre"
                                value={formData.nombre}
                                onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                                style={{ padding: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '5px' }}
                                required
                            />
                            <textarea
                                placeholder="Descripción"
                                value={formData.descripcion}
                                onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                                style={{ padding: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '5px' }}
                            />
                            <select
                                value={formData.categoria_id}
                                onChange={e => setFormData({ ...formData, categoria_id: e.target.value })}
                                style={{ padding: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '5px' }}
                                required
                            >
                                <option value="">Seleccionar Categoría</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id} style={{ color: 'black' }}>{cat.nombre}</option>
                                ))}
                            </select>
                            <input
                                type="number"
                                placeholder="Precio"
                                value={formData.precio}
                                onChange={e => setFormData({ ...formData, precio: e.target.value })}
                                style={{ padding: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '5px' }}
                                required
                            />
                            <input
                                placeholder="URL de Imagen (Temporal)"
                                value={formData.imagen_url}
                                onChange={e => setFormData({ ...formData, imagen_url: e.target.value })}
                                style={{ padding: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '5px' }}
                            />
                            <button type="submit" style={{ padding: '12px', background: '#e44d26', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                                Guardar
                            </button>
                        </form>
                    </div>
                </div>
            )}
            <Footer />
        </div>
    )
}

export default AdminDashboard
