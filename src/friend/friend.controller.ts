import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { User } from '../user/user.types.js';
import { type FriendItemDto, toFriendItemDto } from './dto/friend-item.dto.js';
import {
  type FriendRequestItemDto,
  toFriendRequestItemDto,
} from './dto/friend-request-item.dto.js';
import {
  type FriendUserIdParamsDto,
  friendUserIdParamsSchema,
} from './dto/friend-user-id-params.dto.js';
import {
  type FriendshipStatusDto,
  toFriendshipStatusDto,
} from './dto/friendship-status.dto.js';
import { FriendService } from './friend.service.js';

// :userId is always the other user; the signed-in user comes from the
// access token. Docs: docs/api/friends/*.md.
@Controller('friends')
export class FriendController {
  constructor(private readonly friendService: FriendService) {}

  @Post('requests/:userId')
  async sendRequest(
    @CurrentUser() me: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendshipStatusDto }> {
    const status = await this.friendService.sendRequest(me.id, params.userId);
    return { data: toFriendshipStatusDto(params.userId, status) };
  }

  @Delete('requests/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancelRequest(
    @CurrentUser() me: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<void> {
    await this.friendService.cancelRequest(me.id, params.userId);
  }

  @Post('requests/:userId/accept')
  @HttpCode(HttpStatus.OK)
  async acceptRequest(
    @CurrentUser() me: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendshipStatusDto }> {
    const status = await this.friendService.acceptRequest(me.id, params.userId);
    return { data: toFriendshipStatusDto(params.userId, status) };
  }

  @Post('requests/:userId/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  async rejectRequest(
    @CurrentUser() me: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<void> {
    await this.friendService.rejectRequest(me.id, params.userId);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unfriend(
    @CurrentUser() me: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<void> {
    await this.friendService.unfriend(me.id, params.userId);
  }

  @Get('status/:userId')
  @Header('Cache-Control', 'no-store')
  async getStatus(
    @CurrentUser() me: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendshipStatusDto }> {
    const status = await this.friendService.getStatus(me.id, params.userId);
    return { data: toFriendshipStatusDto(params.userId, status) };
  }

  @Get('requests/incoming')
  @Header('Cache-Control', 'no-store')
  async listIncomingRequests(
    @CurrentUser() me: User,
  ): Promise<{ data: FriendRequestItemDto[] }> {
    const items = await this.friendService.listIncomingRequests(me.id);
    return { data: items.map(toFriendRequestItemDto) };
  }

  @Get('requests/outgoing')
  @Header('Cache-Control', 'no-store')
  async listOutgoingRequests(
    @CurrentUser() me: User,
  ): Promise<{ data: FriendRequestItemDto[] }> {
    const items = await this.friendService.listOutgoingRequests(me.id);
    return { data: items.map(toFriendRequestItemDto) };
  }

  @Get('of/:userId')
  @Header('Cache-Control', 'no-store')
  async listFriends(
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendItemDto[] }> {
    const items = await this.friendService.listFriends(params.userId);
    return { data: items.map(toFriendItemDto) };
  }
}
