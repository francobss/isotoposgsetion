import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html
    });
    console.log('Email enviado:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error enviando email:', error);
    return false;
  }
};

/**
 * Envía notificación de nuevo evento a todos los jugadores con email
 */
export const sendEventNotification = async (eventData) => {
  try {
    const db = (await import('../config/database.js')).default;
    
    // Obtener emails de jugadores activos
    const [players] = await db.query(`
      SELECT DISTINCT u.email, j.nombre, j.apellido
      FROM jugadores j
      JOIN usuarios u ON j.usuario_id = u.id
      WHERE u.email IS NOT NULL 
      AND u.email != ''
      AND u.esta_activo = TRUE
    `);

    if (players.length === 0) {
      console.log('No hay jugadores con email registrado');
      return false;
    }

    const emails = players.map(p => p.email);
    
    const eventDate = new Date(eventData.fecha_evento);
    const formattedDate = eventDate.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const formattedTime = eventData.event_time || eventDate.toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #8B1538 0%, #A61D4A 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0;">🏆 Isotopos</h1>
          <h2 style="margin: 10px 0 0 0; font-weight: normal;">Nuevo Evento Programado</h2>
        </div>
        
        <div style="padding: 30px; background-color: #f9f9f9;">
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #8B1538; margin-top: 0;">${eventData.titulo}</h3>
            <p style="font-size: 16px; color: #333; margin: 10px 0;">
              <strong>📅 Fecha:</strong> ${formattedDate}
            </p>
            <p style="font-size: 16px; color: #333; margin: 10px 0;">
              <strong>🕐 Hora:</strong> ${formattedTime}
            </p>
            ${eventData.location ? `
              <p style="font-size: 16px; color: #333; margin: 10px 0;">
                <strong>📍 Lugar:</strong> ${eventData.location}
              </p>
            ` : ''}
            ${eventData.rival ? `
              <p style="font-size: 16px; color: #333; margin: 10px 0;">
                <strong>⚽ Rival:</strong> ${eventData.rival}
              </p>
            ` : ''}
            ${eventData.notas ? `
              <p style="font-size: 14px; color: #666; margin: 15px 0; padding: 15px; background: #f5f5f5; border-radius: 4px;">
                ${eventData.notas}
              </p>
            ` : ''}
          </div>
          
          <p style="text-align: center; color: #666; font-size: 14px;">
            Por favor, confirma tu asistencia desde la aplicación.
          </p>
        </div>
        
        <div style="padding: 20px; text-align: center; background-color: #333; color: white;">
          <p style="margin: 0; font-size: 12px;">Isotopos - Gestión del Equipo</p>
        </div>
      </div>
    `;

    // Enviar a todos
    await sendEmail({
      to: emails.join(','),
      subject: `⚽ Nuevo Evento: ${eventData.titulo}`,
      html
    });

    console.log(`Notificación de evento enviada a ${emails.length} jugadores`);
    return true;
  } catch (error) {
    console.error('Error enviando notificación de evento:', error);
    return false;
  }
};
