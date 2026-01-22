import { useState, useEffect, useRef, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { chatAPI } from '@/lib/api';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export default function Chat() {
    const router = useRouter();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadChatHistory();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadChatHistory = async () => {
        try {
            const response = await chatAPI.getHistory();
            setMessages(response.data.history || []);
        } catch (err) {
            console.error('Failed to load chat history:', err);
        } finally {
            setLoadingHistory(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput('');
        setLoading(true);

        // Add user message immediately
        setMessages(prev => [...prev, {
            role: 'user',
            content: userMessage,
            timestamp: new Date()
        }]);

        try {
            const response = await chatAPI.sendMessage(userMessage);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: response.data.message,
                timestamp: new Date(response.data.timestamp)
            }]);
        } catch (err) {
            console.error('Chat error:', err);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "I'm sorry, I couldn't respond right now. Please try again in a moment. 💙",
                timestamp: new Date()
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleClearHistory = async () => {
        try {
            await chatAPI.clearHistory();
            setMessages([]);
        } catch (err) {
            console.error('Failed to clear history:', err);
        }
    };

    if (loadingHistory) {
        return (
            <div style={styles.loadingContainer}>
                <div className="animate-pulse" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💬</div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Loading chat...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>AI Relationship Coach - Heartbeat</title>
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
                        <h1 style={styles.title}>💕 Relationship Coach</h1>
                        <button
                            className="btn btn-outline"
                            onClick={handleClearHistory}
                            style={{ padding: '0.5rem 1rem' }}
                        >
                            Clear
                        </button>
                    </div>
                </header>

                <main style={styles.main}>
                    <div style={styles.chatContainer}>
                        {messages.length === 0 && (
                            <div style={styles.welcomeMessage} className="animate-fadeIn">
                                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💖</div>
                                <h2 style={{ marginBottom: '0.5rem' }}>Welcome!</h2>
                                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                                    I'm your AI relationship coach. Ask me anything about:
                                </p>
                                <div style={styles.topicList}>
                                    <span style={styles.topic}>💬 Communication</span>
                                    <span style={styles.topic}>❤️ Connection</span>
                                    <span style={styles.topic}>🔥 Conflict Resolution</span>
                                    <span style={styles.topic}>🌟 Appreciation</span>
                                </div>
                            </div>
                        )}

                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                style={{
                                    ...styles.messageWrapper,
                                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                                }}
                                className="animate-slideUp"
                            >
                                <div style={{
                                    ...styles.message,
                                    ...(msg.role === 'user' ? styles.userMessage : styles.assistantMessage)
                                }}>
                                    {msg.role === 'assistant' && (
                                        <span style={styles.coachAvatar}>💕</span>
                                    )}
                                    <p style={{ margin: 0, lineHeight: 1.6 }}>{msg.content}</p>
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div style={styles.messageWrapper} className="animate-pulse">
                                <div style={{ ...styles.message, ...styles.assistantMessage }}>
                                    <span style={styles.coachAvatar}>💕</span>
                                    <span style={styles.typingIndicator}>
                                        <span></span><span></span><span></span>
                                    </span>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </main>

                <footer style={styles.footer}>
                    <form onSubmit={handleSubmit} style={styles.inputForm}>
                        <input
                            type="text"
                            className="input-field"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask your relationship coach..."
                            disabled={loading}
                            style={styles.input}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || !input.trim()}
                            style={styles.sendBtn}
                        >
                            {loading ? '...' : '💬'}
                        </button>
                    </form>
                </footer>
            </div>

            <style jsx global>{`
                .typing-dots span {
                    animation: blink 1.4s infinite;
                    animation-fill-mode: both;
                }
                .typing-dots span:nth-child(2) {
                    animation-delay: 0.2s;
                }
                .typing-dots span:nth-child(3) {
                    animation-delay: 0.4s;
                }
                @keyframes blink {
                    0%, 80%, 100% { opacity: 0; }
                    40% { opacity: 1; }
                }
            `}</style>
        </>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column' as const,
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
        maxWidth: '900px',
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
        flex: 1,
        overflow: 'auto',
        padding: '1.5rem',
    },
    chatContainer: {
        maxWidth: '900px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '1rem',
    },
    welcomeMessage: {
        textAlign: 'center' as const,
        padding: '3rem 2rem',
    },
    topicList: {
        display: 'flex',
        flexWrap: 'wrap' as const,
        gap: '0.5rem',
        justifyContent: 'center',
    },
    topic: {
        background: 'rgba(168, 218, 220, 0.2)',
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.875rem',
        color: 'var(--color-text-secondary)',
    },
    messageWrapper: {
        display: 'flex',
    },
    message: {
        maxWidth: '80%',
        padding: '1rem 1.25rem',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
    },
    userMessage: {
        background: 'var(--color-primary)',
        color: 'white',
        borderBottomRightRadius: '4px',
    },
    assistantMessage: {
        background: 'var(--color-surface)',
        border: '2px solid var(--color-secondary-light)',
        borderBottomLeftRadius: '4px',
    },
    coachAvatar: {
        fontSize: '1.25rem',
        flexShrink: 0,
    },
    typingIndicator: {
        display: 'flex',
        gap: '4px',
    },
    footer: {
        padding: '1rem 1.5rem',
        borderTop: '1px solid rgba(168, 218, 220, 0.3)',
        background: 'rgba(255, 255, 255, 0.95)',
    },
    inputForm: {
        maxWidth: '900px',
        margin: '0 auto',
        display: 'flex',
        gap: '0.75rem',
    },
    input: {
        flex: 1,
        fontSize: '1rem',
    },
    sendBtn: {
        padding: '0.75rem 1.5rem',
        fontSize: '1.25rem',
    },
};
