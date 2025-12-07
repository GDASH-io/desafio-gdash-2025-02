import { Controller, Get, Post, Body, Param, Put, Delete, HttpCode, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody, ApiQuery } from '@nestjs/swagger';
import { ForbiddenException } from '@nestjs/common';
import { UsersService, PaginatedUsers } from './users.service';
import { CreateUserDto } from './dto/createUser.dto';
import { UpdateUserDto } from './dto/updateUser.dto';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/currentUser.decorator';
import type { CurrentUserData } from '../auth/decorators/currentUser.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Public()
    @Post()
    @ApiOperation({ summary: 'Create a new user' })
    @HttpCode(201)
    async create(@Body() data: CreateUserDto) {
        return this.usersService.create(data);
    }

    @Get()
    @ApiOperation({ summary: 'Get all users (With Filters)' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number for pagination' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items per page' })
    @ApiQuery({ name: 'filter', required: false, type: String, description: 'Search term for filtering users' })
    async findAll(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('filter') filter?: string,
    ): Promise<PaginatedUsers> {
        return this.usersService.findAll(page, limit, filter);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a user by ID' })
    async findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update a user by ID' })
    @ApiBody({ type: CreateUserDto })
    async update(
        @Param('id') id: string,
        @Body() data: UpdateUserDto,
        @CurrentUser() currentUser: CurrentUserData,
    ) {
        if(currentUser.userId !== id) {
            throw new ForbiddenException('You can only update your own account.');
        }
        return this.usersService.update(id, data);
    }

    @Delete(':id')
    @HttpCode(204)
    @ApiOperation({ summary: 'Delete a user by ID' })
    async delete(
        @Param('id') id: string,
        @CurrentUser() currentUser: CurrentUserData
    ) {
        if(currentUser.userId !== id) {
            throw new ForbiddenException('You can only delete your own account.');
        }
        await this.usersService.delete(id);
    }
}
