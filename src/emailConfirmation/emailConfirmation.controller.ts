import {
  Controller,
  ClassSerializerInterceptor,
  UseInterceptors,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import EmailConfirmationService from './emailConfirmation.service';
import { ConfirmEmailDto } from './confirmEmail.dto';
import JwtAuthenticationGuard from '../authentication/jwt-auth/jwt-authentication.guard';
import type RequestWithUser from '../authentication/requestWithUser.interface';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('Email Confirmation')
@Controller('email-confirmation')
@UseInterceptors(ClassSerializerInterceptor)
export class EmailConfirmationController {
  constructor(
    private readonly emailConfirmationService: EmailConfirmationService,
  ) {}

  @ApiOperation({ summary: 'Confirm email address' })
  @ApiResponse({ status: 200, description: 'Email confirmed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  @Post('confirm')
  async confirm(@Body() confirmationData: ConfirmEmailDto) {
    const email = this.emailConfirmationService.decodeConfirmationToken(
      confirmationData.token,
    );
    await this.emailConfirmationService.confirmEmail(confirmationData.token);
    return {
      message: 'Email confirmed successfully',
      email,
    };
  }

  @ApiOperation({ summary: 'Resend confirmation email' })
  @ApiResponse({ status: 200, description: 'Confirmation email sent' })
  @ApiBearerAuth()
  @Post('resend-confirmation-link')
  @UseGuards(JwtAuthenticationGuard)
  async resendConfirmationLink(@Req() request: RequestWithUser) {
    await this.emailConfirmationService.resendConfirmationLink(request.user.id);
    return {
      message: 'Confirmation email has been sent',
    };
  }
}
