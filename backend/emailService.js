const nodemailer = require('nodemailer');

console.log('=== EMAIL SERVICE INITIALIZATION ===');
console.log('Email user configured:', !!process.env.EMAIL_USER);
console.log('Email pass configured:', !!process.env.EMAIL_PASS);

let transporter;

try {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Verify connection configuration
        transporter.verify(function(error, success) {
            if (error) {
                console.log('❌ Email transporter verification failed:', error);
            } else {
                console.log('✅ Email server is ready to take messages');
            }
        });
    } else {
        console.log('ℹ️ Email credentials not configured. Emails will be logged instead of sent.');
    }
} catch (error) {
    console.log('❌ Email transporter creation failed:', error);
}

function sendNotificationEmail(visitor) {
    console.log('\n=== ATTEMPTING TO SEND EMAIL ===');
    console.log('To:', visitor.hostEmail);
    console.log('Visitor:', visitor.name);
    console.log('Purpose:', visitor.purpose);
    
    // Check if email is configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('❌ Email not sent - credentials missing');
        console.log('Would send email to:', visitor.hostEmail);
        console.log('Email content:', {
            subject: `Visitor Notification: ${visitor.name} is here to see you`,
            body: `Visitor ${visitor.name} is here to see ${visitor.host} for ${visitor.purpose}`
        });
        return Promise.resolve();
    }
    
    // Check if transporter was created successfully
    if (!transporter) {
        console.log('❌ Email not sent - transporter not available');
        return Promise.resolve();
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: visitor.hostEmail,
        subject: `Visitor Notification: ${visitor.name} is here to see you`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #3498db;">Visitor Notification</h2>
                <p>Hello ${visitor.host},</p>
                <p>You have a visitor waiting for you. Here are the details:</p>
                
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h3 style="color: #2c3e50; margin-top: 0;">Visitor Details:</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Name:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${visitor.name}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Email:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${visitor.email || 'Not provided'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Phone:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${visitor.phone || 'Not provided'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Purpose:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${visitor.purpose}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Check-in Time:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${new Date(visitor.checkInTime).toLocaleString()}</td>
                        </tr>
                    </table>
                </div>
                
                <p>Please proceed to reception to meet your visitor.</p>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #7f8c8d; font-size: 12px;">
                    <p>This is an automated message from the Visitor Management System.</p>
                </div>
            </div>
        `
    };
    
    return transporter.sendMail(mailOptions)
        .then(info => {
            console.log('✅ Email sent successfully to:', visitor.hostEmail);
            console.log('📧 Message ID:', info.messageId);
            return info;
        })
        .catch(error => {
            console.error('❌ Error sending email to', visitor.hostEmail, ':', error);
            // Don't throw error to prevent breaking the visitor registration
            return Promise.resolve();
        });
}

module.exports = {
    sendNotificationEmail
};