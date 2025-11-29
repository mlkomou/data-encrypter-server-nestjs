import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserService } from './app/user.service';
import { UserController } from './app/user.controller';
import { SecurityService } from './app/security.service';

@Module({
  imports: [],
  controllers: [AppController, UserController],
  providers: [AppService, UserService, SecurityService],
})
export class AppModule {}
