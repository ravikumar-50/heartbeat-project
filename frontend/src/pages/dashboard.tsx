import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { tasksAPI, authAPI } from '@/lib/api';

interface Task {
    _id: string;
    taskTitle: string;
    taskDescription: string;
    emotionalGoal: string;
    intensityLevel: 'low' | 'medium' | 'high';
    taskCategory: string;
    status: string;
    generatedAt: string;
}

export default function Dashboard() {
    const router = useRouter();
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [completingTask, setCompletingTask] = useState(false);
    const [needsSetup, setNeedsSetup] = useState<'onboarding' | 'connect' | null>(null);

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            // First check if user is authenticated
            const userRes = await authAPI.getMe();
            const userData = userRes.data.user;
            setUser(userData);

            // Check if user needs to complete onboarding
            if (!userData.onboardingCompleted) {
                setNeedsSetup('onboarding');
                setLoading(false);
                return;
            }

            // Check if user is connected to a partner
            if (!userData.coupleId) {
                setNeedsSetup('connect');
                setLoading(false);
                return;
            }

            // User is fully set up, fetch daily task
            const taskRes = await tasksAPI.getDaily();
            setTask(taskRes.data.task);
        } catch (err: any) {
            console.error('Dashboard load error:', err);
            // If unauthorized, redirect to login
            if (err.response?.status === 401) {
                router.push('/auth/login');
                return;
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCompleteTask = async () => {
        if (!task) return;
        setCompletingTask(true);

        try {
            await tasksAPI.complete(task._id);
            setShowFeedback(true);
        } catch (err) {
            console.error('Task completion error:', err);
        } finally {
            setCompletingTask(false);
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
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💖</div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Loading your daily connection...</p>
                </div>
            </div>
        );
    }

    if (needsSetup) {
        return (
            <div style={styles.loadingContainer}>
                <div className="card animate-slideUp" style={{ textAlign: 'center', padding: '3rem', maxWidth: '500px' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                        {needsSetup === 'onboarding' ? '📝' : '💕'}
                    </div>
                    <h2 style={{ marginBottom: '1rem' }}>
                        {needsSetup === 'onboarding'
                            ? 'Complete Your Profile'
                            : 'Connect With Your Partner'}
                    </h2>
                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
                        {needsSetup === 'onboarding'
                            ? 'Let us know a bit about you to personalize your experience.'
                            : 'Invite your partner to start your relationship journey together.'}
                    </p>
                    <button
                        className="btn btn-primary"
                        onClick={() => router.push(needsSetup === 'onboarding' ? '/onboarding' : '/connect')}
                    >
                        {needsSetup === 'onboarding' ? 'Start Onboarding' : 'Connect Partner'} →
                    </button>
                </div>
            </div>
        );
    }

    if (showFeedback) {
        router.push(`/feedback?taskId=${task?._id}`);
        return null;
    }

    const intensityColors = {
        low: '#06D6A0',
        medium: '#F77F00',
        high: '#E63946',
    };

    const intensityLabels = {
        low: '🌱 Light',
        medium: '🌿 Balanced',
        high: '🌳 Deep',
    };

    return (
        <>
            <Head>
                <title>Dashboard - Heartbeat</title>
            </Head>

            <div style={styles.container}>
                <header style={styles.header}>
                    <div className="container" style={styles.headerContent}>
                        <h1 style={styles.logo}>💖 Heartbeat</h1>
                        <div style={styles.headerRight}>
                            <span style={styles.userName}>👋 {user?.name}</span>
                            <button className="btn btn-outline" onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>
                                Logout
                            </button>
                        </div>
                    </div>
                </header>

                <main style={styles.main} className="container">
                    <div style={styles.welcomeSection} className="animate-fadeIn">
                        <h2 style={styles.welcomeTitle}>Your Daily Connection</h2>
                        <p style={styles.welcomeSubtitle}>
                            Take a moment together to strengthen your bond 💕
                        </p>
                    </div>

                    {task && (
                        <div className="card animate-slideUp" style={styles.taskCard}>
                            <div style={styles.taskHeader}>
                                <div style={styles.taskMeta}>
                                    <span
                                        style={{
                                            ...styles.intensityBadge,
                                            background: `${intensityColors[task.intensityLevel]}20`,
                                            color: intensityColors[task.intensityLevel],
                                        }}
                                    >
                                        {intensityLabels[task.intensityLevel]}
                                    </span>
                                    <span style={styles.categoryBadge}>
                                        {task.taskCategory}
                                    </span>
                                </div>
                            </div>

                            <div style={styles.taskContent}>
                                <h3 style={styles.taskTitle}>{task.taskTitle}</h3>
                                <p style={styles.taskDescription}>{task.taskDescription}</p>

                                <div style={styles.goalBox}>
                                    <div style={styles.goalIcon}>🎯</div>
                                    <div>
                                        <div style={styles.goalLabel}>Emotional Goal</div>
                                        <div style={styles.goalText}>{task.emotionalGoal}</div>
                                    </div>
                                </div>
                            </div>

                            {task.status === 'active' && (
                                <div style={styles.taskActions}>
                                    <button
                                        className="btn btn-primary"
                                        onClick={handleCompleteTask}
                                        disabled={completingTask}
                                        style={styles.completeBtn}
                                    >
                                        {completingTask ? (
                                            <span className="spinner"></span>
                                        ) : (
                                            <>
                                                ✨ Mark as Complete
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}

                            {task.status === 'completed' && (
                                <div style={styles.completedBanner}>
                                    <span style={{ fontSize: '1.5rem' }}>✅</span>
                                    <span style={{ marginLeft: '0.5rem' }}>Task completed!</span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Quick Actions */}
                    <div style={styles.quickActions} className="animate-slideUp">
                        <button
                            className="card"
                            onClick={() => router.push('/chat')}
                            style={styles.quickActionBtn}
                        >
                            <span style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💬</span>
                            <span style={{ fontWeight: 600 }}>AI Coach</span>
                            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Get relationship advice</span>
                        </button>
                        <button
                            className="card"
                            onClick={() => router.push('/profile')}
                            style={styles.quickActionBtn}
                        >
                            <span style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👤</span>
                            <span style={{ fontWeight: 600 }}>Profile</span>
                            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>View your settings</span>
                        </button>
                    </div>

                    <div style={styles.tipsSection} className="animate-slideUp">
                        <div className="card" style={styles.tipCard}>
                            <h4 style={styles.tipTitle}>💡 Tips for Success</h4>
                            <ul style={styles.tipList}>
                                <li>Set aside uninterrupted time for this activity</li>
                                <li>Be present and give your full attention</li>
                                <li>Listen without judgment or trying to fix</li>
                                <li>Share honestly from your heart</li>
                            </ul>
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
        background: 'var(--color-background)',
    },
    loadingContainer: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        padding: '1.5rem 0',
        borderBottom: '1px solid rgba(168, 218, 220, 0.3)',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        position: 'sticky' as const,
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)',
    },
    headerContent: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    logo: {
        fontSize: '1.75rem',
        fontWeight: 700,
        background: 'linear-gradient(135deg, #E63946, #F77F8C)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        margin: 0,
    },
    headerRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
    },
    userName: {
        color: 'var(--color-text-secondary)',
        fontWeight: 500,
    },
    main: {
        paddingTop: '3rem',
        paddingBottom: '4rem',
        maxWidth: '900px',
    },
    welcomeSection: {
        textAlign: 'center' as const,
        marginBottom: '3rem',
    },
    welcomeTitle: {
        fontSize: '2.5rem',
        marginBottom: '0.5rem',
        background: 'linear-gradient(135deg, #E63946, #1D3557)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    welcomeSubtitle: {
        fontSize: '1.125rem',
        color: 'var(--color-text-secondary)',
    },
    taskCard: {
        padding: '2.5rem',
        marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 1), rgba(241, 250, 238, 0.5))',
        border: '2px solid var(--color-secondary-light)',
    },
    taskHeader: {
        marginBottom: '1.5rem',
    },
    taskMeta: {
        display: 'flex',
        gap: '0.75rem',
        flexWrap: 'wrap' as const,
    },
    intensityBadge: {
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.875rem',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
    },
    categoryBadge: {
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.875rem',
        fontWeight: 500,
        background: 'rgba(168, 218, 220, 0.2)',
        color: 'var(--color-text-secondary)',
        textTransform: 'capitalize' as const,
    },
    taskContent: {
        marginBottom: '2rem',
    },
    taskTitle: {
        fontSize: '2rem',
        marginBottom: '1rem',
        color: 'var(--color-text-primary)',
    },
    taskDescription: {
        fontSize: '1.125rem',
        lineHeight: 1.7,
        color: 'var(--color-text-secondary)',
        marginBottom: '1.5rem',
    },
    goalBox: {
        display: 'flex',
        gap: '1rem',
        background: 'rgba(230, 57, 70, 0.05)',
        padding: '1.25rem',
        borderRadius: 'var(--radius-md)',
        border: '2px solid rgba(230, 57, 70, 0.15)',
    },
    goalIcon: {
        fontSize: '2rem',
    },
    goalLabel: {
        fontSize: '0.875rem',
        fontWeight: 600,
        color: 'var(--color-text-muted)',
        marginBottom: '0.25rem',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
    },
    goalText: {
        fontSize: '1rem',
        color: 'var(--color-text-primary)',
        fontWeight: 500,
    },
    taskActions: {
        display: 'flex',
        justifyContent: 'center',
    },
    completeBtn: {
        padding: '1rem 3rem',
        fontSize: '1.125rem',
    },
    completedBanner: {
        background: 'rgba(6, 214, 160, 0.1)',
        border: '2px solid var(--color-success)',
        borderRadius: 'var(--radius-md)',
        padding: '1rem',
        textAlign: 'center' as const,
        color: 'var(--color-success)',
        fontWeight: 600,
        fontSize: '1.125rem',
    },
    tipsSection: {
        marginTop: '2rem',
    },
    quickActions: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '1rem',
        marginTop: '2rem',
    },
    quickActionBtn: {
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        cursor: 'pointer',
        border: '2px solid var(--color-secondary-light)',
        background: 'var(--color-surface)',
        transition: 'all 0.2s ease',
    },
    tipCard: {
        background: 'rgba(168, 218, 220, 0.1)',
        border: '2px solid var(--color-secondary-light)',
    },
    tipTitle: {
        fontSize: '1.25rem',
        marginBottom: '1rem',
        color: 'var(--color-text-primary)',
    },
    tipList: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
    },
};

// Add to the component's styles
styles.tipList = {
    ...styles.tipList,
    '& li': {
        padding: '0.5rem 0',
        color: 'var(--color-text-secondary)',
    },
} as any;
