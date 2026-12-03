import {
  Controller,
  Get,
  Param,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  IMAGE_MAX_SIZE_BYTES,
  parseImageFilePipe,
} from '../common/pipe/parse-image-file.pipe.js';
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

  // TEMPORARY (step 3): echoes the parsed file until the upload is wired in.
  @Put('me/profile-image')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: IMAGE_MAX_SIZE_BYTES, files: 1 },
    }),
  )
  updateProfileImage(
    @UploadedFile(parseImageFilePipe('image')) file: Express.Multer.File,
  ): { data: { mimeType: string; size: number } } {
    return { data: { mimeType: file.mimetype, size: file.size } };
  }
}
