import { Controller, Get, Req } from '@nestjs/common';
import { AppService } from './app.service';

// Define the authenticated request type
interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
  };
}

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

@Controller('profile')
export class ProfileController {
  @Get()
  getProfile(@Req() req: AuthenticatedRequest) {
    return req.user;
  }
}
