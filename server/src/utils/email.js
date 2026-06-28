const nodemailer = require('nodemailer');

const sendOTPEmail = async (email, name, otp) => {
  const isMock = !process.env.EMAIL_USER || process.env.EMAIL_USER === 'mock_email@gmail.com';

  if (isMock) {
    console.log(`\n======================================================`);
    console.log(`[SMTP SIMULATION] To: ${email}`);
    console.log(`[SMTP SIMULATION] Subject: Skill Bridge Account OTP Verification`);
    console.log(`[SMTP SIMULATION] Hello ${name}, your verification OTP code is: ${otp}`);
    console.log(`======================================================\n`);
    return { success: true, simulated: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: `"Skill Bridge Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Skill Bridge - Verify Your Account OTP',
      html: `
        <div style="font-family: 'Poppins', sans-serif; background-color: #0b0f19; color: #f3f4f6; padding: 30px; border-radius: 12px; max-width: 500px; margin: auto; border: 1px solid rgba(255,255,255,0.08);">
          <h2 style="color: #2563eb; text-align: center; font-weight: 800;">Skill Bridge</h2>
          <hr style="border-color: rgba(255,255,255,0.05); margin-bottom: 20px;" />
          <p>Hello <strong>${name}</strong>,</p>
          <p>Thank you for registering on Skill Bridge Tutoring Marketplace. Please use the following 6-digit One-Time Password (OTP) to verify your email address:</p>
          <div style="background-color: rgba(255,255,255,0.03); padding: 15px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); text-align: center; margin: 20px 0;">
            <span style="font-size: 24px; font-weight: 900; letter-spacing: 6px; color: #7c3aed;">${otp}</span>
          </div>
          <p style="font-size: 12px; color: #9ca3af;">This code is valid for 10 minutes. If you did not request this verification, please ignore this email.</p>
          <hr style="border-color: rgba(255,255,255,0.05); margin-top: 25px;" />
          <p style="font-size: 11px; text-align: center; color: #4b5563;">Skill Bridge Support Team | Helpline: +91 7753027192</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`[SMTP] Real email successfully sent to ${email}`);
    return { success: true, simulated: false };
  } catch (error) {
    console.error('[SMTP Error] Failed to send real email. Falling back to simulation.', error.message);
    // Fallback print to terminal
    console.log(`\n======================================================`);
    console.log(`[SMTP FALLBACK] To: ${email}`);
    console.log(`[SMTP FALLBACK] OTP Code: ${otp}`);
    console.log(`======================================================\n`);
    return { success: false, error: error.message };
  }
};

module.exports = { sendOTPEmail };
