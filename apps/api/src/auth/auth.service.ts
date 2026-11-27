import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async validateCredentials(user: string, password: string): Promise<boolean> {
    const expectedUser = this.config.get<string>('ADMIN_USER') || 'admin';
    if (user !== expectedUser) return false;

    const hash = this.config.get<string>('ADMIN_PASSWORD_HASH');
    if (hash) {
      return bcrypt.compare(password, hash);
    }
    // En producción solo se acepta el hash: nunca una clave en texto plano
    if (this.config.get<string>('NODE_ENV') === 'production') return false;
    const plain = this.config.get<string>('ADMIN_PASSWORD');
    return !!plain && password === plain;
  }

  async login(user: string, password: string) {
    const ok = await this.validateCredentials(user, password);
    if (!ok) throw new UnauthorizedException('Credenciales invalidas');
    const token = await this.jwt.signAsync({ sub: 'admin', role: 'admin' });
    return { accessToken: token, tokenType: 'Bearer' };
  }
}
