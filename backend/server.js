const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/trimurl';

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected successfully'))
    .catch(err => {
        console.error('MongoDB connection error:', err);
        console.log('Ensure local MongoDB service is running or provide a valid MONGO_URI.');
    });

// Database Schema & Model with basic analytics tracking
const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true },
    shortId: { type: String, required: true, unique: true },
    clicks: { type: Number, default: 0 },
    clicksHistory: [
        {
            timestamp: { type: Date, default: Date.now },
            referrer: { type: String, default: 'Direct' },
            device: { type: String, default: 'Desktop' }
        }
    ],
    createdAt: { type: Date, default: Date.now }
});
const Url = mongoose.model('Url', urlSchema);

// Helper function to detect device from user-agent
const getDeviceType = (userAgent) => {
    if (!userAgent) return 'Desktop';
    if (/mobile|android|iphone|ipad|phone/i.test(userAgent)) return 'Mobile';
    if (/tablet|playbook|silk/i.test(userAgent)) return 'Tablet';
    return 'Desktop';
};

// API 1: Create Short URL
app.post('/api/shorten', async (req, res) => {
    const { originalUrl } = req.body;
    if (!originalUrl) return res.status(400).json({ error: 'URL is required' });

    // Validate URL format
    try {
        new URL(originalUrl);
    } catch (_) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Generate a random 6-character alphanumeric string
    const shortId = Math.random().toString(36).substring(2, 8);

    try {
        const newUrl = await Url.create({ originalUrl, shortId });
        res.status(201).json(newUrl);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error while creating URL' });
    }
});

// API 2: Get All URLs for Dashboard
app.get('/api/urls', async (req, res) => {
    try {
        const urls = await Url.find().sort({ createdAt: -1 });
        res.status(200).json(urls);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch URLs' });
    }
});

// API 3: The Redirect & Tracking Logic
app.get('/:shortId', async (req, res) => {
    try {
        const url = await Url.findOne({ shortId: req.params.shortId });
        if (url) {
            // Track analytics
            const referrerHeader = req.headers.referer || req.headers.referrer;
            let referrer = 'Direct';
            if (referrerHeader) {
                try {
                    referrer = new URL(referrerHeader).hostname;
                } catch (_) {
                    referrer = referrerHeader;
                }
            }

            const device = getDeviceType(req.headers['user-agent']);

            url.clicks++;
            url.clicksHistory.push({ referrer, device, timestamp: new Date() });

            await url.save();
            res.redirect(url.originalUrl);
        } else {
            res.status(404).send(`
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <title>404 - Link Not Found</title>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
                        h1 { color: #f43f5e; font-size: 3rem; margin-bottom: 10px; }
                        p { font-size: 1.2rem; color: #94a3b8; }
                        a { color: #3b82f6; text-decoration: none; border-bottom: 2px solid transparent; transition: all 0.3s; }
                        a:hover { border-bottom-color: #3b82f6; }
                        .card { background: #1e293b; padding: 40px; border-radius: 16px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3); max-width: 400px; }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h1>Oops!</h1>
                        <p>Link not found or has been expired.</p>
                        <p><a href="http://localhost:5173">Go to TrimURL Dashboard</a></p>
                    </div>
                </body>
                </html>
            `);
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// API 4: Delete Short URL
app.delete('/api/urls/:id', async (req, res) => {
    try {
        const deletedUrl = await Url.findByIdAndDelete(req.params.id);
        if (!deletedUrl) {
            return res.status(404).json({ error: 'URL not found' });
        }
        res.status(200).json({ message: 'URL deleted package successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete URL' });
    }
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
