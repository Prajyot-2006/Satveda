-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "durationDays" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "plan" TEXT NOT NULL DEFAULT 'monthly';
