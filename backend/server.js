// Load environment variables FIRST - this should be line 1
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Debug: Check if .env is loading
console.log('=== .ENV DEBUG ===');
console.log('EMAIL_USER:', process.env.EMAIL_USER || 'NOT FOUND');
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? 'SET (hidden for security)' : 'NOT FOUND');
console.log('Current directory:', __dirname);

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const database = require('./database');
const emailService = require('./emailService');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like mobile apps, curl requests)
        if (!origin) return callback(null, true);
        
        // Allow all origins during development
        if (process.env.NODE_ENV !== 'production') {
            return callback(null, true);
        }
        
        // In production, you might want to restrict this
        callback(null, true);
    },
    credentials: true
}));
app.use(bodyParser.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Test route - should be at the top
app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'API is working!', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Test connection endpoint
app.get('/api/test-connection', (req, res) => {
    res.json({ 
        message: 'Connection successful',
        timestamp: new Date().toISOString(),
        clientIp: req.ip || req.connection.remoteAddress
    });
});

// Email test setup endpoint
app.get('/api/test-email-setup', async (req, res) => {
    try {
        console.log('=== EMAIL SETUP DEBUG ===');
        console.log('EMAIL_USER exists:', !!process.env.EMAIL_USER);
        console.log('EMAIL_PASS exists:', !!process.env.EMAIL_PASS);
        
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            return res.json({
                status: 'not_configured',
                message: 'Email credentials not configured in .env file',
                details: 'Add EMAIL_USER and EMAIL_PASS to your .env file'
            });
        }

        // Test email transporter
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Verify connection
        transporter.verify((error, success) => {
            if (error) {
                console.log('Email transporter error:', error);
                return res.json({
                    status: 'connection_failed',
                    message: 'Email connection failed',
                    error: error.message
                });
            } else {
                console.log('Email server is ready to take messages');
                return res.json({
                    status: 'success',
                    message: 'Email setup is correct',
                    user: process.env.EMAIL_USER
                });
            }
        });

    } catch (error) {
        console.error('Email test error:', error);
        res.status(500).json({ error: 'Test failed', details: error.message });
    }
});

// Test email sending route
app.get('/api/send-test-email', async (req, res) => {
    try {
        const testEmail = req.query.email || process.env.EMAIL_USER;
        
        if (!testEmail) {
            return res.status(400).json({ 
                error: 'Email address required. Add ?email=your@email.com to the URL' 
            });
        }

        const testVisitor = {
            name: 'Test Visitor',
            email: 'test@example.com',
            phone: '123-456-7890',
            host: 'Test User',
            hostEmail: testEmail,
            purpose: 'Testing email functionality',
            checkInTime: new Date().toISOString()
        };

        console.log('Sending test email to:', testEmail);
        await emailService.sendNotificationEmail(testVisitor);
        
        res.json({ 
            message: 'Test email sent successfully',
            to: testEmail,
            note: 'Check your email inbox and spam folder'
        });
    } catch (error) {
        console.error('Test email error:', error);
        res.status(500).json({ 
            error: 'Failed to send test email', 
            details: error.message 
        });
    }
});

// Test email functionality route
app.get('/api/test-email', async (req, res) => {
    try {
        const testVisitor = {
            name: 'Test Visitor',
            email: 'test@example.com',
            phone: '123-456-7890',
            host: 'Test Host',
            hostEmail: req.query.email || 'recipient@example.com',
            purpose: 'Testing email functionality',
            checkInTime: new Date().toISOString()
        };
        
        await emailService.sendNotificationEmail(testVisitor);
        res.json({ 
            message: 'Test email sent successfully',
            to: testVisitor.hostEmail
        });
    } catch (error) {
        console.error('Test email error:', error);
        res.status(500).json({ 
            error: 'Failed to send test email',
            details: error.message 
        });
    }
});

// Your main application routes
app.post('/api/visitors', async (req, res) => {
    try {
        const { name, email, phone, host, hostEmail, purpose } = req.body;
        
        if (!name || !email || !phone || !host || !hostEmail || !purpose) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        const visitor = await database.addVisitor({
            name, email, phone, host, hostEmail, purpose
        });
        
        // Send notification email
        await emailService.sendNotificationEmail(visitor);
        
        res.status(201).json({ 
            message: 'Visitor registered successfully',
            visitor 
        });
    } catch (error) {
        console.error('Error adding visitor:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/visitors/checkin', async (req, res) => {
    try {
        const { id, name, email } = req.body;
        
        if (!id) {
            return res.status(400).json({ error: 'Visitor ID is required' });
        }
        
        let visitor;
        if (id) {
            // Check if visitor exists
            visitor = await database.getVisitorById(id);
            
            if (!visitor) {
                // Create new visitor with minimal data from QR
                if (!name || !email) {
                    return res.status(400).json({ error: 'Name and email are required for new visitors' });
                }
                
                visitor = await database.addVisitor({
                    name, email, phone: '', host: '', hostEmail: '', purpose: 'QR Check-in'
                });
            }
        }
        
        // Update check-in time
        visitor = await database.checkInVisitor(visitor.id);
        
        // Send notification email
        await emailService.sendNotificationEmail(visitor);
        
        res.json({ 
            message: 'Visitor checked in successfully',
            visitor 
        });
    } catch (error) {
        console.error('Error during check-in:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/visitors/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const visitor = await database.getVisitorById(id);
        
        if (!visitor) {
            return res.status(404).json({ error: 'Visitor not found' });
        }
        
        res.json({ visitor });
    } catch (error) {
        console.error('Error fetching visitor:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/visitors', async (req, res) => {
    try {
        const visitors = await database.getAllVisitors();
        res.json({ visitors });
    } catch (error) {
        console.error('Error fetching visitors:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Checkin redirect route
app.get('/checkin', (req, res) => {
    res.redirect('/index.html#manual');
});

// Root route redirect
app.get('/', (req, res) => {
    res.redirect('/index.html');
});

// Add this with your other routes
// Add this with your other routes in server.js
app.delete('/api/visitors/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log('Attempting to delete visitor with ID:', id);
        
        if (!id) {
            return res.status(400).json({ error: 'Visitor ID is required' });
        }
        
        // First check if visitor exists
        const visitor = await database.getVisitorById(id);
        if (!visitor) {
            console.log('Visitor not found with ID:', id);
            return res.status(404).json({ error: 'Visitor not found' });
        }
        
        console.log('Found visitor to delete:', visitor.name);
        
        // Delete visitor from database
        const success = await database.deleteVisitor(id);
        
        if (success) {
            console.log('Visitor deleted successfully:', id);
            res.json({ 
                message: 'Visitor deleted successfully',
                deletedId: id
            });
        } else {
            console.log('Failed to delete visitor (no rows affected):', id);
            res.status(500).json({ error: 'Failed to delete visitor' });
        }
        
    } catch (error) {
        console.error('Error deleting visitor:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Initialize database and start server
async function startServer() {
    try {
        await database.init();
        console.log('✅ Database initialized successfully');
        
        app.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`🌐 Access the application at: http://localhost:${PORT}`);
            console.log(`📧 Test email setup at: http://localhost:${PORT}/api/test-email-setup`);
            console.log(`📧 Send test email: http://localhost:${PORT}/api/send-test-email?email=your@email.com`);
            console.log(`🔄 Test API: http://localhost:${PORT}/api/test`);
        });
    } catch (err) {
        console.error('❌ Failed to start server:', err);
        process.exit(1);
    }
}

// Start the server
startServer();