import { Controller, Post, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { SecurityGuard } from './security.guard';
import { SecurityService } from './security.service';
import { UserService } from './user.service';

@Controller('secure')
@UseGuards(SecurityGuard) // Applique la sécurité à toutes les routes
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly securityService: SecurityService
  ) {}

  @Post('users')
  async createUser(@Body() userData: any) {
    // userData est déjà déchiffré par le guard
    const user = await this.userService.create(userData);

    // Retourne les données chiffrées
    return this.securityService.prepareSecureResponse({
      success: true,
      user: user
    });
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    const user = await this.userService.findById(id);

    return this.securityService.prepareSecureResponse({
      success: true,
      user: user
    });
  }

  @Put(':id')
  async updateUser(@Param('id') id: string, @Body() userData: any) {
    const updatedUser = await this.userService.update(id, userData);

    return this.securityService.prepareSecureResponse({
      success: true,
      user: updatedUser
    });
  }
}