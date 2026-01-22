import { useState, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { feedbackAPI } from '@/lib/api';

const EMOTIONS = [
    { emoji: '😊', label: 'Happy' },
    { emoji: '💕', label: 'Loved' },
    { emoji: '🥰', label: 'Grateful' },
    { emoji: '😌', label: 'Peaceful' },
    { emoji: '😐', label: 'Neutral' },
    { emoji: '😔', label: 'Sad' },
    { emoji: '😰', label: 'Anxious' },
    { emoji: '😞', label: 'Disconnected' },
];

export default function Feedback() {
    const router = useRouter();
    const { taskId } = router.query;
    const [formData, setFormData] = useState({
        emotionFelt: '',
        satisfactionLevel: 0,
        textResponse: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [hoveredStar, setHoveredStar] = useState(0);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!formData.emotionFelt) {
            setError('Please select an emotion');
            return;
        }

        if (formData.satisfactionLevel === 0) {
            setError('Please rate your experience');
            return;
        }

        setError('');
        setLoading(true);

        try {
            await feedbackAPI.submit({
                taskId: taskId as string,
                ...formData,
            });
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to submit feedback');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Share Your Experience - Heartbeat</title>
            </Head>

            <div style={styles.container}>
                <main style={styles.main}>
                    <div className="card animate-slideUp" style={styles.card}>
                        <div style={styles.header}>
                            <div style={styles.celebrationIcon} className="animate-pulse">
                                🎉
                            </div>
                            <h2 style={styles.title}>Great Job!</h2>
                            <p style={styles.subtitle}>
                                How did this activity make you feel?
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} style={styles.form}>
                            {error && (
                                <div style={styles.errorBox} className="animate-slideUp">
                                    {error}
                                </div>
                            )}

                            {/* Emotion Selection */}
                            <div style={styles.section}>
                                <label style={styles.label}>What emotion did you feel?</label>
                                <div style={styles.emotionGrid}>
                                    {EMOTIONS.map((emotion) => (
                                        <button
                                            key={emotion.label}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, emotionFelt: emotion.label })}
                                            style={{
                                                ...styles.emotionBtn,
                                                ...(formData.emotionFelt === emotion.label ? styles.emotionBtnActive : {}),
                                            }}
                                            className="card"
                                        >
                                            <div style={styles.emotionEmoji}>{emotion.emoji}</div>
                                            <div style={styles.emotionLabel}>{emotion.label}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Satisfaction Rating */}
                            <div style={styles.section}>
                                <label style={styles.label}>How satisfied are you with this experience?</label>
                                <div style={styles.starRating}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, satisfactionLevel: star })}
                                            onMouseEnter={() => setHoveredStar(star)}
                                            onMouseLeave={() => setHoveredStar(0)}
                                            style={styles.starBtn}
                                        >
                                            <span
                                                style={{
                                                    fontSize: '3rem',
                                                    transition: 'all 0.2s ease',
                                                    display: 'inline-block',
                                                    transform: (hoveredStar >= star || formData.satisfactionLevel >= star) ? 'scale(1.1)' : 'scale(1)',
                                                }}
                                            >
                                                {hoveredStar >= star || formData.satisfactionLevel >= star ? '⭐' : '☆'}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                                <p style={styles.ratingText}>
                                    {formData.satisfactionLevel > 0 && (
                                        <span className="animate-fadeIn">
                                            {formData.satisfactionLevel === 1 && 'Not great'}
                                            {formData.satisfactionLevel === 2 && 'Could be better'}
                                            {formData.satisfactionLevel === 3 && 'Good'}
                                            {formData.satisfactionLevel === 4 && 'Great!'}
                                            {formData.satisfactionLevel === 5 && 'Amazing! 🎉'}
                                        </span>
                                    )}
                                </p>
                            </div>

                            {/* Optional Text Response */}
                            <div style={styles.section}>
                                <label htmlFor="textResponse" style={styles.label}>
                                    Anything else you'd like to share? (Optional)
                                </label>
                                <textarea
                                    id="textResponse"
                                    className="input-field"
                                    value={formData.textResponse}
                                    onChange={(e) => setFormData({ ...formData, textResponse: e.target.value })}
                                    placeholder="Share your thoughts, feelings, or insights..."
                                    rows={4}
                                    style={styles.textarea}
                                />
                            </div>

                            <div style={styles.actions}>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => router.push('/dashboard')}
                                    style={{ flex: 1 }}
                                >
                                    Skip for Now
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                    style={{ flex: 2 }}
                                >
                                    {loading ? <span className="spinner"></span> : 'Submit Feedback 💖'}
                                </button>
                            </div>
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
    celebrationIcon: {
        fontSize: '4rem',
        marginBottom: '1rem',
    },
    title: {
        fontSize: '2.5rem',
        marginBottom: '0.5rem',
    },
    subtitle: {
        fontSize: '1.125rem',
        color: 'var(--color-text-secondary)',
    },
    form: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '2rem',
    },
    section: {
        display: 'flex',
        flexDirection: 'column' as const,
    },
    label: {
        fontSize: '1.125rem',
        fontWeight: 600,
        color: 'var(--color-text-primary)',
        marginBottom: '1rem',
    },
    emotionGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
        gap: '1rem',
    },
    emotionBtn: {
        padding: '1.25rem 0.75rem',
        textAlign: 'center' as const,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        border: '2px solid var(--color-secondary-light)',
        background: 'var(--color-surface)',
    },
    emotionBtnActive: {
        border: '3px solid var(--color-primary)',
        background: 'rgba(230, 57, 70, 0.05)',
        transform: 'scale(1.05)',
    },
    emotionEmoji: {
        fontSize: '2.5rem',
        marginBottom: '0.5rem',
    },
    emotionLabel: {
        fontSize: '0.875rem',
        fontWeight: 500,
        color: 'var(--color-text-secondary)',
    },
    starRating: {
        display: 'flex',
        justifyContent: 'center',
        gap: '0.5rem',
        marginBottom: '0.5rem',
    },
    starBtn: {
        background: 'none',
        border: 'none',
        padding: '0.25rem',
        cursor: 'pointer',
    },
    ratingText: {
        textAlign: 'center' as const,
        fontSize: '1.125rem',
        fontWeight: 600,
        color: 'var(--color-primary)',
        minHeight: '1.75rem',
    },
    textarea: {
        resize: 'vertical' as const,
        minHeight: '120px',
        fontFamily: 'inherit',
    },
    actions: {
        display: 'flex',
        gap: '1rem',
        marginTop: '1rem',
    },
    errorBox: {
        background: 'rgba(231, 111, 81, 0.1)',
        border: '2px solid var(--color-error)',
        borderRadius: 'var(--radius-md)',
        padding: '0.875rem',
        color: 'var(--color-error)',
        textAlign: 'center' as const,
    },
};
