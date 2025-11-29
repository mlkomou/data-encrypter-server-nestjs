import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
  async create(userData: any) {
    return userData;
  }

  async findById(id: string) {
    
  }

  async update(id: string, userData: any) {
    
  }
}
