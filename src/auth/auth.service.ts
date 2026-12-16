import { Injectable } from '@nestjs/common';
import { UserDto } from './dto/create-auth.dto.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prismaClient, config } from '../config/index.js';
import { MessageDictionary, SuccessResponse, ErrorResponse, CommonResponse } from '../common/index.js'
import { Prisma } from '@prisma/client';

@Injectable()
export class AuthService {

  private registerWithRole = async (dto: UserDto, role: "user" | "admin") => {
    try {
      const hashedPassword: string = await bcrypt.hash(dto.password, 10);

      const user: {} = await prismaClient.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          role
        },
        select: {
          id: true,
          email: true,
          role: true
        }
      });

      return SuccessResponse(MessageDictionary.AUTH.REGISTERSUCCESS, user)
    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      const message = error instanceof Error ? error.message ?? null : null;
      const messageEntry =
        error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"
          ? MessageDictionary.AUTH.USERALREDYEXIST
          : MessageDictionary.COMMONMESSAGE.DYNAMICBADMESSAGE;

      return ErrorResponse(messageEntry, stackTrace, [message]);
    }
  }

  registerUser = async (dto: UserDto) => {
    return this.registerWithRole(dto, "user");
  }

  registerAdmin = async (dto: UserDto) => {
    return this.registerWithRole(dto, "admin");
  }

  verifyUserExistance = async (id: number) => {
    const user = await prismaClient.user.findUnique({ where: { id } });
    return !user
      ? CommonResponse(MessageDictionary.AUTH.USERNOTEXIST)
      : SuccessResponse(MessageDictionary.AUTH.SUCCESSUSERGET, user)
  }

  login = async (dto: UserDto) => {
    try {
      const user = await prismaClient.user.findUnique({ where: { email: dto.email } });
      if (!user) {
        return CommonResponse(MessageDictionary.AUTH.USERNOTEXIST);
      }

      const isMatch: boolean = await bcrypt.compare(dto.password, user.password);
      if (!isMatch) {
        return CommonResponse(MessageDictionary.AUTH.INVALIDPASSWORD);
      }

      const token: string = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      return SuccessResponse(MessageDictionary.AUTH.LOGINSUCCESS, token);

    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }
}
