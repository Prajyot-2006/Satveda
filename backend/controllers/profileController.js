
const prisma = require("../config/db");

// GET logged-in user's profile with BMI
const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        heightCm: true,
        createdAt: true,
        isPremium: true,
        premiumUntil: true,
        subscriptionPlan: true,
        weightEntries: {
          orderBy: { entryDate: "desc" },
          take: 1,
          select: { weight: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const latestWeight = user.weightEntries[0]?.weight ?? null;

    const bmi =
      user.heightCm && latestWeight
        ? Number(
            (latestWeight / Math.pow(user.heightCm / 100, 2)).toFixed(2)
          )
        : null;

    const { weightEntries, ...profile } = user;

    res.status(200).json({
      ...profile,
      latestWeight,
      bmi,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

// UPDATE logged-in user's profile
const updateProfile = async (req, res) => {
  try {
    const { name, heightCm } = req.body;

    const data = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Name is required",
        });
      }

      data.name = name.trim();
    }

    if (heightCm !== undefined) {
      if (
        typeof heightCm !== "number" ||
        !Number.isFinite(heightCm) ||
        heightCm < 50 ||
        heightCm > 300
      ) {
        return res.status(400).json({
          message: "Height must be between 50 and 300 cm",
        });
      }

      data.heightCm = heightCm;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "Provide a name or height to update",
      });
    }

    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        heightCm: true,
        createdAt: true,
        isPremium: true,
        premiumUntil: true,
        subscriptionPlan: true
      },
    });

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile" });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
