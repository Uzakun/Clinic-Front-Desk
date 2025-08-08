import { Body, Controller, Post, Request, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // Only authenticated admins can create new users
  @UseGuards(AuthGuard('jwt'))
  @Post('register')
  async register(@Body() registerDto: RegisterDto, @Request() req) {
    // Check if the current user is an admin
    if (req.user.role !== 'admin') {
      throw new UnauthorizedException('Only administrators can create new users');
    }
    return this.authService.register(registerDto);
  }

  @Post('setup')
  async setup() {
    await this.authService.createDefaultUser();
    return { message: 'Default admin user created successfully' };
  }
}