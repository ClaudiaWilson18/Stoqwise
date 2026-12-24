import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/login.css'
import { getUsers } from '../data/productService'
import Logo from '../components/Logo'
import { required, usernameOrEmail } from '../utils/validators'
import { useAuth } from '../context/AuthContext'

export default function Login() {
    const navigate = useNavigate()
    const { dispatch } = useAuth()
    const [form, setForm] = useState({ identifier: '', password: '' })
    const [errors, setErrors] = useState({})
    const [error, setError] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.id]: e.target.value })
        setErrors({ ...errors, [e.target.id]: '' })
        setError('')
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        const newErrors = {
            identifier: usernameOrEmail(form.identifier),
            password: required(form.password, 'Password'),
        }
        setErrors(newErrors)
        if (newErrors.identifier || newErrors.password) return

        const wanted = form.identifier.trim().toLowerCase()
        const match = getUsers().find(
            (u) => u.username.toLowerCase() === wanted && u.password === form.password
        )
        if (!match) {
            setError('Incorrect username or password')
            return
        }

        dispatch({
            type: 'LOGIN',
            payload: {
                id: match.id,
                name: match.name,
                username: match.username,
                role: match.role,
            },
        })
        navigate('/dashboard')
    }

    return (
        <main className="login-page">
            <form className="login-card" onSubmit={handleSubmit}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                    <Logo size={56} />
                </div>
                <h1>Stoqwise</h1>                <p className="login-subtitle">Log in to continue</p>

                <div className="login-error" role="alert">{error}</div>

                <label htmlFor="identifier">Username or email</label>
                <input
                    id="identifier"
                    type="text"
                    value={form.identifier}
                    onChange={handleChange}
                    placeholder="Enter your username or email"
                    className={errors.identifier ? 'input-error' : ''}
                    aria-invalid={!!errors.identifier}
                />
                {errors.identifier && <p className="field-error">{errors.identifier}</p>}

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={errors.password ? 'input-error' : ''}
                    aria-invalid={!!errors.password}
                />
                {errors.password && <p className="field-error">{errors.password}</p>}
                <button
                   type="button"
                   className="toggle-password"
                   onClick={() => setShowPassword(!showPassword)}>

                  {showPassword ? 'Hide' : 'Show'} password
                </button>
                
                <button type="submit">Log in</button>

                <p className="login-switch">
                    No account? <Link to="/register">Create one</Link>
                </p>
            </form>
        </main>
    )
}