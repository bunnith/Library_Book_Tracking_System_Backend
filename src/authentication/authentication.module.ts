import { Module } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { AuthenticationController } from './authentication.controller';
import { UsersModule } from '../users/users.module';
import { PassportModule } from '@nestjs/passport';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshTokenStrategy } from './strategies/jwt-refresh-token.strategy';
import { EmailConfirmationModule } from '../emailConfirmation/emailConfirmation.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import User from 'src/users/users.entity';
import PasswordResetOtp from './entities/passwordReset.entity';
import { EmailModule } from '../email/email.module';
import { UserPermission } from './entities/user-permission.entity';
import { PermissionsService } from './permissions.service';
import { PermissionsController } from './permissions.controller';
import { PermissionsGuard } from './guards/permissions.guard';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    ConfigModule,
    TypeOrmModule.forFeature([User, PasswordResetOtp, UserPermission]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: `${configService.get('JWT_EXPIRATION_TIME')}s`,
        },
      }),
    }),
    EmailConfirmationModule,
    EmailModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        service: configService.get<string>('EMAIL_SERVICE') || 'gmail',
        user: configService.get<string>('EMAIL_USER') || '',
        password: configService.get<string>('EMAIL_PASSWORD') || '',
      }),
    }),
  ],
  providers: [
    AuthenticationService,
    LocalStrategy,
    JwtStrategy,
    JwtRefreshTokenStrategy,
    PermissionsService,
    PermissionsGuard,
    // TwoFactorAuthenticationService,
    // JwtTwoFactorStrategy,
  ],
  controllers: [AuthenticationController, PermissionsController],
  exports: [AuthenticationService, PermissionsService, PermissionsGuard],
})
export class AuthenticationModule {}
