import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { SecurityService } from './security.service';

@Injectable()
export class SecurityGuard implements CanActivate {
  constructor(private securityService: SecurityService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    try {
      const apiKey = request.headers['x-api-key'];
      const signature = request.headers['x-signature'];
      const timestamp = request.headers['x-timestamp'];

      if (!apiKey || !signature || !timestamp) {
        throw new UnauthorizedException('Missing security headers');
      }

      const encryptedData = request.body?.data;
      if (!encryptedData) {
        throw new UnauthorizedException('Missing encrypted data');
      }

      // Valider la requête
      this.securityService.validateRequest(
        encryptedData,
        parseInt(timestamp),
        signature,
        apiKey
      );

      // Déchiffrer les données et les ajouter à la requête
      const decryptedData = this.securityService.decrypt(encryptedData);
      request.body = decryptedData;

      return true;

    } catch (error) {
      throw new UnauthorizedException(error.message || 'Security validation failed');
    }
  }
}