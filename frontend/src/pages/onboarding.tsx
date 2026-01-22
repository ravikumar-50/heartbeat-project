import { useState, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { onboardingAPI } from '@/lib/api';

const COMMUNICATION_STYLES = [
    'Direct and straightforward',
    'Gentle and empathetic',
    'Playful and lighthearted',
    'Deep and thoughtful',
];

const EMOTIONAL_NEEDS = [
    'Words of affirmation',
    'Quality time together',
    'Physical touch',
    'Acts of service',
    'Emotional safety',
    'Independence',
    'Shared experiences',
    'Deep conversations',
];

export default function Onboarding() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        communicationStyle: '',
        emotionalNeeds: [] as string[],
        comfortLevel: 'medium' as 'low' | 'medium' | 'high',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const toggleNeed = (need: string) => {
        setFormData({
            ...formData,
            emotionalNeeds: formData.emotionalNeeds.includes(need)
                ? formData.emotionalNeeds.filter((n) => n !== need)
                : [...formData.emotionalNeeds, need],
        });
    };

    const handleNext = () => {
        if (step === 1 && !formData.communicationStyle) {
            setError('Please select a communication style');
            return;
        }
        if (step === 2 && formData.emotionalNeeds.length === 0) {
            setError('Please select at least one emotional need');
            return;
        }
        setError('');
        setStep(step + 1);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await onboardingAPI.submit(formData);
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to submit onboarding');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Onboarding - Heartbeat</title>
            </Head>

            <div style={styles.container}>
                <main style={styles.main}>
                    <div className="card animate-slideUp" style={styles.card}>
                        <div style={styles.header}>
                            <h2 style={styles.title}>✨ Let's Get to Know You</h2>
                            <p style={styles.subtitle}>Help us personalize your experience</p>
                            <div style={styles.progressBar}>
                                <div style={{ ...styles.progressFill, width: `${(step / 3) * 100}%` }}></div>
                            </div>
                            <p style={styles.stepIndicator}>Step {step} of 3</p>
                        </div>

                        {error && (
                            <div style={styles.errorBox} className="animate-slideUp">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            {step === 1 && (
                                <div className="animate-slideUp">
                                    <h3 style={styles.question}>What's your communication style?</h3>
                                    <div style={styles.optionsGrid}>
                                        {COMMUNICATION_STYLES.map((style) => (
                                            <button
                                                key={style}
                                                type="button"
                                                className={formData.communicationStyle === style ? 'btn btn-primary' : 'btn btn-outline'}
                                                onClick={() => setFormData({ ...formData, communicationStyle: style })}
                                                style={styles.optionBtn}
                                            >
                                                {style}
                                            </button>
                                        ))}
                                    </div>
                                    <button type="button" className="btn btn-primary" onClick={handleNext} style={styles.nextBtn}>
                                        Next →
                                    </button>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="animate-slideUp">
                                    <h3 style={styles.question}>What emotional needs matter most to you?</h3>
                                    <p style={styles.hint}>(Select all that apply)</p>
                                    <div style={styles.optionsGrid}>
                                        {EMOTIONAL_NEEDS.map((need) => (
                                            <button
                                                key={need}
                                                type="button"
                                                className={formData.emotionalNeeds.includes(need) ? 'btn btn-primary' : 'btn btn-outline'}
                                                onClick={() => toggleNeed(need)}
                                                style={styles.optionBtn}
                                            >
                                                {need}
                                            </button>
                                        ))}
                                    </div>
                                    <div style={styles.buttonGroup}>
                                        <button type="button" className="btn btn-outline" onClick={() => setStep(1)} style={{ flex: 1 }}>
                                            ← Back
                                        </button>
                                        <button type="button" className="btn btn-primary" onClick={handleNext} style={{ flex: 1 }}>
                                            Next →
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="animate-slideUp">
                                    <h3 style={styles.question}>What's your comfort level with emotional depth?</h3>
                                    <div style={styles.comfortOptions}>
                                        <button
                                            type="button"
                                            className={formData.comfortLevel === 'low' ? 'card' : 'card'}
                                            onClick={() => setFormData({ ...formData, comfortLevel: 'low' })}
                                            style={{
                                                ...styles.comfortCard,
                                                border: formData.comfortLevel === 'low' ? '3px solid var(--color-primary)' : '2px solid var(--color-secondary-light)',
                                            }}
                                        >
                                            <div style={styles.comfortIcon}>🌱</div>
                                            <h4 style={styles.comfortTitle}>Light & Playful</h4>
                                            <p style={styles.comfortDesc}>Keep things easy and fun</p>
                                        </button>

                                        <button
                                            type="button"
                                            className="card"
                                            onClick={() => setFormData({ ...formData, comfortLevel: 'medium' })}
                                            style={{
                                                ...styles.comfortCard,
                                                border: formData.comfortLevel === 'medium' ? '3px solid var(--color-primary)' : '2px solid var(--color-secondary-light)',
                                            }}
                                        >
                                            <div style={styles.comfortIcon}>🌿</div>
                                            <h4 style={styles.comfortTitle}>Balanced</h4>
                                            <p style={styles.comfortDesc}>Mix of light and meaningful</p>
                                        </button>

                                        <button
                                            type="button"
                                            className="card"
                                            onClick={() => setFormData({ ...formData, comfortLevel: 'high' })}
                                            style={{
                                                ...styles.comfortCard,
                                                border: formData.comfortLevel === 'high' ? '3px solid var(--color-primary)' : '2px solid var(--color-secondary-light)',
                                            }}
                                        >
                                            <div style={styles.comfortIcon}>🌳</div>
                                            <h4 style={styles.comfortTitle}>Deep & Vulnerable</h4>
                                            <p style={styles.comfortDesc}>Ready for emotional depth</p>
                                        </button>
                                    </div>
                                    <div style={styles.buttonGroup}>
                                        <button type="button" className="btn btn-outline" onClick={() => setStep(2)} style={{ flex: 1 }}>
                                            ← Back
                                        </button>
                                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                                            {loading ? <span className="spinner"></span> : 'Complete Setup ✨'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>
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
        maxWidth: '720px',
    },
    card: {
        padding: '3rem',
    },
    header: {
        textAlign: 'center' as const,
        marginBottom: '2.5rem',
    },
    title: {
        fontSize: '2rem',
        marginBottom: '0.5rem',
    },
    subtitle: {
        color: 'var(--color-text-secondary)',
        fontSize: '1rem',
        marginBottom: '1.5rem',
    },
    progressBar: {
        width: '100%',
        height: '8px',
        background: 'var(--color-secondary-light)',
        borderRadius: 'var(--radius-full)',
        overflow: 'hidden',
        marginBottom: '0.5rem',
    },
    progressFill: {
        height: '100%',
        background: 'linear-gradient(90deg, var(--color-primary), var(--color-primary-light))',
        transition: 'width 0.3s ease',
    },
    stepIndicator: {
        fontSize: '0.875rem',
        color: 'var(--color-text-muted)',
        margin: 0,
    },
    question: {
        fontSize: '1.5rem',
        marginBottom: '1rem',
        textAlign: 'center' as const,
    },
    hint: {
        textAlign: 'center' as const,
        color: 'var(--color-text-muted)',
        fontSize: '0.875rem',
        marginBottom: '1.5rem',
    },
    optionsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
    },
    optionBtn: {
        padding: '1rem',
        textAlign: 'center' as const,
    },
    comfortOptions: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
    },
    comfortCard: {
        textAlign: 'center' as const,
        padding: '1.5rem',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        background: 'var(--color-surface)',
    },
    comfortIcon: {
        fontSize: '3rem',
        marginBottom: '0.75rem',
    },
    comfortTitle: {
        fontSize: '1.125rem',
        marginBottom: '0.5rem',
    },
    comfortDesc: {
        fontSize: '0.875rem',
        color: 'var(--color-text-secondary)',
        margin: 0,
    },
    buttonGroup: {
        display: 'flex',
        gap: '1rem',
    },
    nextBtn: {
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
