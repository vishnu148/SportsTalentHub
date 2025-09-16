import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import twilio from 'twilio';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Initialize Twilio client
const twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
const TWILIO_SERVICE_SID = process.env.TWILIO_SERVICE_SID;

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    phone: string;
  };
}

export const generateToken = (userId: string, role: string, phone: string): string => {
  return jwt.sign({ userId, role, phone }, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = {
      id: decoded.userId,
      role: decoded.role,
      phone: decoded.phone
    };
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Twilio Verify functions
export const sendOTP = async (phone: string): Promise<{ success: boolean; message?: string; sessionId?: string }> => {
  try {
    if (!TWILIO_SERVICE_SID) {
      throw new Error('Twilio Service SID not configured');
    }

    // Format phone number to E.164 format if not already
    const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;
    
    const verification = await twilioClient.verify.v2
      .services(TWILIO_SERVICE_SID)
      .verifications
      .create({ 
        to: formattedPhone, 
        channel: 'sms' 
      });

    return {
      success: true,
      sessionId: verification.sid,
      message: 'OTP sent successfully'
    };
  } catch (error: any) {
    console.error('Twilio send OTP error:', error);
    return {
      success: false,
      message: error.message || 'Failed to send OTP'
    };
  }
};

export const verifyOTP = async (phone: string, code: string): Promise<{ success: boolean; message?: string }> => {
  try {
    if (!TWILIO_SERVICE_SID) {
      throw new Error('Twilio Service SID not configured');
    }

    // Format phone number to E.164 format if not already
    const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;

    const verificationCheck = await twilioClient.verify.v2
      .services(TWILIO_SERVICE_SID)
      .verificationChecks
      .create({
        to: formattedPhone,
        code: code
      });

    if (verificationCheck.status === 'approved') {
      return {
        success: true,
        message: 'OTP verified successfully'
      };
    } else {
      return {
        success: false,
        message: 'Invalid or expired OTP'
      };
    }
  } catch (error: any) {
    console.error('Twilio verify OTP error:', error);
    return {
      success: false,
      message: error.message || 'Failed to verify OTP'
    };
  }
};