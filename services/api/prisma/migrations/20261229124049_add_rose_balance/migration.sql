-- AlterTable
ALTER TABLE "users" ADD COLUMN     "freeRosesRemaining" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "nextFreeRoseAt" TIMESTAMP(3);
