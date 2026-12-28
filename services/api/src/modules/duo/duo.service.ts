import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomInt } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I — easy to read aloud
const CODE_LENGTH = 6;

@Injectable()
export class DuoService {
  constructor(private readonly prisma: PrismaService) {}

  private generateCode(): string {
    let code = '';
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
    }
    return code;
  }

  private async toSummary(userId: string, duo: { id: string; inviteCode: string; status: string; memberAId: string; memberBId: string | null }) {
    const partnerId = duo.memberAId === userId ? duo.memberBId : duo.memberAId;
    let partner: { firstName: string | null; photoUrl: string | null } | null = null;
    if (partnerId) {
      const partnerProfile = await this.prisma.profile.findUnique({
        where: { userId: partnerId },
        include: { photos: { where: { isPrimary: true }, take: 1 } },
      });
      partner = {
        firstName: partnerProfile?.firstName ?? null,
        photoUrl: partnerProfile?.photos[0]?.url ?? null,
      };
    }
    return {
      id: duo.id,
      status: duo.status,
      inviteCode: duo.memberAId === userId ? duo.inviteCode : undefined,
      partner,
    };
  }

  async getMyDuo(userId: string) {
    const duo = await this.prisma.duo.findFirst({
      where: { OR: [{ memberAId: userId }, { memberBId: userId }] },
    });
    if (!duo) return null;
    return this.toSummary(userId, duo);
  }

  async createInvite(userId: string) {
    const existing = await this.prisma.duo.findFirst({
      where: { OR: [{ memberAId: userId }, { memberBId: userId }] },
    });
    if (existing) {
      throw new ConflictException('You are already in a duo — leave it first to create a new invite');
    }
    let inviteCode = this.generateCode();
    // Collision is astronomically unlikely at 6 chars from a 32-char
    // alphabet, but retry once just in case rather than crash signup.
    if (await this.prisma.duo.findUnique({ where: { inviteCode } })) {
      inviteCode = this.generateCode();
    }
    const duo = await this.prisma.duo.create({
      data: { inviteCode, memberAId: userId, status: 'pending' },
    });
    return this.toSummary(userId, duo);
  }

  async join(userId: string, inviteCode: string) {
    const duo = await this.prisma.duo.findUnique({ where: { inviteCode: inviteCode.toUpperCase() } });
    if (!duo) throw new NotFoundException('Invite code not found');
    if (duo.memberAId === userId) {
      throw new BadRequestException('You cannot join your own invite');
    }
    if (duo.memberBId) {
      throw new ConflictException('This duo is already full');
    }
    const existing = await this.prisma.duo.findFirst({
      where: { OR: [{ memberAId: userId }, { memberBId: userId }] },
    });
    if (existing) {
      throw new ConflictException('You are already in a duo — leave it first to join another');
    }
    const updated = await this.prisma.duo.update({
      where: { id: duo.id },
      data: { memberBId: userId, status: 'active' },
    });
    return this.toSummary(userId, updated);
  }

  async leave(userId: string) {
    const duo = await this.prisma.duo.findFirst({
      where: { OR: [{ memberAId: userId }, { memberBId: userId }] },
    });
    if (!duo) throw new NotFoundException('You are not in a duo');
    await this.prisma.duo.delete({ where: { id: duo.id } });
    return { left: true };
  }
}
