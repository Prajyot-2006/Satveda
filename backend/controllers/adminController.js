const prisma = require("../config/db");

// GET admin dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    const now = new Date();

    const [
      totalUsers,
      premiumUsers,
      totalWorkouts,
      totalMeals,
      paidPayments,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.user.count({
        where: {
          isPremium: true,
          premiumUntil: {
            gt: now,
          },
        },
      }),

      prisma.workout.count(),
      prisma.meal.count(),

      prisma.payment.aggregate({
        where: {
          status: "paid",
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    res.status(200).json({
      totalUsers,
      premiumUsers,
      totalWorkouts,
      totalMeals,
      totalRevenue: (paidPayments._sum.amount || 0) / 100,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admin statistics",
    });
  }
};

// GET all registered users
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        isPremium: true,
        premiumUntil: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
    });
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
};