import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import { CommonResponse, MessageDictionary } from '../../common/index.js'
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthenticationGuard implements CanActivate {

  constructor(private readonly jwtService: JwtService) { }

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request = context.switchToHttp().getRequest();
    const authHeaders = request.headers.authorization;

    if (!authHeaders) {
      const response = CommonResponse(MessageDictionary.AUTH.UNAUTHORIZED);
      throw new HttpException(response, response.statusCode);
    }

    const token = authHeaders.split(' ')[1];
    try {
      const paylaod = await this.jwtService.verifyAsync(token);
      request.user = paylaod;
      return true;
    }
    catch (error) {
      const message = error instanceof Error ? error.message ?? null : null;
      console.error('Token verification failed:', message)
      const response = CommonResponse(MessageDictionary.AUTH.TOKENEXPIRED)
      throw new HttpException(response, response.statusCode);
    }

  }
}
