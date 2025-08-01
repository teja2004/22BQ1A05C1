const express = require('express');
const { nanoid } = require('nanoid');
const geoip = require('geoip-lite');
const Url = require('../models/url');

const router = express.Router();
const HOSTNAME = 'http://localhost:5000';

router.post('/shorturls', async (req, res) => {
    const { url, validity, shortcode } = req.body;

    if (!url || !/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(url)) {
        return res.status(400).json({ error: 'A valid URL is required.' });
    }

    try {
        let code = shortcode;
        if (code) {
            const existing = await Url.findOne({ shortcode: code });
            if (existing) {
                return res.status(409).json({ error: 'Shortcode is already in use.' });
            }
        } else {
            code = nanoid(7);
        }

        const validityMinutes = parseInt(validity, 10) || 30; // Default to 30 mins
        const expiresAt = new Date(Date.now() + validityMinutes * 60 * 1000);

        const newUrl = new Url({
            originalUrl: url,
            shortcode: code,
            expiresAt: expiresAt,
        });
        await newUrl.save();

        res.status(201).json({
            shortLink: `${HOSTNAME}/${code}`,
            expiry: expiresAt.toISOString(),
        });

    } catch (error) {
        res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

router.get('/shorturls/:shortcode', async (req, res) => {
    try {
        const urlDoc = await Url.findOne({ shortcode: req.params.shortcode });

        if (!urlDoc) {
            return res.status(404).json({ error: 'Shortcode not found.' });
        }

        res.status(200).json({
            originalUrl: urlDoc.originalUrl,
            createdAt: urlDoc.createdAt,
            expiresAt: urlDoc.expiresAt,
            totalClicks: urlDoc.clicks.length,
            clickDetails: urlDoc.clicks,
        });

    } catch (error) {
        res.status(500).json({ error: 'Server error.' });
    }
});

router.get('/shorturls', async (req, res) => {
   try {
        const allUrls = await Url.find({}).sort({ createdAt: -1 }); 
        res.status(200).json(allUrls);
   } catch (error) {
        res.status(500).json({ error: 'Server error.' });
   }
});


module.exports = router;