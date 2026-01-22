import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { coupleAPI } from '@/lib/api';

export default function Connect() {
    const router = useRouter();
    const [mode, setMode] = useState<'create' | 'join'>('create');
    const [inviteCode, setInviteCode] = useState('');
    const [generatedCode, setGeneratedCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [checkingStatus, setCheckingStatus] = useState(true);

    useEffect(() => {
        checkCoupleStatus();
    }, []);

    const checkCoupleStatus = async () => {
        try {
            const response = await coupleAPI.getStatus();
            const { hasCouple, couple } = response.data;

            if (hasCouple) {
                if (couple.status === 'active') {
                    // Both partners connected, go to onboarding
                    router.push('/onboarding');
                } else {
                    // Pending - show the invite code
                    setGeneratedCode(couple.inviteCode);
                    setMode('create');
                }
            }
        } catch (err) {
            console.error('Status check failed:', err);
        } finally {
            setCheckingStatus(false);
        }
    };

    const handleCreateInvite = async () => {
        setError('');
        setLoading(true);

        try {
            const response = await coupleAPI.createInvite();
            setGeneratedCode(response.data.inviteCode);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to create invite');
        } finally {
            setLoading(false);
        }
    };

    const handleJoinCouple = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await coupleAPI.acceptInvite(inviteCode);
            router.push('/onboarding');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to join couple');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(generatedCode);
    };

    if (checkingStatus) {
        return (
            <div style={styles.loadingContainer}>
                <span className="spinner" style={{ width: '48px', height: '48px', borderWidth: '4px' }}></span>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Connect with Partner - Heartbeat</title>
            </Head>

            <div style={styles.container}>
                <main style={styles.main}>
                    <div className="card animate-slideUp" style={styles.card}>
                        <div style={styles.header}>
                            <h2 style={styles.title}>🤝 Connect with Your Partner</h2>
                            <p style={styles.subtitle}>
                                Create a shared space to grow together emotionally
                            </p>
                        </div>

                        {!generatedCode && (
                            <div style={styles.modeSelector}>
                                <button
                                    className={`btn ${mode === 'create' ? 'btn-primary' : 'btn-outline'}`}
                                    onClick={() => setMode('create')}
                                    style={styles.modeBtn}
                                >
                                    Create Invite
                                </button>
                                <button
                                    className={`btn ${mode === 'join' ? 'btn-primary' : 'btn-outline'}`}
                                    onClick={() => setMode('join')}
                                    style={styles.modeBtn}
                                >
                                    Join Partner
                                </button>
                            </div>
                        )}

                        {error && (
                            <div style={styles.errorBox} className="animate-slideUp">
                                {error}
                            </div>
                        )}

                        {mode === 'create' && !generatedCode && (
                            <div style={styles.content}>
                                <div style={styles.infoBox}>
                                    <p>👋 You'll generate a unique code to share with your partner</p>
                                </div>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleCreateInvite}
                                    disabled={loading}
                                    style={styles.actionBtn}
                                >
                                    {loading ? <span className="spinner"></span> : 'Generate Invite Code'}
                                </button>
                            </div>
                        )}

                        {generatedCode && (
                            <div style={styles.content}>
                                <div style={styles.codeBox}>
                                    <label style={styles.codeLabel}>Your Invite Code:</label>
                                    <div style={styles.codeDisplay}>
                                        <code style={styles.code}>{generatedCode}</code>
                                        <button className="btn btn-secondary" onClick={copyToClipboard} style={styles.copyBtn}>
                                            📋 Copy
                                        </button>
                                    </div>
                                </div>
                                <div style={styles.infoBox}>
                                    <p>✨ Share this code with your partner so they can join you!</p>
                                    <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                                        Waiting for them to connect...
                                    </p>
                                    <div className="animate-pulse" style={{ textAlign: 'center', marginTop: '1rem' }}>
                                        💖
                                    </div>
                                </div>
                            </div>
                        )}

                        {mode === 'join' && !generatedCode && (
                            <form onSubmit={handleJoinCouple} style={styles.content}>
                                <div style={styles.infoBox}>
                                    <p>🔗 Enter the invite code your partner shared with you</p>
                                </div>
                                <div className="input-group">
                                    <label htmlFor="inviteCode" className="input-label">
                                        Invite Code
                                    </label>
                                    <input
                                        id="inviteCode"
                                        type="text"
                                        className="input-field"
                                        value={inviteCode}
                                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                        placeholder="Enter code"
                                        required
                                        style={{ textAlign: 'center', fontSize: '1.25rem', letterSpacing: '0.1em' }}
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary" disabled={loading} style={styles.actionBtn}>
                                    {loading ? <span className="spinner"></span> : 'Connect with Partner'}
                                </button>
                            </form>
                        )}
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
    loadingContainer: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    main: {
        width: '100%',
        maxWidth: '560px',
    },
    card: {
        padding: '3rem',
    },
    header: {
        textAlign: 'center' as const,
        marginBottom: '2rem',
    },
    title: {
        fontSize: '2rem',
        marginBottom: '0.5rem',
    },
    subtitle: {
        color: 'var(--color-text-secondary)',
        fontSize: '1rem',
    },
    modeSelector: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1rem',
        marginBottom: '2rem',
    },
    modeBtn: {
        padding: '0.875rem',
    },
    content: {
        marginTop: '1.5rem',
    },
    infoBox: {
        background: 'rgba(168, 218, 220, 0.15)',
        border: '2px solid var(--color-secondary-light)',
        borderRadius: 'var(--radius-md)',
        padding: '1rem',
        marginBottom: '1.5rem',
        textAlign: 'center' as const,
        color: 'var(--color-text-secondary)',
    },
    codeBox: {
        marginBottom: '1.5rem',
    },
    codeLabel: {
        display: 'block',
        fontSize: '0.875rem',
        fontWeight: 500,
        color: 'var(--color-text-secondary)',
        marginBottom: '0.75rem',
        textAlign: 'center' as const,
    },
    codeDisplay: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        background: 'var(--color-surface-soft)',
        padding: '1.25rem',
        borderRadius: 'var(--radius-md)',
        border: '2px solid var(--color-secondary)',
    },
    code: {
        flex: 1,
        fontSize: '1.5rem',
        fontWeight: 600,
        letterSpacing: '0.1em',
        color: 'var(--color-primary)',
        textAlign: 'center' as const,
        fontFamily: 'monospace',
    },
    copyBtn: {
        padding: '0.5rem 1rem',
        fontSize: '0.875rem',
    },
    actionBtn: {
        width: '100%',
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
};
