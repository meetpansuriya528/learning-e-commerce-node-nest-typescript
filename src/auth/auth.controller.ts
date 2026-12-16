import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { UserDto } from './dto/create-auth.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post("register-user")
  create(@Body() registerUserDto: UserDto) {
    return this.authService.registerUser(registerUserDto);
  }

  @Post("register-admin")
  createAdmin(@Body() registerAdminDto: UserDto) {
    return this.authService.registerAdmin(registerAdminDto);
  }

  @Post("login")
  login(@Body() loginDto: UserDto) {
    return this.authService.login(loginDto);
  }
}
