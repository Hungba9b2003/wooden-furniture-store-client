import { Controller, Get, Put, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AddAddressDto } from './dto/add-address.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/guards/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from './entities/user.entity';

@ApiTags('users')
@Controller('me')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy thông tin user hiện tại' })
  async getProfile(@Request() req) {
    const user = await this.usersService.findById(req.user._id);
    return {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      addresses: user.addresses,
    };
  }

  @Put()
  @ApiOperation({ summary: 'Cập nhật thông tin user' })
  async updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.usersService.update(req.user._id, updateUserDto);
    return {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      addresses: user.addresses,
    };
  }

  @Get('addresses')
  @ApiOperation({ summary: 'Lấy danh sách địa chỉ của user' })
  async getAddresses(@Request() req) {
    return this.usersService.getAddresses(req.user._id);
  }

  @Post('addresses')
  @ApiOperation({ summary: 'Thêm địa chỉ mới cho user' })
  async addAddress(@Request() req, @Body() addAddressDto: AddAddressDto) {
    const user = await this.usersService.addAddress(req.user._id, addAddressDto.address);
    return {
      id: user._id,
      addresses: user.addresses,
    };
  }
}
