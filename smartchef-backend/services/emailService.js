const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE, // 'gmail'
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async send2FACode(email, code, userName) {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'SmartChef <noreply@smartchef.com>',
      to: email,
      subject: 'Código de verificación SmartChef',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Código de verificación SmartChef</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #f39c12; margin-bottom: 10px;">🍽️ SmartChef</h1>
            <h2 style="color: #2c3e50; margin-top: 0;">Código de verificación</h2>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <p>Hola <strong>${userName}</strong>,</p>
            <p>Has solicitado iniciar sesión en tu cuenta de SmartChef. Para completar el proceso, utiliza el siguiente código de verificación:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <div style="background-color: #fff; border: 3px solid #f39c12; border-radius: 8px; padding: 20px; display: inline-block;">
                <h1 style="color: #2c3e50; font-size: 36px; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace;">
                  ${code}
                </h1>
              </div>
            </div>
            
            <p><strong>⏰ Este código expira en 10 minutos.</strong></p>
            <p>Si no solicitaste este código, puedes ignorar este email de forma segura.</p>
          </div>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #7f8c8d; font-size: 14px;">
            <p>Este es un email automático, por favor no respondas a este mensaje.</p>
            <p>© 2025 SmartChef. Todos los derechos reservados.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        SmartChef - Código de verificación
        
        Hola ${userName},
        
        Has solicitado iniciar sesión en tu cuenta de SmartChef.
        
        Tu código de verificación es: ${code}
        
        Este código expira en 10 minutos.
        
        Si no solicitaste este código, puedes ignorar este email.
        
        © 2025 SmartChef
      `
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('📧 Email 2FA enviado:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Error enviando email 2FA:', error);
      return { success: false, error: error.message };
    }
  }

  // Generar código de 6 dígitos
  generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Verificar si el transporter está configurado correctamente
  async verifyConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Conexión SMTP verificada correctamente');
      return true;
    } catch (error) {
      console.error('❌ Error en conexión SMTP:', error);
      return false;
    }
  }
}

module.exports = new EmailService();