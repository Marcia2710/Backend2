import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT) || 587,
  secure: Number(process.env.MAIL_PORT) === 465,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

export const sendTicketConfirmationEmail = async ({ to, userName, eventTitle, eventDate, eventLocation, quantity, reservationCode }) => {
  const formattedDate = new Date(eventDate).toLocaleString('es-AR', {
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to,
    subject: `Confirmación de inscripción: ${eventTitle} [${reservationCode}]`,
    html: `
      <h2>¡Tu inscripción fue confirmada!</h2>
      <p>Hola <strong>${userName}</strong>,</p>
      <p>Te confirmamos tu reserva para el siguiente evento:</p>
      <ul>
        <li><strong>Evento:</strong> ${eventTitle}</li>
        <li><strong>Fecha:</strong> ${formattedDate}</li>
        <li><strong>Lugar:</strong> ${eventLocation}</li>
        <li><strong>Cantidad de entradas:</strong> ${quantity}</li>
        <li><strong>Código de reserva:</strong> <code>${reservationCode}</code></li>
      </ul>
      <p>¡Te esperamos!</p>
    `
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`Vista previa del email enviado: ${previewUrl}`);
  }

  return info;
};
