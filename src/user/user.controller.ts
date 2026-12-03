import {
  Controller,
  Get,
  Header,
  Param,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../auth/current-user.decorator.js';
import {
  IMAGE_MAX_SIZE_BYTES,
  parseImageFilePipe,
} from '../common/pipe/parse-image-file.pipe.js';
import { type PublicUserDto, toPublicUserDto } from './dto/public-user.dto.js';
import {
  type UserIdParamsDto,
  userIdParamsSchema,
} from './dto/user-id-params.dto.js';
import { toUserDto, type UserDto } from './dto/user.dto.js';
import { UserService } from './user.service.js';
import type { User } from './user.types.js';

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

  @Put('me/profile-image')
  @Header('Cache-Control', 'no-store')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: IMAGE_MAX_SIZE_BYTES, files: 1 },
    }),
  )
  async updateProfileImage(
    @CurrentUser() user: User,
    @UploadedFile(parseImageFilePipe('image')) file: Express.Multer.File,
  ): Promise<{ data: UserDto }> {
    const updated = await this.userService.updateProfileImage(user.id, {
      buffer: file.buffer,
      mimeType: file.mimetype,
    });
    return { data: toUserDto(updated) };
  }
}
