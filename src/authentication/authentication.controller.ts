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
} from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import RegisterDto from './dto/register.dto';
import type RequestWithUser from './requestWithUser.interface';
import { LocalAuthenticationGuard } from './local-auth/localAuthentication.guard';
import JwtAuthenticationGuard from './jwt-auth/jwt-authentication.guard';
import { UsersService } from '../users/users.service';
import JwtRefreshGuard from './refresh-auth/jwt-refresh.guard';
import { EmailConfirmationService } from '../emailConfirmation/emailConfirmation.service';
import { ApiBearerAuth, ApiBody, ApiTags, ApiOperation } from '@nestjs/swagger';
import LogInDto from './dto/logIn.dto';
import ChangePasswordDto from './dto/change-password.dto';
import ResetPasswordDto from './dto/reset-password.dto';
import ForgotPasswordDto from './dto/forgot-password.dto';
import RequestResetOtpDto from './dto/requestResetOtp.dto';
import VerifyResetOtpDto from './dto/verifyResetOtp.dto';

@ApiTags('authentication')
@Controller('authentication')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthenticationController {
  constructor(
    private readonly authenticationService: AuthenticationService,
    private readonly usersService: UsersService,
    private readonly emailConfirmationService: EmailConfirmationService,
  ) {}

  @Post('register')
  async register(@Body() registrationData: RegisterDto) {
    const user = await this.authenticationService.register(registrationData);
    await this.emailConfirmationService.sendVerificationLink(
      registrationData.email,
    );
    return user;
  }

  @HttpCode(200)
  @UseGuards(LocalAuthenticationGuard)
  @Post('log-in')
  @ApiBody({ type: LogInDto })
  async logIn(@Req() request: RequestWithUser, @Body() loginDto: LogInDto) {
    const { user } = request;
    const rememberMe = loginDto.rememberMe || false;

    // Generate tokens with rememberMe flag
    const accessTokenCookie =
      this.authenticationService.getCookieWithJwtAccessToken(
        user.id,
        false,
        rememberMe,
      );
    const { cookie: refreshTokenCookie, token: refreshToken } =
      this.authenticationService.getCookieWithJwtRefreshToken(
        user.id,
        rememberMe,
      );

    await this.usersService.setCurrentRefreshToken(refreshToken, user.id);

    if (request.res) {
      request.res.setHeader('Set-Cookie', [
        accessTokenCookie,
        refreshTokenCookie,
      ]);
    }

    return {
      ...user,
      message: rememberMe
        ? 'Logged in successfully. You will stay logged in for 30 days.'
        : 'Logged in successfully. Session will expire after inactivity.',
    };
  }

  @UseGuards(JwtAuthenticationGuard)
  @Post('log-out')
  @HttpCode(200)
  async logOut(@Req() request: RequestWithUser) {
    await this.usersService.removeRefreshToken(request.user.id);
    if (request.res) {
      request.res.setHeader(
        'Set-Cookie',
        this.authenticationService.getCookiesForLogOut(),
      );
    }
  }

  @UseGuards(JwtAuthenticationGuard)
  @Get()
  authenticate(@Req() request: RequestWithUser) {
    return request.user;
  }

  @UseGuards(JwtRefreshGuard)
  @Get('refresh')
  refresh(@Req() request: RequestWithUser) {
    const accessTokenCookie =
      this.authenticationService.getCookieWithJwtAccessToken(request.user.id);

    if (request.res) {
      request.res.setHeader('Set-Cookie', accessTokenCookie);
    }
    return request.user;
  }

  // Change Password
  @Patch('change-password')
  @UseGuards(JwtAuthenticationGuard)
  @HttpCode(200)
  @ApiBearerAuth()
  async changePassword(
    @Req() request: RequestWithUser,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authenticationService.changePassword(
      request.user.id,
      changePasswordDto.currentPassword,
      changePasswordDto.newPassword,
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

  // Reset Password
  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authenticationService.resetPassword(
      resetPasswordDto.token,
      resetPasswordDto.newPassword,
    );
  }

  // Forgot Password
  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authenticationService.forgotPassword(forgotPasswordDto.email);
  }
}
