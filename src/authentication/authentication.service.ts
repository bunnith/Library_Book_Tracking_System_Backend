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
import EmailConfirmationService from '../emailConfirmation/emailConfirmation.service';
import ForgotPasswordDto from './dto/forgot-password.dto';
import ResetPasswordDto from './dto/reset-password.dto';
import ChangePasswordDto from './dto/change-password.dto';
import RequestResetOtpDto from './dto/requestResetOtp.dto';
import VerifyResetOtpDto from './dto/verifyResetOtp.dto';
import { Role } from './enums/role.enum';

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
    private readonly emailConfirmationService: EmailConfirmationService,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(PasswordResetOtp)
    private readonly passwordResetOtpRepository: Repository<PasswordResetOtp>,
  ) {}

  private otpStore = new Map<string, { otp: string; expiresAt: Date }>();

  public async register(registrationData: RegisterDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(registrationData.password, 10);
    try {
      const createdUser = await this.usersService.create({
        ...registrationData,
        password: hashedPassword,
      });

      // Send confirmation email
      await this.emailConfirmationService.sendVerificationLink(
        createdUser.email,
      );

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

  // Validate user credentials
  public async getAuthenticatedUser(email: string, plainTextPassword: string) {
    try {
      const user = await this.usersService.getByEmail(email);
      await this.verifyPassword(plainTextPassword, user.password || '');
      return user;
    } catch (error) {
      throw new HttpException(
        'Wrong credentials provided',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Verify password helper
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

  // Generate JWT token and cookie
  public getCookieWithJwtAccessToken(userId: number, rememberMe = false) {
    const payload: TokenPayload = { userId };
    const expiresIn = rememberMe
      ? this.configService.get('JWT_REMEMBER_ME_EXPIRATION_TIME')
      : this.configService.get('JWT_EXPIRATION_TIME');

    const token = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: `${expiresIn}s`,
    });

    return {
      token,
      cookie: `Authentication=${token}; HttpOnly; Path=/; Max-Age=${expiresIn}; SameSite=Lax`,
    };
  }

  // Generate JWT refresh token and cookie
  public getCookieWithJwtRefreshToken(userId: number, rememberMe = false) {
    const payload: TokenPayload = { userId };
    const expiresIn = rememberMe
      ? this.configService.get('JWT_REMEMBER_ME_REFRESH_EXPIRATION_TIME')
      : this.configService.get('JWT_REFRESH_TOKEN_EXPIRATION_TIME');

    const token = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn: `${expiresIn}s`,
    });

    const cookie = `Refresh=${token}; HttpOnly; Path=/; Max-Age=${expiresIn}; SameSite=Lax`;
    return {
      cookie,
      token,
    };
  }

  // Generate cookies for logout
  public getCookiesForLogOut() {
    return [
      'Authentication=; HttpOnly; Path=/; Max-Age=0',
      'Refresh=; HttpOnly; Path=/; Max-Age=0',
    ];
  }

  // CHANGE PASSWORD METHOD
  async changePassword(userId: number, changePasswordDto: ChangePasswordDto) {
    const user = await this.usersService.getById(userId);

    // 1️ Ensure user has a password
    if (!user.password) {
      throw new HttpException('Password not set', HttpStatus.BAD_REQUEST);
    }

    // 2️ Verify current password
    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      throw new HttpException(
        'Current password is incorrect',
        HttpStatus.BAD_REQUEST,
      );
    }

    // 3️ Check if new password is same as current
    const isSamePassword = await bcrypt.compare(
      changePasswordDto.newPassword,
      user.password,
    );

    if (isSamePassword) {
      throw new HttpException(
        'New password must be different from current password',
        HttpStatus.BAD_REQUEST,
      );
    }

    // 4️ Hash and update password
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);
    await this.usersService.updatePassword(userId, hashedPassword);

    return {
      message: 'Password changed successfully',
    };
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

  // FORGOT PASSWORD
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.getByEmail(forgotPasswordDto.email);

    // Generate password reset token
    const payload: TokenPayload = { userId: user.id };
    const token = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_PASSWORD_RESET_SECRET'),
      expiresIn: `${this.configService.get('JWT_PASSWORD_RESET_EXPIRATION_TIME')}s`,
    });

    // Send password reset email
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/auth/reset-password?token=${token}`;

    await this.emailService.sendMail({
      to: user.email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Password Reset Request</h2>
          <p>Hello ${user.name},</p>
          <p>We received a request to reset your password. Click the button below to reset it:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #2563eb;">${resetUrl}</p>
          <p>This link will expire in 15 minutes.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px;">This is an automated message, please do not reply.</p>
        </div>
      `,
    });

    return {
      message: 'Password reset link has been sent to your email',
    };
  }

  // Reset password using token from email (for Web - Admin/Staff)
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    try {
      // Verify token
      const payload = this.jwtService.verify(resetPasswordDto.token, {
        secret: this.configService.get('JWT_PASSWORD_RESET_SECRET'),
      });

      const user = await this.usersService.getById(payload.userId);

      // Hash new password
      const hashedPassword = await bcrypt.hash(
        resetPasswordDto.newPassword,
        10,
      );

      // Update password
      await this.usersService.updatePassword(user.id, hashedPassword);

      return {
        message: 'Password has been reset successfully',
      };
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new HttpException(
          'Password reset token has expired',
          HttpStatus.BAD_REQUEST,
        );
      }
      throw new HttpException(
        'Invalid password reset token',
        HttpStatus.BAD_REQUEST,
      );
    }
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

  // REQUEST PASSWORD RESET OTP
  async requestPasswordResetOtp(requestResetOtpDto: RequestResetOtpDto) {
    const user = await this.usersService.getByEmail(requestResetOtpDto.email);

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    // Store OTP with 15 minutes expiration
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);
    this.otpStore.set(user.email, { otp, expiresAt });

    // Send OTP email
    await this.emailService.sendMail({
      to: user.email,
      subject: 'Password Reset OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Password Reset OTP</h2>
          <p>Hello ${user.name},</p>
          <p>Your password reset OTP is:</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 10px; display: inline-block;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #2563eb;">${otp}</span>
            </div>
          </div>
          <p>This OTP will expire in 15 minutes.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px;">This is an automated message, please do not reply.</p>
        </div>
      `,
    });

    return {
      message: 'Password reset OTP has been sent to your email',
    };
  }

  // VERIFY RESET OTP
  async verifyResetOtp(verifyResetOtpDto: VerifyResetOtpDto) {
    const user = await this.usersService.getByEmail(verifyResetOtpDto.email);

    // Get stored OTP
    const storedData = this.otpStore.get(user.email);

    if (!storedData) {
      throw new HttpException(
        'No OTP request found. Please request a new OTP',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Check if OTP is expired
    if (new Date() > storedData.expiresAt) {
      this.otpStore.delete(user.email);
      throw new HttpException(
        'OTP has expired. Please request a new one',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Verify OTP
    if (storedData.otp !== verifyResetOtpDto.otp) {
      throw new HttpException('Invalid OTP', HttpStatus.BAD_REQUEST);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(verifyResetOtpDto.newPassword, 10);
    // Update password
    await this.usersService.updatePassword(user.id, hashedPassword);

    // Remove used OTP
    this.otpStore.delete(user.email);

    return {
      message: 'Password has been reset successfully',
    };
  }

  // ADMIN: UPDATE USER ROLE
  async updateUserRole(adminId: number, userId: number, newRole: Role) {
    // Verify admin
    const admin = await this.usersService.getById(adminId);
    if (admin.role !== Role.ADMIN) {
      throw new HttpException(
        'Only administrators can update user roles',
        HttpStatus.FORBIDDEN,
      );
    }

    // Update role
    await this.usersService.updateUserRole(userId, newRole);

    return {
      message: 'User role updated successfully',
    };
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
