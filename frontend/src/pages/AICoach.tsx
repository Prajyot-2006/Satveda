
import {
  useState,
  useEffect,
  type FormEvent,
  type ChangeEvent,
} from "react";
import axios from "axios";
import { Link } from "react-router-dom";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface CoachResponse {
  isPremium: boolean;
  remainingFreeMessages: number;
  reply: string;
}

interface ProfileResponse {
  isPremium: boolean;
  premiumUntil: string | null;
}

interface ErrorResponse {
  message?: string;
  upgradeRequired?: boolean;
}

function AICoach() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const [remainingFreeMessages, setRemainingFreeMessages] = useState(5);
  const [isPremium, setIsPremium] = useState(false);
  const [premiumUntil, setPremiumUntil] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(true);

  useEffect(() => {
    const fetchSubscription = async (): Promise<void> => {
      try {
        const response = await axios.get<ProfileResponse>(
          "https://satveda.onrender.com/api/profile",
          { withCredentials: true }
        );

        setIsPremium(response.data.isPremium);
        setPremiumUntil(response.data.premiumUntil);
      } catch (error) {
        console.error("Failed to fetch subscription status:", error);
      } finally {
        setCheckingSubscription(false);
      }
    };

    fetchSubscription();
  }, []);

  const sendMessage = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (!input.trim() || loading || upgradeRequired) return;

    const userMessage = input.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await axios.post<CoachResponse>(
        "https://satveda.onrender.com/api/ai-coach/chat",
        { message: userMessage },
        { withCredentials: true }
      );

      setIsPremium(response.data.isPremium);

      if (!response.data.isPremium) {
        setRemainingFreeMessages(response.data.remainingFreeMessages);
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.data.reply },
      ]);
    } catch (error: unknown) {
      const errorData = axios.isAxiosError<ErrorResponse>(error)
        ? error.response?.data
        : undefined;

      if (
        axios.isAxiosError(error) &&
        error.response?.status === 403 &&
        errorData?.upgradeRequired
      ) {
        setRemainingFreeMessages(0);
        setUpgradeRequired(true);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            errorData?.message ||
            "Failed to get a response. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement>
  ): void => {
    setInput(e.target.value);
  };

  return (
    <div className="min-h-screen w-full bg-[#f5f5f5] px-4 py-6 text-black sm:px-6 lg:px-8">

      {/* Page Heading + Subscription Panel */}
      <div className="mb-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
            Smart Fitness Guidance
          </p>

          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-black sm:text-3xl">
            AI Fitness Coach
          </h1>

          <p className="mt-2 text-sm text-gray-600 sm:text-base">
            Get personalized fitness and nutrition guidance.
          </p>
        </div>

        {/* Subscription Panel */}
        <div className="w-full rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:w-72">

          {checkingSubscription ? (
            <p className="text-sm text-gray-600">
              Checking subscription...
            </p>
          ) : isPremium ? (
            <>
              <h2 className="flex items-center gap-2 text-base font-extrabold uppercase tracking-wide text-orange-600">
                <span>👑</span>
                Premium Active
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Unlimited AI Coach access
              </p>

              {premiumUntil && (
                <p className="mt-2 text-sm text-gray-500">
                  Valid until:{" "}
                  <span className="font-bold text-black">
                    {new Date(premiumUntil).toLocaleDateString()}
                  </span>
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="text-base font-extrabold uppercase tracking-wide text-black">
                Free AI Coach Trial
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Messages remaining:{" "}
                <span className="font-extrabold text-orange-600">
                  {remainingFreeMessages}/5
                </span>
              </p>

              {remainingFreeMessages === 1 && !upgradeRequired && (
                <p className="mt-2 text-xs font-medium text-orange-600">
                  Only one free message remaining!
                </p>
              )}

              {upgradeRequired && (
                <p className="mt-2 text-xs font-medium text-orange-600">
                  You have used all your free messages.
                </p>
              )}

              <Link
                to="/premium"
                className="mt-4 block rounded-md bg-orange-600 px-4 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-700"
              >
                Upgrade to Premium →
              </Link>
            </>
          )}
        </div>
      </div>

      {/* AI Coach Introduction */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
          Your Fitness Assistant
        </p>

        <h2 className="text-xl font-extrabold uppercase tracking-wide text-black sm:text-2xl">
          Your Personal AI Coach
        </h2>

        <p className="mt-3 text-sm leading-6 text-gray-600 sm:text-base">
          Your AI coach analyzes your workout activity, nutrition, and
          fitness progress to provide personalized recommendations.
        </p>

        <div className="mt-5 rounded-md border-l-4 border-orange-500 bg-orange-50 px-5 py-4">
          <p className="text-sm font-medium leading-6 text-gray-800 sm:text-base">
            Ask your AI coach anything about your fitness and nutrition.
          </p>
        </div>
      </div>

      {/* Chat Section */}
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
            Let's Talk
          </p>

          <h2 className="text-xl font-extrabold uppercase tracking-wide text-black sm:text-2xl">
            Chat with AI Coach
          </h2>
        </div>

        {/* Messages */}
        <div className="mb-6 min-h-24 space-y-4">

          {messages.map((message, index) => (
            <div
              key={index}
              className={`max-w-3xl rounded-lg border p-4 whitespace-pre-wrap ${
                message.role === "user"
                  ? "ml-auto border-orange-200 bg-orange-50"
                  : "mr-auto border-gray-200 bg-gray-50"
              }`}
            >
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-orange-600">
                {message.role === "user" ? "You" : "AI Coach"}
              </p>

              <p className="text-sm leading-6 text-gray-800 sm:text-base">
                {message.content}
              </p>
            </div>
          ))}

          {loading && (
            <div className="mr-auto w-fit rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-semibold text-orange-600">
                AI Coach is thinking...
              </p>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form
          onSubmit={sendMessage}
          className="flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row"
        >
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder={
              upgradeRequired
                ? "Upgrade to continue chatting"
                : "Ask about your fitness or nutrition..."
            }
            disabled={upgradeRequired || checkingSubscription}
            className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 disabled:bg-gray-100 sm:text-base"
          />

          <button
            type="submit"
            disabled={
              loading ||
              checkingSubscription ||
              !input.trim() ||
              upgradeRequired
            }
            className="rounded-md bg-orange-600 px-7 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AICoach;
