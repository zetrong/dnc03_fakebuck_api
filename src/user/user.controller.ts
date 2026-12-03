import { Controller, Get, Param } from '@nestjs/common';
import { type PublicUserDto, toPublicUserDto } from './dto/public-user.dto.js';
import {
  type UserIdParamsDto,
  userIdParamsSchema,
} from './dto/user-id-params.dto.js';
import { UserService } from './user.service.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  async findOne(
    @Param({ schema: userIdParamsSchema }) params: UserIdParamsDto,
  ): Promise<{ data: PublicUserDto }> {
    const user = await this.userService.getById(params.id);
    return { data: toPublicUserDto(user) };
  }
}
