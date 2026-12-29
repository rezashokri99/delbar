-- CreateEnum
CREATE TYPE "SwipeAction" AS ENUM ('pass', 'like', 'superlike');

-- CreateEnum
CREATE TYPE "DuoStatus" AS ENUM ('pending', 'active');

-- CreateEnum
CREATE TYPE "ReportReason" AS ENUM ('fake_profile', 'inappropriate_photos', 'harassment', 'underage', 'spam', 'other');

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "anthemTrack" JSONB;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "lastActiveAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "swipes" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "action" "SwipeAction" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "swipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matches" (
    "id" TEXT NOT NULL,
    "userAId" TEXT NOT NULL,
    "userBId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unmatchedAt" TIMESTAMP(3),

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duos" (
    "id" TEXT NOT NULL,
    "inviteCode" TEXT NOT NULL,
    "memberAId" TEXT NOT NULL,
    "memberBId" TEXT,
    "status" "DuoStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "duos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duo_swipes" (
    "id" TEXT NOT NULL,
    "actingDuoId" TEXT NOT NULL,
    "targetDuoId" TEXT NOT NULL,
    "action" "SwipeAction" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "duo_swipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blocks" (
    "id" TEXT NOT NULL,
    "blockerId" TEXT NOT NULL,
    "blockedId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reports" (
    "id" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "reason" "ReportReason" NOT NULL,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "discovery_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "distanceKm" INTEGER NOT NULL DEFAULT 15,
    "ageMin" INTEGER NOT NULL DEFAULT 18,
    "ageMax" INTEGER NOT NULL DEFAULT 40,
    "expandIfFew" BOOLEAN NOT NULL DEFAULT true,
    "interestFilters" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "verifiedOnly" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "discovery_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "swipes_targetId_idx" ON "swipes"("targetId");

-- CreateIndex
CREATE UNIQUE INDEX "swipes_actorId_targetId_key" ON "swipes"("actorId", "targetId");

-- CreateIndex
CREATE UNIQUE INDEX "matches_userAId_userBId_key" ON "matches"("userAId", "userBId");

-- CreateIndex
CREATE UNIQUE INDEX "duos_inviteCode_key" ON "duos"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX "duos_memberAId_key" ON "duos"("memberAId");

-- CreateIndex
CREATE UNIQUE INDEX "duos_memberBId_key" ON "duos"("memberBId");

-- CreateIndex
CREATE UNIQUE INDEX "duo_swipes_actingDuoId_targetDuoId_key" ON "duo_swipes"("actingDuoId", "targetDuoId");

-- CreateIndex
CREATE UNIQUE INDEX "blocks_blockerId_blockedId_key" ON "blocks"("blockerId", "blockedId");

-- CreateIndex
CREATE UNIQUE INDEX "discovery_preferences_userId_key" ON "discovery_preferences"("userId");

-- AddForeignKey
ALTER TABLE "swipes" ADD CONSTRAINT "swipes_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "swipes" ADD CONSTRAINT "swipes_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duos" ADD CONSTRAINT "duos_memberAId_fkey" FOREIGN KEY ("memberAId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_blockerId_fkey" FOREIGN KEY ("blockerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_blockedId_fkey" FOREIGN KEY ("blockedId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discovery_preferences" ADD CONSTRAINT "discovery_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
