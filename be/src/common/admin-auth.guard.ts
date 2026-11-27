import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { envOptional } from '../config/env.js';

@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const header = req.headers.authorization;
    if (!header?.startsWith('Basic ')) {
      throw new UnauthorizedException('Admin credentials required');
    }

    const expectedUser = envOptional('ADMIN_USER');
    const expectedPass = envOptional('ADMIN_PASS');
    if (!expectedUser || !expectedPass) {
      throw new UnauthorizedException('Admin auth not configured');
    }

    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const colon = decoded.indexOf(':');
    const user = colon >= 0 ? decoded.slice(0, colon) : decoded;
    const pass = colon >= 0 ? decoded.slice(colon + 1) : '';

    if (user !== expectedUser || pass !== expectedPass) {
      throw new UnauthorizedException('Invalid admin credentials');
    }
    return true;
  }
}