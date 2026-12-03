import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '../common/auth';
import { CurrentUser } from '../common/decorators';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@ApiTags('review')
@Controller('review')
export class ReviewController {
  constructor(private service: ReviewService) {}
  @Get('my')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('applicant')
  my(@CurrentUser() user: AuthUser) { return this.service.my(user); }
  @Get() list() { return this.service.list(); }
  @Get('company/:companyId') findByCompany(@Param('companyId') companyId: string) { return this.service.findByCompany(Number(companyId)); }
  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('applicant')
  create(@Body() body: CreateReviewDto, @CurrentUser() user: AuthUser) { return this.service.create(body, user); }
  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('applicant', 'admin')
  update(@Param('id') id: string, @Body() body: UpdateReviewDto, @CurrentUser() user: AuthUser) {
    return this.service.update(Number(id), body, user);
  }
  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('applicant', 'admin')
  delete(@Param('id') id: string, @CurrentUser() user: AuthUser) { return this.service.delete(Number(id), user); }
}
