import { Injectable, BadRequestException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class SecurityService {
  private readonly validApiKeys = new Set(['your-api-key-12345']);
  private readonly hmacSecret = 'abcdefghijklmnopqrstuvwxyz123456'; // 32 bytes
  private readonly encryptionKey = '12345678901234567890123456789012'; // 32 bytes

  private readonly maxTimeDiff = 5 * 60 * 1000; // 5 minutes

  encrypt(data: any): string {
    try {
      const jsonString = typeof data === 'string' ? data : JSON.stringify(data);

      // Créer un cipher en mode ECB (sans IV)
      const cipher = crypto.createCipheriv('aes-256-ecb', Buffer.from(this.encryptionKey), null);

      let encrypted = cipher.update(jsonString, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      return encrypted;
    } catch (error) {
      throw new BadRequestException('Encryption failed: ' + error.message);
    }
  }

  decrypt(encryptedData: string): any {
    try {
      if (!encryptedData || encryptedData.trim().length === 0) {
        throw new BadRequestException('Encrypted data is empty');
      }

      // Créer un decipher en mode ECB (sans IV)
      const decipher = crypto.createDecipheriv('aes-256-ecb', Buffer.from(this.encryptionKey), null);

      let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      // Essayer de parser comme JSON, sinon retourner le string
      try {
        return JSON.parse(decrypted);
      } catch {
        return decrypted;
      }
    } catch (error) {
      throw new BadRequestException('Decryption failed: ' + error.message);
    }
  }

  generateSignature(timestamp: number, encryptedData: string, apiKey: string): string {
    try {
      const message = `${timestamp}.${encryptedData}.${apiKey}`;
      const hmac = crypto.createHmac('sha256', this.hmacSecret);
      return hmac.update(message).digest('hex');
    } catch (error) {
      throw new InternalServerErrorException('Signature generation failed');
    }
  }

  validateRequest(encryptedData: string, timestamp: number, signature: string, apiKey: string): boolean {
    // Validation API Key
    if (!this.validApiKeys.has(apiKey)) {
      throw new UnauthorizedException('Invalid API key');
    }

    // Validation timestamp
    const currentTime = Date.now();
    const timeDiff = Math.abs(currentTime - timestamp);

    if (timeDiff > this.maxTimeDiff) {
      throw new UnauthorizedException('Request timestamp expired');
    }

    // Validation signature
    const expectedSignature = this.generateSignature(timestamp, encryptedData, apiKey);

    if (signature !== expectedSignature) {
      throw new UnauthorizedException('Invalid signature');
    }

    return true;
  }

  prepareSecureResponse(data: any): { data: string; timestamp: number } {
    const encryptedData = this.encrypt(data);
    return {
      data: encryptedData,
      timestamp: Date.now()
    };
  }

}