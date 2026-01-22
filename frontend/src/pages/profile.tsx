import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { authAPI, onboardingAPI, coupleAPI } from '@/lib/api';

interface UserProfile {
    name: string;
    email: string;
    onboardingCompleted: boolean;
    coupleId?: string;
    partnerId?: string;
}

interface OnboardingData {
    communicationStyle: string;
    emotionalNeeds: string[];
    comfortLevel: 'low' | 'medium' | 'high';
}

interface PartnerInfo {
    name: string;
    email: string;
}

export default function Profile() {
    const router = useRouter();
    const [user, setUser] = useState<UserProfile | null>(null);
    const [onboarding, setOnboarding] = useState<OnboardingData | null>(null);
    const [partner, setPartner] = useState<PartnerInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const [userRes, onboardingRes, coupleRes] = await Promise.all([
                authAPI.getMe(),
                onboardingAPI.getStatus().catch(() => ({ data: { onboarding: null } })),
                coupleAPI.getStatus().catch(() => ({ data: { hasCouple: false } })),
            ]);

            setUser(userRes.data.user);
            setOnboarding(onboardingRes.data.onboarding);

            if (coupleRes.data.hasCouple && coupleRes.data.couple) {
                const couple = coupleRes.data.couple;
                // Determine which partner is the current user's partner
                const currentUserId = userRes.data.user.id;
                const partnerData = couple.partner1?.id === currentUserId
                    ? couple.partner2
                    : couple.partner1;

                if (partnerData) {
                    setPartner({
                        name: partnerData.name,
                        email: partnerData.email
                    });
                }
            }
        } catch (err) {
            console.error('Failed to load profile:', err);
            router.push('/auth/login');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/');
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div className="animate-pulse" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👤</div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Loading profile...</p>
                </div>
            </div>
        );
    }

    const comfortLabels = {
        low: '🌱 Light & Playful',
        medium: '🌿 Balanced',
        high: '🌳 Deep & Vulnerable'
    };

    return (
        <>
            <Head>
                <title>Profile - Heartbeat</title>
            </Head>

            <div style={styles.container}>
                <header style={styles.header}>
                    <div style={styles.headerContent}>
                        <button
                            className="btn btn-outline"
                            onClick={() => router.push('/dashboard')}
                            style={{ padding: '0.5rem 1rem' }}
                        >
                            ← Back
                        </button>
                        <h1 style={styles.title}>👤 Profile</h1>
                        <button
                            className="btn btn-outline"
                            onClick={handleLogout}
                            style={{ padding: '0.5rem 1rem' }}
                        >
                            Logout
                        </button>
                    </div>
                </header>

                <main style={styles.main}>
                    {/* User Info Section */}
                    <div className="card animate-slideUp" style={styles.section}>
                        <h2 style={styles.sectionTitle}>Your Information</h2>
                        <div style={styles.infoGrid}>
                            <div style={styles.infoItem}>
                                <span style={styles.infoLabel}>Name</span>
                                <span style={styles.infoValue}>{user?.name}</span>
                            </div>
                            <div style={styles.infoItem}>
                                <span style={styles.infoLabel}>Email</span>
                                <span style={styles.infoValue}>{user?.email}</span>
                            </div>
                        </div>
                    </div>

                    {/* Partner Info Section */}
                    {partner && (
                        <div className="card animate-slideUp" style={styles.section}>
                            <h2 style={styles.sectionTitle}>💕 Your Partner</h2>
                            <div style={styles.partnerCard}>
                                <div style={styles.partnerAvatar}>❤️</div>
                                <div>
                                    <div style={styles.partnerName}>{partner.name}</div>
                                    <div style={styles.partnerEmail}>{partner.email}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {!partner && user?.onboardingCompleted && (
                        <div className="card animate-slideUp" style={styles.section}>
                            <h2 style={styles.sectionTitle}>💕 Partner Connection</h2>
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                                You haven't connected with a partner yet.
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={() => router.push('/connect')}
                            >
                                Connect with Partner
                            </button>
                        </div>
                    )}

                    {/* Preferences Section */}
                    {onboarding && (
                        <div className="card animate-slideUp" style={styles.section}>
                            <h2 style={styles.sectionTitle}>Your Preferences</h2>

                            <div style={styles.preferenceItem}>
                                <h3 style={styles.preferenceLabel}>Communication Style</h3>
                                <p style={styles.preferenceValue}>{onboarding.communicationStyle}</p>
                            </div>

                            <div style={styles.preferenceItem}>
                                <h3 style={styles.preferenceLabel}>Emotional Needs</h3>
                                <div style={styles.tagList}>
                                    {onboarding.emotionalNeeds.map((need, index) => (
                                        <span key={index} style={styles.tag}>{need}</span>
                                    ))}
                                </div>
                            </div>

                            <div style={styles.preferenceItem}>
                                <h3 style={styles.preferenceLabel}>Comfort Level</h3>
                                <p style={styles.preferenceValue}>
                                    {comfortLabels[onboarding.comfortLevel] || onboarding.comfortLevel}
                                </p>
                            </div>

                            <button
                                className="btn btn-outline"
                                onClick={() => router.push('/onboarding')}
                                style={{ marginTop: '1rem' }}
                            >
                                Update Preferences
                            </button>
                        </div>
                    )}

                    {!onboarding && (
                        <div className="card animate-slideUp" style={styles.section}>
                            <h2 style={styles.sectionTitle}>Complete Your Profile</h2>
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                                Tell us about your preferences to personalize your experience.
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={() => router.push('/onboarding')}
                            >
                                Start Onboarding
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        minHeight: '100vh',
        background: 'var(--color-background)',
    },
    loadingContainer: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        padding: '1rem 1.5rem',
        borderBottom: '1px solid rgba(168, 218, 220, 0.3)',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        position: 'sticky' as const,
        top: 0,
        zIndex: 100,
    },
    headerContent: {
        maxWidth: '800px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: '1.5rem',
        fontWeight: 700,
        background: 'linear-gradient(135deg, #E63946, #F77F8C)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        margin: 0,
    },
    main: {
        maxWidth: '800px',
        margin: '0 auto',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '1.5rem',
    },
    section: {
        padding: '2rem',
    },
    sectionTitle: {
        fontSize: '1.25rem',
        marginBottom: '1.5rem',
        color: 'var(--color-text-primary)',
    },
    infoGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem',
    },
    infoItem: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.25rem',
    },
    infoLabel: {
        fontSize: '0.875rem',
        color: 'var(--color-text-muted)',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
    },
    infoValue: {
        fontSize: '1.125rem',
        color: 'var(--color-text-primary)',
        fontWeight: 500,
    },
    partnerCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1rem',
        background: 'rgba(230, 57, 70, 0.05)',
        borderRadius: 'var(--radius-md)',
        border: '2px solid rgba(230, 57, 70, 0.15)',
    },
    partnerAvatar: {
        fontSize: '2.5rem',
    },
    partnerName: {
        fontSize: '1.125rem',
        fontWeight: 600,
        color: 'var(--color-text-primary)',
    },
    partnerEmail: {
        fontSize: '0.875rem',
        color: 'var(--color-text-secondary)',
    },
    preferenceItem: {
        marginBottom: '1.5rem',
    },
    preferenceLabel: {
        fontSize: '0.875rem',
        fontWeight: 600,
        color: 'var(--color-text-muted)',
        marginBottom: '0.5rem',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
    },
    preferenceValue: {
        fontSize: '1rem',
        color: 'var(--color-text-primary)',
        margin: 0,
    },
    tagList: {
        display: 'flex',
        flexWrap: 'wrap' as const,
        gap: '0.5rem',
    },
    tag: {
        background: 'rgba(168, 218, 220, 0.2)',
        color: 'var(--color-text-secondary)',
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.875rem',
    },
};
