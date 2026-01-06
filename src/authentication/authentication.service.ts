import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import RegisterDto from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { PostgresErrorCode } from '../database/postgresErrorCodes.enum';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import TokenPayload from './tokenPayload.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import User from '../users/users.entity';
import PasswordResetOtp from './entities/passwordReset.entity';
import EmailService from '../email/email.service';

interface PasswordResetTokenPayload {
  email: string;
}

@Injectable()
export class AuthenticationService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(PasswordResetOtp)
    private readonly passwordResetOtpRepository: Repository<PasswordResetOtp>,
  ) {}

  public async register(registrationData: RegisterDto) {
    const hashedPassword = await bcrypt.hash(registrationData.password, 10);
    try {
      const createdUser = await this.usersService.create({
        ...registrationData,
        password: hashedPassword,
      });
      return createdUser;
    } catch (error: any) {
      if (error?.code === PostgresErrorCode.UniqueViolation) {
        throw new HttpException(
          'User with that email already exists',
          HttpStatus.BAD_REQUEST,
        );
      }
      throw new HttpException(
        'Something went wrong',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  public async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.usersService.getById(userId);
    if (!user) {
      throw new NotFoundException('User not found...');
    }
    //Verify current password
    await this.verifyPassword(currentPassword, user.password || '');

    //Compare the old password with the password in DB
    const passwordMatch = await bcrypt.compare(
      currentPassword,
      user.password || '',
    );
    if (!passwordMatch) {
      throw new UnauthorizedException('Wrong credentials');
    }

    //Change user's password
    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password using repository
    await this.usersRepository.update(userId, {
      password: newHashedPassword,
    });

    return { message: 'Password changed successfully' };
  }

  // WEB: RESET LINK METHOD (For Admin/Staff)
  public async sendPasswordResetLink(email: string) {
    // Check if user exists
    const user = await this.usersService.getByEmail(email);

    // Generate JWT token (expires in 15 minutes)
    const resetToken = this.generatePasswordResetToken(email);

    // Create reset URL
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${resetToken}`;

    // Send email with link
    const emailText = `
Hello,

You requested to reset your password. Click the link below to reset your password:

${resetUrl}

This link will expire in 15 minutes.

If you didn't request this, please ignore this email.

Best regards,
Library Book Tracking System
    `;

    await this.emailService.sendMail({
      to: email,
      subject: 'Password Reset Request',
      text: emailText,
    });

    return {
      message: 'Password reset link has been sent to your email',
      email,
    };
  }

  // FORGOT PASSWORD (Generate reset token and return it)
  public async forgotPassword(email: string) {
    // Check if user exists with this email
    const user = await this.usersService.getByEmail(email);

    // Generate password reset token
    const resetToken = this.generatePasswordResetToken(email);

    // In production, you would send this token via email
    // For now, we return it in the response for testing
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${resetToken}`;

    return {
      message:
        'Password reset token generated. In production, this would be sent via email.',
      token: resetToken, // For testing - remove in production
      resetUrl: resetUrl, // For testing - remove in production
    };
  }

  public generatePasswordResetToken(email: string): string {
    const payload: PasswordResetTokenPayload = { email };
    const secret =
      this.configService.get('JWT_PASSWORD_RESET_SECRET') ||
      'password-reset-secret';
    const expirationTime =
      this.configService.get('JWT_PASSWORD_RESET_EXPIRATION_TIME') || '3600';

    return this.jwtService.sign(payload, {
      secret,
      expiresIn: parseInt(expirationTime),
    });
  }

  public async sendPasswordResetEmail(email: string): Promise<string> {
    // Check if user exists
    const user = await this.usersService.getByEmail(email);

    // Generate reset token
    const resetToken = this.generatePasswordResetToken(email);

    // In a real app, you would send this via email
    // For now, we'll return it (for testing purposes)
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${resetToken}`;

    // TODO: Send email with resetUrl
    // await this.emailService.sendMail({
    //   to: email,
    //   subject: 'Password Reset Request',
    //   text: `Click here to reset your password: ${resetUrl}`,
    // });

    return resetToken; // Return token for testing (remove in production)
  }

  public async decodePasswordResetToken(token: string): Promise<string> {
    try {
      const secret =
        this.configService.get('JWT_PASSWORD_RESET_SECRET') ||
        'password-reset-secret';
      const payload = await this.jwtService.verify<PasswordResetTokenPayload>(
        token,
        {
          secret,
        },
      );

      if (typeof payload === 'object' && 'email' in payload) {
        return payload.email;
      }
      throw new BadRequestException('Invalid reset token');
    } catch (error: any) {
      if (error?.name === 'TokenExpiredError') {
        throw new BadRequestException(
          'Reset link has expired. Please request a new one.',
        );
      }
      throw new BadRequestException('Invalid reset token');
    }
  }

  //Reset password using JWT token (for Web - Admin/Staff)
  public async resetPasswordWithToken(resetToken: string, newPassword: string) {
    // Decode and verify token
    const email = await this.decodePasswordResetToken(resetToken);

    // Get user
    const user = await this.usersService.getByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await this.usersRepository.update(user.id, {
      password: hashedNewPassword,
    });

    return {
      message: 'Password has been reset successfully',
      email,
    };
  }

  public async resetPassword(resetToken: string, newPassword: string) {
    // Decode and verify the reset token
    const email = await this.decodePasswordResetToken(resetToken);

    // Get user by email
    const user = await this.usersService.getByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password using repository
    await this.usersRepository.update(user.id, {
      password: hashedNewPassword,
    });

    return { message: 'Password reset successfully' };
  }

  // MOBILE: OTP METHOD (For Users/Students)
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  //Send OTP code via email (for Mobile - Users/Students)
  public async sendPasswordResetOTP(email: string) {
    // Check if user exists
    const user = await this.usersService.getByEmail(email);

    // Check rate limiting (prevent spam)
    const recentOtp = await this.passwordResetOtpRepository.findOne({
      where: { email },
      order: { createdAt: 'DESC' },
    });

    if (recentOtp) {
      const timeSinceLastOtp = Date.now() - recentOtp.createdAt.getTime();
      if (timeSinceLastOtp < 30000) {
        // 1 minute
        throw new BadRequestException(
          'Please wait 30s before requesting a new code',
        );
      }
    }

    // Delete any existing unused OTPs for this email
    await this.passwordResetOtpRepository.delete({
      email,
      isUsed: false,
    });

    // Generate new OTP
    const otp = this.generateOTP();

    // Calculate expiration (15 minutes)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);

    // Save OTP to database
    const otpEntity = this.passwordResetOtpRepository.create({
      email,
      otp,
      expiresAt,
    });
    await this.passwordResetOtpRepository.save(otpEntity);

    // Send email with OTP
    const emailText = `
Hello,

Your password reset verification code is: ${otp}

This code will expire in 15 minutes.

If you didn't request this code, please ignore this email and ensure your account is secure.

Best regards,
Library Book Tracking System
    `;

    await this.emailService.sendMail({
      to: email,
      subject: 'Password Reset Verification Code',
      text: emailText,
    });

    return {
      message: 'Verification code has been sent to your email',
      email,
      expiresIn: '15 minutes',
    };
  }

  // Verify OTP and reset password (for Mobile - Users/Students)
  public async resetPasswordWithOTP(
    email: string,
    otp: string,
    newPassword: string,
  ) {
    // Step 1: Find OTP record (REMOVED otp from query - find any unused OTP for this email)
    const otpEntity = await this.passwordResetOtpRepository.findOne({
      where: {
        email,
        isUsed: false,
      },
      order: {
        createdAt: 'DESC', // Get the most recent one
      },
    });

    // Step 2: Check if OTP record exists
    if (!otpEntity) {
      throw new BadRequestException(
        'No verification code found for this email. Please request a new one.',
      );
    }

    // Step 3: Check if expired
    if (new Date() > otpEntity.expiresAt) {
      throw new BadRequestException(
        'Verification code has expired. Please request a new one.',
      );
    }

    // Step 4: Check failed attempts (max 3 times)
    if (otpEntity.failedAttempts >= 3) {
      throw new BadRequestException(
        'Too many failed attempts. Please request a new code.',
      );
    }

    // Step 5: CHECK IF OTP MATCHES (This is the critical part!)
    if (otpEntity.otp !== otp) {
      // OTP is WRONG - increment failed attempts
      const newFailedAttempts = otpEntity.failedAttempts + 1;

      await this.passwordResetOtpRepository.update(otpEntity.id, {
        failedAttempts: newFailedAttempts,
      });

      const remainingAttempts = 3 - newFailedAttempts;

      if (remainingAttempts > 0) {
        throw new BadRequestException(
          `Invalid verification code. ${remainingAttempts} attempt(s) remaining.`,
        );
      } else {
        throw new BadRequestException(
          'Too many failed attempts. Please request a new code.',
        );
      }
    }

    // Step 6: OTP is correct! Get user
    const user = await this.usersService.getByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Step 7: Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Step 8: Update password
    await this.usersRepository.update(user.id, {
      password: hashedNewPassword,
    });

    // Step 9: Mark OTP as used
    await this.passwordResetOtpRepository.update(otpEntity.id, {
      isUsed: true,
    });

    return {
      message: 'Password has been reset successfully',
      email,
    };
  }

  //Cleanup expired OTPs (run periodically)
  public async cleanupExpiredOTPs() {
    const result = await this.passwordResetOtpRepository.delete({
      expiresAt: LessThan(new Date()),
    });

    return {
      message: 'Expired OTPs cleaned up',
      deletedCount: result.affected || 0,
    };
  }

  public getCookieWithJwtAccessToken(
    userId: number,
    isSecondFactorAuthenticated = false,
    rememberMe = false,
  ) {
    const payload: TokenPayload = { userId, isSecondFactorAuthenticated };
    const secret =
      this.configService.get('JWT_ACCESS_TOKEN_SECRET') ||
      this.configService.get('JWT_SECRET');
    // Calculate expiration time based on rememberMe
    let expirationTime: string;
    if (rememberMe) {
      // 30 days for remember me
      expirationTime =
        this.configService.get('JWT_REMEMBER_ME_EXPIRATION_TIME') || '2592000';
    } else {
      // 1 hour for normal login
      expirationTime =
        this.configService.get('JWT_ACCESS_TOKEN_EXPIRATION_TIME') ||
        this.configService.get('JWT_EXPIRATION_TIME') ||
        '3600';
    }

    const token = this.jwtService.sign(payload, {
      secret,
      expiresIn: parseInt(expirationTime),
    });
    return `Authentication=${token}; HttpOnly; Path=/; Max-Age=${expirationTime}`;
  }

  public getCookieWithJwtRefreshToken(
    userId: number,
    rememberMe: boolean = false,
    // rememberMe: boolean,
  ) {
    const payload: TokenPayload = { userId };
    const secret = this.configService.get('JWT_REFRESH_TOKEN_SECRET');

    // Calculate expiration time based on rememberMe
    let expirationTime: string;
    if (rememberMe) {
      // 30 days for remember me
      expirationTime =
        this.configService.get('JWT_REMEMBER_ME_REFRESH_EXPIRATION_TIME') ||
        '2592000';
    } else {
      // 3 days for normal login
      expirationTime =
        this.configService.get('JWT_REFRESH_TOKEN_EXPIRATION_TIME') || '259200';
    }

    const token = this.jwtService.sign(payload, {
      secret,
      expiresIn: parseInt(expirationTime),
    });

    const cookie = `Refresh=${token}; HttpOnly; Path=/; Max-Age=${expirationTime}`;

    return {
      cookie,
      token,
    };
  }

  public getCookiesForLogOut() {
    return [
      'Authentication=; HttpOnly; Path=/; Max-Age=0',
      'Refresh=; HttpOnly; Path=/; Max-Age=0',
    ];
  }

  public async getAuthenticatedUser(email: string, plainTextPassword: string) {
    try {
      const user = await this.usersService.getByEmail(email);
      await this.verifyPassword(plainTextPassword, user.password || '');
      return user;
    } catch {
      throw new HttpException(
        'Wrong credentials provided',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async verifyPassword(
    plainTextPassword: string,
    hashedPassword: string,
  ) {
    const isPasswordMatching = await bcrypt.compare(
      plainTextPassword,
      hashedPassword,
    );
    if (!isPasswordMatching) {
      throw new HttpException(
        'Wrong credentials provided',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  public async getUserFromAuthenticationToken(token: string) {
    const secret =
      this.configService.get('JWT_ACCESS_TOKEN_SECRET') ||
      this.configService.get('JWT_SECRET');
    const payload: TokenPayload = this.jwtService.verify(token, {
      secret,
    });
    if (payload.userId) {
      return this.usersService.getById(payload.userId);
    }
  }
}
