import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import { CommonResponse, MessageDictionary, ROLES_KEY } from '../../common/index.js'
import { Reflector } from '@nestjs/core';

@Injectable()
export class AuthorizationMiddlewareGuard implements CanActivate {

  constructor(private reflector: Reflector) { }

  canActivate(
    context: ExecutionContext,
  ): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userRole = request.user?.role;

    if (!userRole || !requiredRoles.includes(userRole)) {
      const response = CommonResponse(MessageDictionary.AUTH.FORBIDDENACCESS);
      throw new HttpException(response, response.statusCode);
    }
    return true;
  }
}
