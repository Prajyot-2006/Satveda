
const prisma = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const crypto = require("crypto");
const brevo = require("../config/brevo");

// Signup
const signup = async (req, res) => {
    try {
        const validation = z.object({
            name: z.string().min(1),
            email: z.string().email(),
            password: z.string().min(8),
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const { name, email, password } = validation.data;

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });

    } catch (error) {
        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Signup failed",
        });
    }
};

// Login
const login = async (req, res) => {
    try {
        const validation = z.object({
            email: z.string().email(),
            password: z.string().min(8),
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const { email, password } = validation.data;

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed",
        });
    }
};

// Logout
const logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });

    return res.status(200).json({
        message: "Logout successful",
    });
};


// Change Password
const changePassword = async (req, res) => {
    try {
        const validation = z.object({
            currentPassword: z.string().min(1),
            newPassword: z.string().min(8),
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const { currentPassword, newPassword } = validation.data;

        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Current password is incorrect",
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different",
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword },
        });

        return res.status(200).json({
            message: "Password changed successfully",
        });

    } catch (error) {
        console.error("Change password error:", error);

        return res.status(500).json({
            message: "Password change failed",
        });
    }
};


// Forgot Password
const forgotPassword = async (req, res) => {
    try {
        const validation = z.object({
            email: z.string().email(),
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Please provide a valid email",
            });
        }

        const { email } = validation.data;

        const user = await prisma.user.findUnique({
            where: { email },
        });

        // Generic response prevents revealing registered emails
        if (!user) {
            return res.status(200).json({
                message: "If the email is registered, a reset link will be sent.",
            });
        }

        // Remove previous reset tokens
        await prisma.passwordResetToken.deleteMany({
            where: { userId: user.id },
        });

        // Generate secure token
        const resetToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Save hashed token with 15-minute expiry
        await prisma.passwordResetToken.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt: new Date(Date.now() + 15 * 60 * 1000),
            },
        });

        const resetLink =
            `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        try {
            await brevo.transactionalEmails.sendTransacEmail({
                sender: {
                    name: process.env.BREVO_SENDER_NAME,
                    email: process.env.BREVO_SENDER_EMAIL,
                },
                to: [{ email: user.email }],
                subject: "Satveda Password Reset",
                htmlContent: `
                    <h2>Password Reset</h2>
                    <p>Hello ${user.name},</p>
                    <p>Click the link below to reset your Satveda password.</p>
                    <a href="${resetLink}">Reset Password</a>
                    <p>This link expires in 15 minutes.</p>
                    <p>If you did not request this, ignore this email.</p>
                `,
            });
        } catch (emailError) {
            await prisma.passwordResetToken.deleteMany({
                where: { userId: user.id },
            });
            throw emailError;
        }

        return res.status(200).json({
            message: "If the email is registered, a reset link will be sent.",
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            message: "Failed to process password reset request",
        });
    }
};


// Reset Password
const resetPassword = async (req, res) => {
    try {
        const validation = z.object({
            token: z.string().min(1),
            newPassword: z.string().min(8),
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid input",
                errors: validation.error.issues,
            });
        }

        const { token, newPassword } = validation.data;

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const resetRecord = await prisma.passwordResetToken.findUnique({
            where: { tokenHash },
        });

        if (
            !resetRecord ||
            resetRecord.usedAt ||
            resetRecord.expiresAt <= new Date()
        ) {
            return res.status(400).json({
                message: "Invalid or expired reset link",
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Atomically consume the token and update the password
        await prisma.$transaction(async (tx) => {
            const result = await tx.passwordResetToken.updateMany({
                where: {
                    id: resetRecord.id,
                    usedAt: null,
                    expiresAt: { gt: new Date() },
                },
                data: {
                    usedAt: new Date(),
                },
            });

            if (result.count !== 1) {
                throw new Error("RESET_TOKEN_INVALID");
            }

            await tx.user.update({
                where: { id: resetRecord.userId },
                data: { password: hashedPassword },
            });
        });

        return res.status(200).json({
            message: "Password reset successfully",
        });

    } catch (error) {
        if (error.message === "RESET_TOKEN_INVALID") {
            return res.status(400).json({
                message: "Invalid or expired reset link",
            });
        }

        console.error("Reset password error:", error);

        return res.status(500).json({
            message: "Password reset failed",
        });
    }
};


module.exports = {
    signup,
    login,
    logout,
    changePassword,
    forgotPassword,
    resetPassword
};
