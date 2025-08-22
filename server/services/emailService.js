const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        // For development/testing, use Ethereal Email by default
        if (process.env.NODE_ENV !== 'production' || !process.env.EMAIL_USER) {
            this.createTestAccount();
        } else {
            // Create transporter - using Gmail as example
            // In production, use environment variables for credentials
            this.transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS // Use app password for Gmail
                }
            });
        }
    }

    async createTestAccount() {
        try {
            // Create test account for development
            const testAccount = await nodemailer.createTestAccount();
            
            this.transporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });

            console.log('Test email account created:');
            console.log('User:', testAccount.user);
            console.log('Pass:', testAccount.pass);
        } catch (error) {
            console.error('Failed to create test account:', error);
        }
    }

    async sendReceiptEmail(orderData, pdfBuffer, recipientEmail, restaurantInfo = {}) {
        try {
            const {
                orderNumber,
                customerName,
                totalAmount,
                createdAt,
                employeeName
            } = orderData;

            const restaurant = {
                name: restaurantInfo.name || 'Restaurant POS',
                email: restaurantInfo.email || 'noreply@restaurant.com',
                phone: restaurantInfo.phone || '(555) 123-4567'
            };

            const mailOptions = {
                from: `"${restaurant.name}" <${restaurant.email}>`,
                to: recipientEmail,
                subject: `Receipt for Order #${orderNumber}`,
                html: this.generateReceiptEmailHTML(orderData, restaurant),
                attachments: [
                    {
                        filename: `receipt-${orderNumber}.pdf`,
                        content: pdfBuffer,
                        contentType: 'application/pdf'
                    }
                ]
            };

            const info = await this.transporter.sendMail(mailOptions);
            
            console.log('Email sent:', info.messageId);
            
            // For development with Ethereal Email, log preview URL
            if (process.env.NODE_ENV === 'development') {
                console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
            }

            return {
                success: true,
                messageId: info.messageId,
                previewUrl: process.env.NODE_ENV === 'development' ? nodemailer.getTestMessageUrl(info) : null
            };
        } catch (error) {
            console.error('Error sending email:', error);
            throw new Error('Failed to send email: ' + error.message);
        }
    }

    generateReceiptEmailHTML(orderData, restaurant) {
        const {
            orderNumber,
            customerName,
            tableNumber,
            totalAmount,
            createdAt,
            employeeName,
            orderType,
            items = []
        } = orderData;

        const formatDate = (date) => {
            return new Date(date).toLocaleString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Receipt - Order #${orderNumber}</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        background-color: #f8f9fa;
                        margin: 0;
                        padding: 20px;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background: white;
                        border-radius: 8px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                        overflow: hidden;
                    }
                    .header {
                        background: linear-gradient(135deg, #007bff, #0056b3);
                        color: white;
                        padding: 30px;
                        text-align: center;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: 300;
                    }
                    .header p {
                        margin: 10px 0 0 0;
                        opacity: 0.9;
                    }
                    .content {
                        padding: 30px;
                    }
                    .order-info {
                        background: #f8f9fa;
                        padding: 20px;
                        border-radius: 8px;
                        margin-bottom: 25px;
                        border-left: 4px solid #007bff;
                    }
                    .order-info h3 {
                        margin: 0 0 15px 0;
                        color: #007bff;
                        font-size: 18px;
                    }
                    .info-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 8px;
                        padding: 5px 0;
                    }
                    .info-label {
                        font-weight: 600;
                        color: #666;
                    }
                    .info-value {
                        color: #333;
                    }
                    .items-section {
                        margin-bottom: 25px;
                    }
                    .items-section h3 {
                        color: #333;
                        border-bottom: 2px solid #e9ecef;
                        padding-bottom: 10px;
                    }
                    .item {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 12px 0;
                        border-bottom: 1px solid #f1f3f4;
                    }
                    .item:last-child {
                        border-bottom: none;
                    }
                    .item-name {
                        font-weight: 500;
                    }
                    .item-price {
                        font-weight: 600;
                        color: #007bff;
                    }
                    .total-section {
                        background: #f8f9fa;
                        padding: 20px;
                        border-radius: 8px;
                        border: 2px solid #e9ecef;
                    }
                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 10px;
                        font-size: 16px;
                    }
                    .total-final {
                        font-size: 20px;
                        font-weight: bold;
                        color: #007bff;
                        border-top: 2px solid #007bff;
                        padding-top: 15px;
                        margin-top: 15px;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 25px;
                        text-align: center;
                        color: #666;
                        border-top: 1px solid #e9ecef;
                    }
                    .footer p {
                        margin: 5px 0;
                    }
                    .attachment-note {
                        background: #e3f2fd;
                        padding: 15px;
                        border-radius: 6px;
                        margin-top: 20px;
                        border-left: 4px solid #2196f3;
                    }
                    .attachment-note strong {
                        color: #1976d2;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>${restaurant.name}</h1>
                        <p>Thank you for your order!</p>
                    </div>
                    
                    <div class="content">
                        <div class="order-info">
                            <h3>Order Information</h3>
                            <div class="info-row">
                                <span class="info-label">Order Number:</span>
                                <span class="info-value">#${orderNumber}</span>
                            </div>
                            <div class="info-row">
                                <span class="info-label">Date & Time:</span>
                                <span class="info-value">${formatDate(createdAt)}</span>
                            </div>
                            ${customerName ? `
                            <div class="info-row">
                                <span class="info-label">Customer:</span>
                                <span class="info-value">${customerName}</span>
                            </div>
                            ` : ''}
                            ${tableNumber ? `
                            <div class="info-row">
                                <span class="info-label">Table:</span>
                                <span class="info-value">${tableNumber}</span>
                            </div>
                            ` : ''}
                            <div class="info-row">
                                <span class="info-label">Order Type:</span>
                                <span class="info-value">${orderType?.replace('_', ' ')?.toUpperCase()}</span>
                            </div>
                            ${employeeName ? `
                            <div class="info-row">
                                <span class="info-label">Served by:</span>
                                <span class="info-value">${employeeName}</span>
                            </div>
                            ` : ''}
                        </div>

                        ${items.length > 0 ? `
                        <div class="items-section">
                            <h3>Order Items</h3>
                            ${items.map(item => `
                                <div class="item">
                                    <div class="item-name">${item.quantity}x ${item.name}</div>
                                    <div class="item-price">£${item.price.toFixed(2)}</div>
                                </div>
                            `).join('')}
                        </div>
                        ` : ''}

                        <div class="total-section">
                            <div class="total-row total-final">
                                <span>Total Amount:</span>
                                <span>£${totalAmount.toFixed(2)}</span>
                            </div>
                        </div>

                        <div class="attachment-note">
                            <strong>📎 PDF Receipt:</strong> A detailed PDF receipt is attached to this email for your records.
                        </div>
                    </div>
                    
                    <div class="footer">
                        <p><strong>${restaurant.name}</strong></p>
                        <p>Phone: ${restaurant.phone}</p>
                        <p>Thank you for your business! We hope to see you again soon.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    // Test email configuration
    async testConnection() {
        try {
            await this.transporter.verify();
            console.log('Email service is ready to send emails');
            return true;
        } catch (error) {
            console.error('Email service error:', error);
            return false;
        }
    }
}

module.exports = new EmailService();