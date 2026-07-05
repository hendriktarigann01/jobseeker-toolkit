import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Public } from "../../common/decorators/public.decorator";
import { SalaryService } from "./salary.service";
import { CalculateSalaryDto } from "./dto/calculate-salary.dto";

@ApiTags("salary-calculator")
@Controller("salary-calculator")
export class SalaryController {
  constructor(private readonly salaryService: SalaryService) {}

  /** Guest-accessible per membership spec — no login required. */
  @Public()
  @Post("calculate")
  calculate(@Body() dto: CalculateSalaryDto) {
    const result = this.salaryService.calculate(dto);
    return { success: true, data: result };
  }
}
