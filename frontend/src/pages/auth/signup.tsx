import { useState, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { authAPI } from '@/lib/api';

export default function SignUp() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authAPI.register(formData);
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Redirect to connect page
            router.push('/connect');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Sign Up - Heartbeat</title>
            </Head>

            <div style={styles.container}>
                <main style={styles.main}>
                    <div className="card animate-slideUp" style={styles.card}>
                        <div style={styles.header}>
                            <Link href="/" style={styles.logo}>
                                💖 Heartbeat
                            </Link>
                            <h2 style={styles.title}>Create Your Account</h2>
                            <p style={styles.subtitle}>Start building a deeper connection today</p>
                        </div>

                        <form onSubmit={handleSubmit} style={styles.form}>
                            {error && (
                                <div style={styles.errorBox} className="animate-slideUp">
                                    {error}
                                </div>
                            )}

                            <div className="input-group">
                                <label htmlFor="name" className="input-label">
                                    Full Name
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    className="input-field"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Enter your name"
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="email" className="input-label">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    className="input-field"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    placeholder="you@example.com"
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="password" className="input-label">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    className="input-field"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                    minLength={6}
                                    placeholder="At least 6 characters"
                                />
                            </div>

                            <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
                                {loading ? <span className="spinner"></span> : 'Create Account'}
                            </button>
                        </form>

                        <div style={styles.footer}>
                            <p style={styles.footerText}>
                                Already have an account?{' '}
                                <Link href="/auth/login" style={styles.link}>
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, rgba(230, 57, 70, 0.08), rgba(168, 218, 220, 0.15))',
        padding: '2rem',
    },
    main: {
        width: '100%',
        maxWidth: '480px',
    },
    card: {
        padding: '3rem',
    },
    header: {
        textAlign: 'center' as const,
        marginBottom: '2rem',
    },
    logo: {
        fontSize: '2rem',
        fontWeight: 700,
        display: 'block',
        marginBottom: '1.5rem',
    },
    title: {
        fontSize: '2rem',
        marginBottom: '0.5rem',
    },
    subtitle: {
        color: 'var(--color-text-secondary)',
        fontSize: '1rem',
    },
    form: {
        marginBottom: '1.5rem',
    },
    errorBox: {
        background: 'rgba(231, 111, 81, 0.1)',
        border: '2px solid var(--color-error)',
        borderRadius: 'var(--radius-md)',
        padding: '0.875rem',
        color: 'var(--color-error)',
        marginBottom: '1.5rem',
        textAlign: 'center' as const,
    },
    submitBtn: {
        width: '100%',
        marginTop: '0.5rem',
    },
    footer: {
        textAlign: 'center' as const,
        paddingTop: '1.5rem',
        borderTop: '1px solid var(--color-secondary-light)',
    },
    footerText: {
        color: 'var(--color-text-secondary)',
        margin: 0,
    },
    link: {
        fontWeight: 500,
    },
};
