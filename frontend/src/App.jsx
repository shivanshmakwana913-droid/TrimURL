import React, { useState, useEffect } from 'react';
import {
    Link2,
    Copy,
    Check,
    QrCode,
    BarChart3,
    Trash2,
    ExternalLink,
    RefreshCw,
    Sparkles,
    Search,
    TrendingUp,
    Globe,
    Laptop,
    Download
} from 'lucide-react';

export default function App() {
    const [url, setUrl] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [links, setLinks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    // Tracking which panel is open for which link (by shortId)
    // 'analytics' or 'qr' or null
    const [activePanels, setActivePanels] = useState({});

    // Custom toast notification system
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3000);
    };

    // Fetch all links when component loads
    const fetchLinks = async (silent = false) => {
        if (!silent) setRefreshing(true);
        try {
            const res = await fetch("http://localhost:5000/api/urls");
            const data = await res.json();
            if (Array.isArray(data)) {
                setLinks(data);
            } else {
                setLinks([]);
            }
        } catch (error) {
            console.error("Failed to fetch links:", error);
            addToast("Failed to connect to backend api server", "error");
        } finally {
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchLinks();
    }, []);

    // Submit new URL
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!url) return;

        // Client-side quick validation / formatting
        let formattedUrl = url.trim();
        if (!/^https?:\/\//i.test(formattedUrl)) {
            formattedUrl = `https://${formattedUrl}`;
        }

        try {
            new URL(formattedUrl);
        } catch (_) {
            addToast("Please enter a valid target URL", "error");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("http://localhost:5000/api/shorten", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ originalUrl: formattedUrl })
            });

            const data = await res.json();
            if (res.ok) {
                setUrl("");
                addToast("URL shortened successfully!");
                await fetchLinks(true); // silent refresh
            } else {
                addToast(data.error || "Failed to shorten URL", "error");
            }
        } catch (error) {
            console.error("Error creating short URL:", error);
            addToast("Unable to reach the server. Try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    // Delete short URL
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this shortened URL?")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/urls/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                addToast("Shortened URL deleted.");
                // filter deleted from state
                setLinks(prev => prev.filter(link => link._id !== id));
            } else {
                addToast("Failed to delete link.", "error");
            }
        } catch (error) {
            console.error("Error deleting URL:", error);
            addToast("Failed to connect to backend to delete link", "error");
        }
    };

    // Copy to clipboard utility
    const copyToClipboard = (shortUrl, id) => {
        navigator.clipboard.writeText(shortUrl)
            .then(() => {
                setCopiedId(id);
                addToast("Link copied to clipboard!");
                setTimeout(() => setCopiedId(null), 2000);
            })
            .catch(() => {
                addToast("Failed to copy link.", "error");
            });
    };

    // Toggle visual panels (analytics or QR code)
    const togglePanel = (shortId, panel) => {
        setActivePanels(prev => {
            const current = prev[shortId];
            return {
                ...prev,
                [shortId]: current === panel ? null : panel
            };
        });
    };

    // Download QR Code image
    const downloadQRCode = async (shortUrl, shortId) => {
        try {
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(shortUrl)}`;
            const response = await fetch(qrUrl);
            const blob = await response.blob();
            const urlBlob = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = urlBlob;
            link.download = `qrcode_${shortId}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(urlBlob);
            addToast("QR Code download started!");
        } catch (err) {
            addToast("Failed to download QR code.", "error");
        }
    };

    // Calculate statistics from links list
    const totalUrls = links.length;
    const totalClicks = links.reduce((sum, link) => sum + (link.clicks || 0), 0);
    const averageClicks = totalUrls > 0 ? (totalClicks / totalUrls).toFixed(1) : 0;

    // Filter links based on search query
    const filteredLinks = links.filter(link =>
        link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.shortId.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Parse analytics data
    const getAnalyticsSummary = (clicksHistory = []) => {
        const devices = { Desktop: 0, Mobile: 0, Tablet: 0 };
        const referrers = {};

        clicksHistory.forEach(click => {
            // track devices
            const d = click.device || 'Desktop';
            devices[d] = (devices[d] || 0) + 1;

            // track referrers
            const r = click.referrer || 'Direct';
            referrers[r] = (referrers[r] || 0) + 1;
        });

        const total = clicksHistory.length;

        // Convert referrers object to sorted array
        const sortedReferrers = Object.entries(referrers)
            .map(([name, count]) => ({
                name,
                count,
                percentage: total > 0 ? ((count / total) * 100).toFixed(0) : 0
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 4);

        return {
            total,
            devices: {
                Desktop: total > 0 ? ((devices.Desktop / total) * 100).toFixed(0) : 0,
                Mobile: total > 0 ? ((devices.Mobile / total) * 100).toFixed(0) : 0,
                Tablet: total > 0 ? ((devices.Tablet / total) * 100).toFixed(0) : 0
            },
            referrers: sortedReferrers
        };
    };

    return (
        <div className="app-wrapper">

            {/* Toast Notification Mount */}
            <div className="toasts-container">
                {toasts.map(toast => (
                    <div key={toast.id} className={`toast ${toast.type}`}>
                        {toast.type === 'success' ? <Check size={16} /> : <Sparkles size={16} />}
                        <span>{toast.message}</span>
                    </div>
                ))}
            </div>

            {/* Header */}
            <header className="app-header">
                <div className="logo-container">
                    <Link2 className="logo-icon" />
                    <h1 className="logo-text">
                        TrimURL
                        <span className="logo-badge">MERN</span>
                    </h1>
                </div>
                <p className="app-description">
                    Trim your long messy links instantly and monitor real-time visitor analytics.
                </p>
            </header>

            {/* Stats Ribbon */}
            <section className="stats-ribbon">
                <div className="stat-item">
                    <div className="stat-val primary">{totalUrls}</div>
                    <div className="stat-label">Total Links</div>
                </div>
                <div className="stat-item">
                    <div className="stat-val">{totalClicks}</div>
                    <div className="stat-label">Total Clicks</div>
                </div>
                <div className="stat-item">
                    <div className="stat-val">{averageClicks}</div>
                    <div className="stat-label">Avg. Clicks/Link</div>
                </div>
            </section>

            {/* Input Shortener Form */}
            <section className="form-card">
                <div className="form-title">
                    <Sparkles className="form-icon" size={20} />
                    <span>Shorten a new Link</span>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <div className="input-wrapper">
                            <input
                                type="text"
                                placeholder="Paste your long messy URL here (e.g. google.com or https://...)"
                                className="form-input"
                                id="url-input-field"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                required
                            />
                            <Link2 className="input-icon" size={20} />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-shorten"
                            id="shorten-submit-btn"
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" />
                                    <span>Trimming...</span>
                                </>
                            ) : (
                                <>
                                    <span>Shorten URL</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>

            {/* Dashboard Section */}
            <main>
                <div className="dashboard-header">
                    <h2 className="dashboard-title">
                        <TrendingUp size={20} className="dashboard-title-icon" />
                        <span>Links Dashboard</span>
                    </h2>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        {/* Search Input */}
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                                type="text"
                                placeholder="Search link Target..."
                                style={{
                                    background: 'rgba(14, 20, 35, 0.6)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '10px',
                                    padding: '0.6rem 1rem 0.6rem 2.25rem',
                                    fontSize: '0.875rem',
                                    color: 'white',
                                    width: '200px',
                                    fontFamily: 'var(--font-family)',
                                    outline: 'none',
                                    transition: 'var(--transition-smooth)'
                                }}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Search
                                size={16}
                                style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)' }}
                            />
                        </div>

                        <button
                            onClick={() => fetchLinks()}
                            disabled={refreshing}
                            className="btn-refresh"
                            data-tooltip="Refresh links"
                            id="refresh-dashboard-btn"
                        >
                            <RefreshCw size={18} className={refreshing ? "spinner" : ""} />
                        </button>
                    </div>
                </div>

                {/* Dashboard Links Lists */}
                <div className="links-container">
                    {filteredLinks.length === 0 ? (
                        <div className="no-links">
                            <Link2 className="no-links-icon" />
                            <p style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>
                                {searchQuery ? "No links match your search." : "No links shortened yet. Start trimming!"}
                            </p>
                            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                                Your shortened links and live click behavior will show up here.
                            </p>
                        </div>
                    ) : (
                        filteredLinks.map((link) => {
                            const shortUrl = `http://localhost:5000/${link.shortId}`;
                            const isPanelOpen = activePanels[link.shortId];
                            const analytics = getAnalyticsSummary(link.clicksHistory);

                            return (
                                <div key={link._id} className="link-card">

                                    {/* Main Link card display */}
                                    <div className="link-main-row">
                                        <div className="link-info-container" style={{ minWidth: 0, flex: 1 }}>
                                            <div className="short-url-wrapper">
                                                <a
                                                    href={shortUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="short-url-link"
                                                    id={`short-link-${link.shortId}`}
                                                >
                                                    {shortUrl}
                                                </a>
                                                <a
                                                    href={shortUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{ color: 'var(--text-muted)' }}
                                                    title="Open Link"
                                                >
                                                    <ExternalLink size={14} />
                                                </a>
                                            </div>
                                            <p className="original-url-text" title={link.originalUrl}>
                                                {link.originalUrl}
                                            </p>
                                        </div>

                                        <div className="link-actions-wrapper">
                                            {/* Click stats badge */}
                                            <div className="counter-badge" title="Total clicks generated">
                                                <span className="counter-val">{link.clicks || 0}</span>
                                                <span className="counter-label">Clicks</span>
                                            </div>

                                            {/* Copy Action button */}
                                            <button
                                                onClick={() => copyToClipboard(shortUrl, link._id)}
                                                className="action-btn btn-copy"
                                                data-tooltip={copiedId === link._id ? "Copied!" : "Copy URL"}
                                                id={`copy-btn-${link.shortId}`}
                                            >
                                                {copiedId === link._id ? <Check size={18} /> : <Copy size={18} />}
                                            </button>

                                            {/* QR Action button */}
                                            <button
                                                onClick={() => togglePanel(link.shortId, 'qr')}
                                                className={`action-btn btn-qr ${isPanelOpen === 'qr' ? 'active-panel' : ''}`}
                                                data-tooltip="QR Code"
                                                id={`qr-btn-${link.shortId}`}
                                            >
                                                <QrCode size={18} />
                                            </button>

                                            {/* Analytics button */}
                                            <button
                                                onClick={() => togglePanel(link.shortId, 'analytics')}
                                                className={`action-btn btn-analytics ${isPanelOpen === 'analytics' ? 'active-panel' : ''}`}
                                                data-tooltip="Analytics"
                                                id={`analytics-btn-${link.shortId}`}
                                            >
                                                <BarChart3 size={18} />
                                            </button>

                                            {/* Delete button */}
                                            <button
                                                onClick={() => handleDelete(link._id)}
                                                className="action-btn btn-delete"
                                                data-tooltip="Delete link"
                                                id={`delete-btn-${link.shortId}`}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* QR Code Action Panel */}
                                    {isPanelOpen === 'qr' && (
                                        <div className="analytics-drawer" style={{ gridTemplateColumns: '1fr', display: 'flex', justifyContent: 'center' }}>
                                            <div className="qr-panel">
                                                <img
                                                    className="qr-img"
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(shortUrl)}`}
                                                    alt="Link QR Code"
                                                />
                                                <p style={{ display: 'none' }}>Short Link QR Code Image</p>
                                                <button
                                                    className="btn-qr-download"
                                                    onClick={() => downloadQRCode(shortUrl, link.shortId)}
                                                >
                                                    <Download size={14} />
                                                    <span>Download QR Code</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Realtime Link Analytics dashboard */}
                                    {isPanelOpen === 'analytics' && (
                                        <div className="analytics-drawer">

                                            {/* Device Analytics Chart */}
                                            <div className="drawer-column">
                                                <div className="drawer-column-title">
                                                    <Laptop size={14} />
                                                    <span>Devices Type Distribution</span>
                                                </div>

                                                {link.clicks === 0 ? (
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.5rem 0' }}>
                                                        No device clicks history recorded yet.
                                                    </div>
                                                ) : (
                                                    <div className="chart-bar-container">
                                                        <div className="chart-bar-row">
                                                            <div className="chart-bar-info">
                                                                <span>Desktop</span>
                                                                <span>{analytics.devices.Desktop}%</span>
                                                            </div>
                                                            <div className="chart-bar-bg">
                                                                <div className="chart-bar-fill" style={{ width: `${analytics.devices.Desktop}%` }} />
                                                            </div>
                                                        </div>

                                                        <div className="chart-bar-row">
                                                            <div className="chart-bar-info">
                                                                <span>Mobile</span>
                                                                <span>{analytics.devices.Mobile}%</span>
                                                            </div>
                                                            <div className="chart-bar-bg">
                                                                <div className="chart-bar-fill accent" style={{ width: `${analytics.devices.Mobile}%` }} />
                                                            </div>
                                                        </div>

                                                        <div className="chart-bar-row">
                                                            <div className="chart-bar-info">
                                                                <span>Tablet</span>
                                                                <span>{analytics.devices.Tablet}%</span>
                                                            </div>
                                                            <div className="chart-bar-bg">
                                                                <div className="chart-bar-fill" style={{ width: `${analytics.devices.Tablet}%`, background: 'var(--text-muted)' }} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Referrer Analytics Chart */}
                                            <div className="drawer-column">
                                                <div className="drawer-column-title">
                                                    <Globe size={14} />
                                                    <span>Referrer Domain Distribution</span>
                                                </div>

                                                {link.clicks === 0 ? (
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.5rem 0' }}>
                                                        No referrer click logs recorded yet.
                                                    </div>
                                                ) : (
                                                    <div className="chart-bar-container">
                                                        {analytics.referrers.map((referrer, idx) => (
                                                            <div className="chart-bar-row" key={idx}>
                                                                <div className="chart-bar-info">
                                                                    <span>{referrer.name}</span>
                                                                    <span>{referrer.count} click{referrer.count > 1 ? 's' : ''} ({referrer.percentage}%)</span>
                                                                </div>
                                                                <div className="chart-bar-bg">
                                                                    <div
                                                                        className="chart-bar-fill"
                                                                        style={{
                                                                            width: `${referrer.percentage}%`,
                                                                            background: idx % 2 === 0 ? 'var(--color-secondary)' : 'var(--color-accent)'
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Click History Log timestamps */}
                                            {link.clicksHistory && link.clicksHistory.length > 0 && (
                                                <div className="drawer-column" style={{ gridColumn: '1 / -1', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                                                    <div className="drawer-column-title" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        <span>Recent Click Activities Log (Last 5 clicks)</span>
                                                    </div>
                                                    <div className="activity-history">
                                                        {link.clicksHistory.slice(-5).reverse().map((click, cIdx) => (
                                                            <div className="activity-item" key={cIdx}>
                                                                <span>{new Date(click.timestamp).toLocaleString()}</span>
                                                                <span>Referrer: {click.referrer} ({click.device})</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                        </div>
                                    )}

                                </div>
                            );
                        })
                    )}
                </div>
            </main>

        </div>
    );
}
