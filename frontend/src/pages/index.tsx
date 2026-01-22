import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        // Redirect if already logged in
        const token = localStorage.getItem('token');
        if (token) {
            router.push('/dashboard');
        }
    }, [router]);

    return (
        <>
            <Head>
                <title>Heartbeat - Stay Emotionally Connected</title>
                <meta name="description" content="A SaaS platform helping couples stay emotionally engaged through adaptive daily activities" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </Head>

            <div style={styles.container}>
                <header style={styles.header}>
                    <div className="container" style={styles.headerContent}>
                        <h1 style={styles.logo}>💖 Heartbeat</h1>
                        <nav style={styles.nav}>
                            <Link href="/auth/login" className="btn btn-outline">
                                Login
                            </Link>
                        </nav>
                    </div>
                </header>

                <main style={styles.main}>
                    <section style={styles.hero} className="animate-fadeIn">
                        <div className="container" style={styles.heroContent}>
                            <h1 style={styles.heroTitle}>
                                Stay Connected,<br />
                                <span style={styles.heroTitleAccent}>Stay Close</span>
                            </h1>
                            <p style={styles.heroDescription}>
                                Strengthen your relationship through personalized daily activities,
                                powered by AI that adapts to your unique emotional journey together.
                            </p>
                            <div style={styles.ctaButtons}>
                                <Link href="/auth/signup" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2.5rem' }}>
                                    Start Your Journey
                                </Link>
                                <Link href="#features" className="btn btn-outline" style={{ fontSize: '1.125rem', padding: '1rem 2.5rem' }}>
                                    Learn More
                                </Link>
                            </div>
                        </div>
                    </section>

                    <section id="features" style={styles.features}>
                        <div className="container">
                            <h2 style={styles.sectionTitle}>How It Works</h2>
                            <div style={styles.featureGrid}>
                                <div className="card" style={styles.featureCard}>
                                    <div style={styles.featureIcon}>🤝</div>
                                    <h3 style={styles.featureTitle}>Connect with Your Partner</h3>
                                    <p style={styles.featureDescription}>
                                        Share a simple invite code and create your shared space for growth.
                                    </p>
                                </div>

                                <div className="card" style={styles.featureCard}>
                                    <div style={styles.featureIcon}>✨</div>
                                    <h3 style={styles.featureTitle}>Personalized Onboarding</h3>
                                    <p style={styles.featureDescription}>
                                        Tell us about your communication styles and emotional needs.
                                    </p>
                                </div>

                                <div className="card" style={styles.featureCard}>
                                    <div style={styles.featureIcon}>💡</div>
                                    <h3 style={styles.featureTitle}>Daily Tasks</h3>
                                    <p style={styles.featureDescription}>
                                        Receive AI-powered activities tailored to deepen your connection.
                                    </p>
                                </div>

                                <div className="card" style={styles.featureCard}>
                                    <div style={styles.featureIcon}>🌱</div>
                                    <h3 style={styles.featureTitle}>Grow Together</h3>
                                    <p style={styles.featureDescription}>
                                        Share feedback and watch the AI adapt to your unique journey.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section style={styles.cta}>
                        <div className="container" style={styles.ctaContent}>
                            <h2 style={styles.ctaTitle}>Ready to Strengthen Your Bond?</h2>
                            <p style={styles.ctaDescription}>
                                Join couples who are building deeper emotional connections, one day at a time.
                            </p>
                            <Link href="/auth/signup" className="btn btn-primary" style={{ fontSize: '1.25rem', padding: '1.25rem 3rem' }}>
                                Get Started Free
                            </Link>
                        </div>
                    </section>
                </main>

                <footer style={styles.footer}>
                    <div className="container">
                        <p style={styles.footerText}>
                            © 2026 Heartbeat. Built with love for couples everywhere. 💖
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
    },
    header: {
        padding: '1.5rem 0',
        borderBottom: '1px solid rgba(168, 218, 220, 0.3)',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        position: 'sticky' as const,
        top: 0,
        zIndex: 100,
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
    nav: {
        display: 'flex',
        gap: '1rem',
    },
    main: {
        flex: 1,
    },
    hero: {
        padding: '6rem 0',
        background: 'linear-gradient(180deg, rgba(168, 218, 220, 0.15) 0%, rgba(241, 250, 238, 0.3) 100%)',
        textAlign: 'center' as const,
    },
    heroContent: {
        maxWidth: '800px',
        margin: '0 auto',
    },
    heroTitle: {
        fontSize: '4rem',
        marginBottom: '1.5rem',
        lineHeight: 1.1,
    },
    heroTitleAccent: {
        background: 'linear-gradient(135deg, #E63946, #F77F8C)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    heroDescription: {
        fontSize: '1.375rem',
        color: 'var(--color-text-secondary)',
        marginBottom: '2.5rem',
        lineHeight: 1.7,
    },
    ctaButtons: {
        display: 'flex',
        gap: '1rem',
        justifyContent: 'center',
        flexWrap: 'wrap' as const,
    },
    features: {
        padding: '5rem 0',
    },
    sectionTitle: {
        textAlign: 'center' as const,
        marginBottom: '3rem',
        fontSize: '2.5rem',
    },
    featureGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '2rem',
    },
    featureCard: {
        textAlign: 'center' as const,
    },
    featureIcon: {
        fontSize: '3rem',
        marginBottom: '1rem',
    },
    featureTitle: {
        fontSize: '1.375rem',
        marginBottom: '0.75rem',
    },
    featureDescription: {
        color: 'var(--color-text-secondary)',
        lineHeight: 1.6,
    },
    cta: {
        padding: '5rem 0',
        background: 'linear-gradient(135deg, rgba(230, 57, 70, 0.1), rgba(168, 218, 220, 0.2))',
    },
    ctaContent: {
        textAlign: 'center' as const,
        maxWidth: '700px',
        margin: '0 auto',
    },
    ctaTitle: {
        fontSize: '2.5rem',
        marginBottom: '1rem',
    },
    ctaDescription: {
        fontSize: '1.25rem',
        color: 'var(--color-text-secondary)',
        marginBottom: '2rem',
    },
    footer: {
        padding: '2rem 0',
        borderTop: '1px solid rgba(168, 218, 220, 0.3)',
        background: 'var(--color-surface-soft)',
    },
    footerText: {
        textAlign: 'center' as const,
        color: 'var(--color-text-muted)',
        margin: 0,
    },
};
