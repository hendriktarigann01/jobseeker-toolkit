import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { subscription: true, creditAccount: true },
    });
    if (!user) throw new NotFoundException("User not found.");
    const { passwordHash: _passwordHash, ...safe } = user;
    return safe;
  }
}
