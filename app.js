const express = require('express');
const passport = require('passport');
const session = require('express-session');
const dotenv = require('dotenv');
const fs = require('fs');
const https = require('https');


const app = express();

// Read the SSL certificate and key files
const options = {
  key: fs.readFileSync('ssl/localhost-key.pem'),
  cert: fs.readFileSync('ssl/localhost.pem')
};

// Load environment variables
dotenv.config();

// Passport configuration
require('./config/passport-setup');

// Express session middleware
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// Home route
app.get('/', (req, res) => {
    res.send('<h1>Home Page</h1><a href="/auth/google">Login with Google</a>');
});

// Google OAuth routes
app.get('/auth/google',
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })
);

app.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: '/' }),
    (req, res) => {
        // Successful authentication, redirect to a dashboard or profile page
        res.redirect('/profile');
    }
);

// Profile route
app.get('/profile', (req, res) => {
    if (!req.user) {
        res.redirect('/');
    } else {
        res.send(`<h1>Welcome, ${req.user.displayName}!</h1><p>Email: ${req.user.emails[0].value}</p><a href="/logout">Logout</a>`);
    }
});

// Logout route
app.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/');
    });
});

const PORT = process.env.PORT || 3000;
https.createServer(options, app).listen(PORT, () => {
  console.log(`HTTPS server running on https://localhost:${PORT}`);
});