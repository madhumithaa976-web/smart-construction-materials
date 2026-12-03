
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', {
                email: form.email.trim(),
                password: form.password
            });

            const data = response.data;

            if (!data.token || !data.user) {
                setError('Invalid server response.');
                return;
            }

            // Check account role
            const role = data.user.role?.toLowerCase();

            if (role !== 'admin' && role !== 'customer') {
                setError('Invalid account role. Please contact support.');
                return;
            }

            // Save login details
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            // Redirect based on account role
            if (role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/materials');
            }

        } catch (err) {
            console.error('Login error:', err);

            setError(
                err.response?.data?.message ||
                'Invalid email or password.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="login-logo">
                    <h1>BUILD<span>MART</span></h1>
                    <p>Build Smarter. Order Faster.</p>
                </div>

                <h2>Welcome Back!</h2>

                <p>Login to your BuildMart account</p>

                {error && (
                    <div className="manage-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter email address"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Please wait...' : 'Login'}
                    </button>

                </form>

                <div className="login-footer">

                    <p>
                        Don't have an account?
                        {' '}
                        <Link to="/register">Create Account</Link>
                    </p>

                    <p>
                        <Link to="/">Back to Home</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}
