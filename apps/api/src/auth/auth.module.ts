import { Global, Module } from '@nestjs/common';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtAuthGuard } from './jwt-auth.guard';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        const isProd = config.get<string>('NODE_ENV') === 'production';
        //En produccion la API no arranca sin un secret real
        if(isProd && (!secret || secret.length < 32)) {
          throw new Error('JWT_SECRET es obligatorio en producción (mínimo 32 caracteres)');
        }
        return {
          secret: secret || 'dev-secret-change-me',
          signOptions: {
            expiresIn: (config.get<string>('JWT_EXPIRES_IN') || 
              '8hs') as JwtSignOptions['expiresIn'],
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [AuthService, JwtAuthGuard, JwtModule],
})
export class AuthModule {}
