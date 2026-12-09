
const Razorpay = require("razorpay");
const crypto = require("crypto");
const prisma = require("../config/db");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PREMIUM_PRICE = 19900; // ₹199

// Create Razorpay order
const createOrder = async (req, res) => {
    try {
        const userId = req.user.userId;

        const order = await razorpay.orders.create({
            amount: PREMIUM_PRICE,
            currency: "INR",
            receipt: `satveda_${userId}_${Date.now()}`,
        });

        await prisma.payment.create({
            data: {
                userId,
                razorpayOrderId: order.id,
                amount: order.amount,
                currency: order.currency,
                status: "created",
            },
        });

        return res.status(201).json({
            message: "Payment order created successfully",
            order,
            keyId: process.env.RAZORPAY_KEY_ID,
        });

    } catch (error) {
        console.error("Create order error:", error);
        return res.status(500).json({
            message: "Unable to create payment order",
        });
    }
};

// Verify Razorpay payment
const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                message: "Payment details are required",
            });
        }

        // Find order belonging to logged-in user
        const payment = await prisma.payment.findFirst({
            where: {
                razorpayOrderId: razorpay_order_id,
                userId: req.user.userId,
            },
        });

        if (!payment) {
            return res.status(404).json({
                message: "Payment order not found",
            });
        }

        if (payment.status === "paid") {
            return res.status(200).json({
                message: "Payment already verified",
            });
        }

        // Generate expected signature
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const expectedBuffer = Buffer.from(expectedSignature);
        const receivedBuffer = Buffer.from(razorpay_signature);

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                message: "Invalid payment signature",
            });
        }

        // Confirm payment directly with Razorpay
        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        if (
            razorpayPayment.order_id !== razorpay_order_id ||
            razorpayPayment.status !== "captured" ||
            razorpayPayment.amount !== payment.amount ||
            razorpayPayment.currency !== payment.currency
        ) {
            return res.status(400).json({
                message: "Payment is not successfully captured",
            });
        }

        const now = new Date();

        // Update payment and activate Premium
        await prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { id: req.user.userId },
                select: { premiumUntil: true },
            });

            const startDate =
                user.premiumUntil && user.premiumUntil > now
                    ? user.premiumUntil
                    : now;

            const premiumUntil = new Date(startDate);
            premiumUntil.setDate(premiumUntil.getDate() + 30);

            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    razorpayPaymentId: razorpay_payment_id,
                    status: "paid",
                    paidAt: now,
                },
            });

            await tx.user.update({
                where: { id: req.user.userId },
                data: {
                    isPremium: true,
                    premiumUntil,
                },
            });
        });

        return res.status(200).json({
            message: "Payment verified. Premium activated!",
        });

    } catch (error) {
        console.error("Verify payment error:", error);
        return res.status(500).json({
            message: "Unable to verify payment",
        });
    }
};

module.exports = {
    createOrder,
    verifyPayment,
};
