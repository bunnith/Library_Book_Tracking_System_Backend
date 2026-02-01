import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import EmailService from '../email/email.service';
import { UsersService } from '../users/users.service';
import VerificationTokenPayload from './verificationTokenPayload.interface';

@Injectable()
class EmailConfirmationService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
    private readonly usersService: UsersService,
  ) {}

  /**
   * Send verification email
   */
  public async sendVerificationLink(email: string) {
    const payload: VerificationTokenPayload = { email };
    const token = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_VERIFICATION_TOKEN_SECRET'),
      expiresIn: `${this.configService.get('JWT_VERIFICATION_TOKEN_EXPIRATION_TIME')}s`,
    });

    const confirmationUrl = `${this.configService.get('EMAIL_CONFIRMATION_URL')}?token=${token}`;

    const text = `Welcome! To confirm your email address, click here: ${confirmationUrl}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Library Book Tracking System!</h1>
        </div>
        
        <div style="background-color: #ffffff; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <p style="font-size: 16px; color: #333; line-height: 1.6;">Hello,</p>
          
          <p style="font-size: 16px; color: #333; line-height: 1.6;">
            Thank you for registering! Please confirm your email address to activate your account.
          </p>
          
          <div style="text-align: center; margin: 40px 0;">
            <a href="${confirmationUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 40px; 
                      text-decoration: none; 
                      border-radius: 25px; 
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
              Confirm Email Address
            </a>
          </div>
          
          <p style="font-size: 14px; color: #666; line-height: 1.6;">
            Or copy and paste this link into your browser:
          </p>
          
          <p style="font-size: 14px; color: #667eea; word-break: break-all; background-color: #f7f7f7; padding: 15px; border-radius: 5px;">
            ${confirmationUrl}
          </p>
          
          <p style="font-size: 14px; color: #999; line-height: 1.6; margin-top: 30px;">
            This link will expire in 24 hours.
          </p>
          
          <p style="font-size: 14px; color: #999; line-height: 1.6;">
            If you didn't create an account, you can safely ignore this email.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding: 20px;">
          <p style="font-size: 12px; color: #999;">
            This is an automated message, please do not reply.
          </p>
        </div>
      </div>
    `;

    return this.emailService.sendMail({
      to: email,
      subject: 'Email Confirmation',
      text,
      html,
    });
  }

  /**
   * Confirm email using token
   */
  public async confirmEmail(token: string) {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_VERIFICATION_TOKEN_SECRET'),
      });
      const email = payload?.email;
      if (typeof email !== 'string') {
        throw new BadRequestException('Invalid token payload');
      }

      const user = await this.usersService.getByEmail(email);

      if (user.isEmailConfirmed) {
        return {
          message: 'Email already confirmed',
          alreadyConfirmed: true,
        };
      }

      await this.usersService.markEmailAsConfirmed(email);

      return {
        message: 'Email confirmed successfully',
        alreadyConfirmed: false,
      };
    } catch (error) {
      if (error?.name === 'TokenExpiredError') {
        throw new BadRequestException('Email confirmation token expired');
      }
      throw new BadRequestException('Invalid email confirmation token');
    }
  }

  /**
   * Resend confirmation email
   */
  public async resendConfirmationLink(userId: number) {
    const user = await this.usersService.getById(userId);

    if (user.isEmailConfirmed) {
      throw new BadRequestException('Email already confirmed');
    }

    await this.sendVerificationLink(user.email);

    return {
      message: 'Verification email sent successfully',
    };
  }

  /**
   * Decode confirmation token (for debugging)
   */
  public async decodeConfirmationToken(token: string) {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_VERIFICATION_TOKEN_SECRET'),
      });

      if (typeof payload === 'object' && 'email' in payload) {
        return payload.email;
      }
      throw new BadRequestException();
    } catch (error) {
      if (error?.name === 'TokenExpiredError') {
        throw new BadRequestException('Email confirmation token expired');
      }
      throw new BadRequestException('Invalid email confirmation token');
    }
  }
}

export default EmailConfirmationService;
