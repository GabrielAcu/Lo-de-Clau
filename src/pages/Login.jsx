
import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const { signIn } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        try {
            const { error } = await signIn(email, password)
            if (error) throw error
            navigate('/') // Or to /admin if role check passes next
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="login-page">
            <Navbar />
            <div className="main-container" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="pagina-content" style={{ width: '100%', maxWidth: '400px' }}>
                    <h2 className="titulos">Iniciar Sesión</h2>
                    {error && <div style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>{error}</div>}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ padding: '10px', borderRadius: '5px', border: 'none' }}
                        />
                        <input
                            type="password"
                            placeholder="Contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ padding: '10px', borderRadius: '5px', border: 'none' }}
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: '10px',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: 'pointer'
                            }}
                        >
                            {loading ? 'Cargando...' : 'Entrar'}
                        </button>
                    </form>
                    <p style={{ textAlign: 'center', marginTop: '15px', color: '#ccc' }}>
                        ¿No tienes cuenta? <Link to="/register" style={{ color: 'var(--primary-color)' }}>Regístrate</Link>
                    </p>
                </div>
            </div>
            <Footer />
        </div>
    )
}

export default Login
