import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, RequestUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { ResumeService } from "./resume.service";
import { CreateResumeDto, UpdateResumeDto } from "./dto/resume.dto";

@ApiTags("resume")
@ApiBearerAuth()
@Controller("resumes")
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  @Public()
  @Get("templates")
  async listTemplates() {
    // Guest can browse templates; tier-specific filtering applied when authenticated
    // (handled at frontend/gating layer for guest requests).
    const templates = await this.resumeService.listTemplates("FREE" as any);
    return { success: true, data: templates };
  }

  @Post()
  async create(@CurrentUser() user: RequestUser, @Body() dto: CreateResumeDto) {
    // NOTE: tier lookup would normally come from a UsersService; simplified here.
    const resume = await this.resumeService.create(user.id, "FREE" as any, dto);
    return { success: true, data: resume };
  }

  @Get()
  async findAll(@CurrentUser() user: RequestUser) {
    const resumes = await this.resumeService.findAllForUser(user.id);
    return { success: true, data: resumes };
  }

  @Get(":id")
  async findOne(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    const resume = await this.resumeService.findOne(user.id, id);
    return { success: true, data: resume };
  }

  @Patch(":id")
  async update(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() dto: UpdateResumeDto,
  ) {
    const resume = await this.resumeService.update(user.id, id, dto);
    return { success: true, data: resume };
  }

  @Delete(":id")
  async remove(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    const result = await this.resumeService.remove(user.id, id);
    return { success: true, data: result };
  }
}
