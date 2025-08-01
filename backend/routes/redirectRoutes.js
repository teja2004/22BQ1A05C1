
const express = require('express');
const geoip = require('geoip-lite');
const Url = require('../models/url');

const router = express.Router();

RL
router.get('/:shortcode', async (req, res) => {
    try {
        const urlDoc = await Url.findOne({ shortcode: req.params.shortcode });

        if (!urlDoc) {
            return res.status(404).send('URL not found.');
        }

        if (new Date() > urlDoc.expiresAt) {
            return res.status(410).send('This link has expired.'); 
        }

        const ip = req.ip.includes('::1') ? '127.0.0.1' : req.ip; 
        const geo = geoip.lookup(ip);

        urlDoc.clicks.push({
            ipAddress: req.ip,
            referrer: req.get('Referrer') || 'Direct',
            location: geo ? `${geo.city}, ${geo.country}` : 'Unknown'
        });

        await urlDoc.save();

        return res.redirect(302, urlDoc.originalUrl);

    } catch (error) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;