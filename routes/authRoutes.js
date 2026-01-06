const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// --- PASSPORT GOOGLE STRATEGY ---
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await User.findOne({ email: profile.emails[0].value });
        if (user) {
            if (!user.googleId) { // Link Google ID to existing email account
                user.googleId = profile.id;
                await user.save();
            }
            return done(null, user);
        }
        // New user via Google
        user = new User({
            googleId: profile.id,
            email: profile.emails[0].value,
            displayName: profile.displayName
        });
        await user.save();
        done(null, user);
    } catch (err) { done(err, null); }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    const user = await User.findById(id);
    done(null, user);
});

// Helper for Crypto
function hashPassword(password, salt) {
    return crypto.pbkdf2Sync(password, salt, 1000, 64, `sha512`).toString(`hex`);
}

// --- ROUTES ---
router.get('/', (req, res) => res.render('auth'));
router.get('/dashboard', (req, res) => {
    if (!req.isAuthenticated()) return res.redirect('/auth');
    res.send(`<h1>Welcome ${req.user.email}!</h1><a href="/auth/logout">Logout</a>`);
});

// Crypto Login/Signup
router.post('/action', async (req, res) => {
    const { email, password, mode } = req.body;
    try {
        if (mode === 'signup') {
            const salt = crypto.randomBytes(16).toString('hex');
            const user = new User({ email, salt, password: hashPassword(password, salt) });
            await user.save();
            req.login(user, err => res.redirect('/auth/dashboard'));
        } else {
            const user = await User.findOne({ email });
            if (user && user.password === hashPassword(password, user.salt)) {
                req.login(user, err => res.redirect('/auth/dashboard'));
            } else { res.send("Invalid Credentials"); }
        }
    } catch (e) { res.status(500).send("Error"); }
});

// Google OAuth Routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
    passport.authenticate('google', { failureRedirect: '/auth' }),
    (req, res) => res.redirect('/auth/dashboard')
);

router.get('/logout', (req, res) => {
    req.logout(() => res.redirect('/auth'));
});

module.exports = router;