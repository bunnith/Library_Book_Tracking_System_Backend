import {
  Body,
  Req,
  Controller,
  HttpCode,
  Post,
  UseGuards,
  Get,
  ClassSerializerInterceptor,
  UseInterceptors,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import RegisterDto from './dto/register.dto';
import type RequestWithUser from './requestWithUser.interface';
import { LocalAuthenticationGuard } from './local-auth/localAuthentication.guard';
import JwtAuthenticationGuard from './jwt-auth/jwt-authentication.guard';
import { UsersService } from '../users/users.service';
import JwtRefreshGuard from './refresh-auth/jwt-refresh.guard';
import { EmailConfirmationGuard } from '../emailConfirmation/emailConfirmation.guard';
import EmailConfirmationService from '../emailConfirmation/emailConfirmation.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
// import LogInDto from './dto/logIn.dto';
import ChangePasswordDto from './dto/change-password.dto';
import ResetPasswordDto from './dto/reset-password.dto';
import ForgotPasswordDto from './dto/forgot-password.dto';
import RequestResetOtpDto from './dto/requestResetOtp.dto';
import VerifyResetOtpDto from './dto/verifyResetOtp.dto';
import UpdateRoleDto from './dto/updateRole.dto';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { Role } from './enums/role.enum';
import { Res } from '@nestjs/common';
import express from 'express';
import express_1 from 'express';

@ApiTags('Authentication')
@Controller('authentication')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthenticationController {
  constructor(
    private readonly authenticationService: AuthenticationService,
    private readonly usersService: UsersService,
    private readonly emailConfirmationService: EmailConfirmationService,
  ) {}

  @Post('register')
  async register(
    @Body() registrationData: RegisterDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.authenticationService.register(registrationData);
    // Generate access and refresh tokens
    const accessTokenData =
      this.authenticationService.getCookieWithJwtAccessToken(user.id, false);
    const refreshTokenData =
      this.authenticationService.getCookieWithJwtRefreshToken(user.id, false);

    // Save refresh token to database
    await this.usersService.setCurrentRefreshToken(
      refreshTokenData.token,
      user.id,
    );

    // Set cookies
    res.setHeader('Set-Cookie', [
      accessTokenData.cookie,
      refreshTokenData.cookie,
    ]);

    return {
      message:
        'Registration successful. Please check your email to verify your account.',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phoneNumber: user.phoneNumber,
        role: user.role,
        isEmailConfirmed: user.isEmailConfirmed,
      },
      accessToken: accessTokenData.token,
      refreshToken: refreshTokenData.token,
    };
  }

  @HttpCode(200)
  @UseGuards(LocalAuthenticationGuard)
  @Post('log-in')
  async logIn(
    @Req() request: RequestWithUser,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const { user, body } = request;
    const rememberMe = body.rememberMe || false;

    const accessTokenData =
      this.authenticationService.getCookieWithJwtAccessToken(
        user.id,
        rememberMe,
      );
    const refreshTokenData =
      this.authenticationService.getCookieWithJwtRefreshToken(
        user.id,
        rememberMe,
      );

    await this.usersService.setCurrentRefreshToken(
      refreshTokenData.token,
      user.id,
    );

    res.setHeader('Set-Cookie', [
      accessTokenData.cookie,
      refreshTokenData.cookie,
    ]);

    return {
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isEmailConfirmed: user.isEmailConfirmed,
      },
      accessToken: accessTokenData.token,
      refreshToken: refreshTokenData.token,
    };
  }

  @Post('log-out')
  @UseGuards(JwtAuthenticationGuard)
  @HttpCode(200)
  async logOut(
    @Req() req: RequestWithUser,
    @Res({ passthrough: true }) res: express_1.Response,
  ) {
    await this.usersService.removeRefreshToken(req.user.id);
    res.setHeader(
      'Set-Cookie',
      this.authenticationService.getCookiesForLogOut(),
    );
    return { message: 'Logout successful' };
  }

  @Get('me')
  @UseGuards(JwtAuthenticationGuard)
  authenticate(@Req() req: RequestWithUser) {
    return {
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        role: req.user.role,
        phoneNumber: req.user.phoneNumber,
        address: req.user.address,
        isEmailConfirmed: req.user.isEmailConfirmed,
        // createdAt: req.user.createdAt,
      },
    };
  }

  @UseGuards(JwtRefreshGuard)
  @Get('refresh')
  refresh(
    @Req() request: RequestWithUser,
    @Res({ passthrough: true }) res: express_1.Response,
  ) {
    const accessTokenData =
      this.authenticationService.getCookieWithJwtAccessToken(request.user.id);

    res.setHeader('Set-Cookie', accessTokenData.cookie);

    return {
      message: 'Token refreshed successfully',
      user: request.user,
      accessToken: accessTokenData.token,
    };
  }

  // Change Password
  @UseGuards(EmailConfirmationGuard)
  @UseGuards(JwtAuthenticationGuard)
  @Post('change-password')
  @HttpCode(200)
  async changePassword(
    @Req() request: RequestWithUser,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authenticationService.changePassword(
      request.user.id,
      changePasswordDto,
    );
  }
  // WEB: PASSWORD RESET WITH LINK (Admin/Staff)
  @Post('forgot-password-link')
  @HttpCode(200)
  @ApiOperation({ summary: 'Send password reset link (Web - Admin/Staff)' })
  async forgotPasswordLink(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authenticationService.sendPasswordResetLink(
      forgotPasswordDto.email,
    );
  }

  @Post('reset-password-link')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Reset password with link token (Web - Admin/Staff)',
  })
  async resetPasswordLink(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authenticationService.resetPasswordWithToken(
      resetPasswordDto.token,
      resetPasswordDto.newPassword,
    );
  }

  // MOBILE: PASSWORD RESET WITH OTP (Users/Students)
  @Post('forgot-password-otp')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Send password reset OTP (Mobile - Users/Students)',
  })
  async forgotPasswordOtp(@Body() requestOtpDto: RequestResetOtpDto) {
    return this.authenticationService.sendPasswordResetOTP(requestOtpDto.email);
  }

  @Post('reset-password-otp')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Reset password with OTP (Mobile - Users/Students)',
  })
  async resetPasswordOtp(@Body() verifyOtpDto: VerifyResetOtpDto) {
    return this.authenticationService.resetPasswordWithOTP(
      verifyOtpDto.email,
      verifyOtpDto.otp,
      verifyOtpDto.newPassword,
    );
  }

  @Post('resend-reset-otp')
  @HttpCode(200)
  @ApiOperation({ summary: 'Resend password reset OTP (Mobile)' })
  async resendResetOtp(@Body() requestOtpDto: RequestResetOtpDto) {
    return this.authenticationService.sendPasswordResetOTP(requestOtpDto.email);
  }

  // Request Password Reset OTP
  @Post('request-reset-otp')
  @HttpCode(200)
  async requestPasswordResetOtp(
    @Body() requestResetOtpDto: RequestResetOtpDto,
  ) {
    return this.authenticationService.requestPasswordResetOtp(
      requestResetOtpDto,
    );
  }

  // Verify Password Reset OTP
  @Post('verify-reset-otp')
  @HttpCode(200)
  async verifyResetOtp(@Body() verifyResetOtpDto: VerifyResetOtpDto) {
    return this.authenticationService.verifyResetOtp(verifyResetOtpDto);
  }

  // Reset Password
  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authenticationService.resetPassword(resetPasswordDto);
  }

  // Forgot Password
  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authenticationService.forgotPassword(forgotPasswordDto);
  }

  // Update User Role (ADMIN only)
  @UseGuards(JwtAuthenticationGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('users/:id/role')
  async updateUserRole(
    @Req() request: RequestWithUser,
    @Param('id', ParseIntPipe) userId: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.authenticationService.updateUserRole(
      request.user.id,
      userId,
      updateRoleDto.role,
    );
  }
}
