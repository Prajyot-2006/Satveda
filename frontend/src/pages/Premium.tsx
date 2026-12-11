
import { useState } from "react";
import axios from "axios";

const API_URL = "https://satveda.onrender.com/api";

interface Plan {
  id: "monthly" | "quarterly" | "annual";
  name: string;
  price: number;
  duration: string;
  description?: string;
  savings?: string;
  bestValue?: boolean;
}

interface PaymentOrder {
  id: string;
  amount: number;
  currency: string;
}

interface CreateOrderResponse {
  order: PaymentOrder;
  keyId: string;
}

interface VerifyPaymentResponse {
  message?: string;
}

interface ErrorResponse {
  message?: string;
}

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpaySuccessResponse) => Promise<void>;
  modal: {
    ondismiss: () => void;
  };
  theme: {
    color: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: () => void) => void;
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay: RazorpayConstructor;
  }
}

const plans: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: 89,
    duration: "1 month",
    description: "Perfect for trying out AI Coach",
  },
  {
    id: "quarterly",
    name: "Quarterly",
    price: 249,
    duration: "3 months",
    savings: "Save 7%",
  },
  {
    id: "annual",
    name: "Annual",
    price: 799,
    duration: "1 year",
    savings: "Save 25%",
    bestValue: true,
  },
];

const features = [
  "AI-powered daily nutrition recap",
  "Unlimited coaching chat",
  "7-day nutrition trends & insights",
  "Personalized recommendations",
];

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Premium() {
  const [loadingPlan, setLoadingPlan] = useState<Plan["id"] | null>(null);
  const [message, setMessage] = useState("");

  const handlePayment = async (plan: Plan): Promise<void> => {
    try {
      setLoadingPlan(plan.id);
      setMessage("");

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        setMessage("Unable to load Razorpay. Please try again.");
        return;
      }

      const orderResponse = await axios.post<CreateOrderResponse>(
        `${API_URL}/payments/create-order`,
        { plan: plan.id },
        { withCredentials: true }
      );

      const { order, keyId } = orderResponse.data;

      const options: RazorpayOptions = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Satveda",
        description: `Premium Subscription - ${plan.name}`,
        order_id: order.id,

        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verifyResponse = await axios.post<VerifyPaymentResponse>(
              `${API_URL}/payments/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );

            setMessage(
              verifyResponse.data.message ||
                "Payment successful! Premium activated."
            );
          } catch (error: unknown) {
            setMessage(
              axios.isAxiosError<ErrorResponse>(error)
                ? error.response?.data?.message ||
                    "Payment verification failed."
                : "Payment verification failed."
            );
          }
        },

        modal: {
          ondismiss: () => {
            setMessage("Payment window closed.");
          },
        },

        theme: {
          color: "#f97316",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", () => {
        setMessage("Payment failed. Please try again.");
      });

      razorpay.open();
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message ||
              "Unable to start payment. Please try again."
          : "Unable to start payment. Please try again."
      );
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] px-6 py-16 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 text-center">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            Unlock <span className="text-orange-500">AI Coach</span>
          </h1>

          <p className="text-lg text-gray-400">
            Get personalized nutrition insights and coaching powered by AI
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border p-8 transition duration-300 hover:-translate-y-2 ${
                plan.bestValue
                  ? "border-orange-500 bg-[#171717] shadow-[0_0_30px_rgba(249,115,22,0.12)]"
                  : "border-white/10 bg-[#111111] hover:border-orange-500/50"
              }`}
            >
              {plan.bestValue && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-orange-600 px-5 py-2 text-sm font-semibold text-white">
                  ♛ Best Value
                </span>
              )}

              <h2 className="mb-4 text-2xl font-bold">
                {plan.name}
              </h2>

              <div className="mb-4 flex items-baseline gap-2">
                <span className="text-4xl font-bold md:text-5xl">
                  ₹{plan.price}
                </span>

                <span className="text-gray-400">
                  for {plan.duration}
                </span>
              </div>

              {plan.savings ? (
                <p className="mb-3 font-medium text-orange-500">
                  {plan.savings}
                </p>
              ) : (
                <p className="mb-3 text-gray-400">
                  {plan.description}
                </p>
              )}

              {plan.savings && (
                <p className="mb-3 text-gray-400">
                  {plan.id === "quarterly"
                    ? "Save 7% vs monthly"
                    : "Best value — save 25%"}
                </p>
              )}

              <ul className="my-6 flex-grow space-y-5">
                {features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3"
                  >
                    <span className="font-bold text-orange-500">✓</span>
                    <span className="text-gray-200">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePayment(plan)}
                disabled={loadingPlan !== null}
                className={`w-full rounded-xl py-4 font-semibold text-white transition disabled:opacity-50 ${
                  plan.bestValue
                    ? "bg-orange-600 hover:bg-orange-700"
                    : "border border-orange-500/50 bg-[#222222] hover:bg-orange-600"
                }`}
              >
                {loadingPlan === plan.id
                  ? "Processing..."
                  : "Get started"}
              </button>
            </div>
          ))}
        </div>

        {message && (
          <p className="mt-8 text-center text-sm" role="status">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default Premium;
