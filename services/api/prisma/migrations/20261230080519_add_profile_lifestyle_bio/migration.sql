-- CreateEnum
CREATE TYPE "SmokingHabit" AS ENUM ('no', 'sometimes', 'yes', 'prefer_not_to_say');

-- CreateEnum
CREATE TYPE "WantsKids" AS ENUM ('yes', 'no', 'not_sure', 'prefer_not_to_say');

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "smoking" "SmokingHabit",
ADD COLUMN     "wantsKids" "WantsKids";
