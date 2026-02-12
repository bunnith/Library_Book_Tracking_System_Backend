import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { UsersService } from '../../users/users.service';
import TokenPayload from '../tokenPayload.interface';

@Injectable()
export class JwtRefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh-token',
) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UsersService,
  ) {
    const secret =
      configService.get<string>('JWT_REFRESH_TOKEN_SECRET') ||
      'default-refresh-secret';

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // Try Authorization header first (for cross-origin)
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        // Then try cookie named 'Refresh'
        (request: Request) => {
          return request?.cookies?.Refresh;
        },
        // Then try cookie named 'refreshToken'
        (request: Request) => {
          return request?.cookies?.refreshToken;
        },
      ]),
      secretOrKey: secret,
      passReqToCallback: true,
    });
  }

  async validate(request: Request, payload: TokenPayload) {
    // Try to get refresh token from multiple sources
    const refreshToken =
      request.headers.authorization?.replace('Bearer ', '') ||
      request.cookies?.Refresh ||
      request.cookies?.refreshToken;
        
        if (!refreshToken) {
          return null;
        }

    // Validate refresh token against hashed version in database
    return this.userService.getUserIfRefreshTokenMatches(
      refreshToken,
      payload.userId,
    );
  }
}