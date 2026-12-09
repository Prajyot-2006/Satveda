
import { useState } from "react";
import axios from "axios";

function AICoach() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const [remainingFreeMessages, setRemainingFreeMessages] = useState(5);
    const [isPremium, setIsPremium] = useState(false);
    const [upgradeRequired, setUpgradeRequired] = useState(false);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!input.trim() || loading || upgradeRequired) return;

        const userMessage = input.trim();

        setMessages((prev) => [
            ...prev,
            {
                role: "user",
                content: userMessage,
            },
        ]);

        setInput("");
        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/ai-coach/chat",
                {
                    message: userMessage,
                },
                {
                    withCredentials: true,
                }
            );

            setIsPremium(response.data.isPremium);

            if (!response.data.isPremium) {
                setRemainingFreeMessages(
                    response.data.remainingFreeMessages
                );
            }

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.data.reply,
                },
            ]);

        } catch (error) {
            if (
                error.response?.status === 403 &&
                error.response?.data?.upgradeRequired
            ) {
                setRemainingFreeMessages(0);
                setUpgradeRequired(true);
            }

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content:
                        error.response?.data?.message ||
                        "Failed to get a response. Please try again.",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                AI Fitness Coach
            </h1>

            <p className="text-gray-600 mb-8">
                Get personalized fitness and nutrition guidance.
            </p>

            {/* Subscription Status */}
            <div className="bg-white p-5 rounded-xl shadow-sm mb-8">

                {isPremium ? (
                    <div>
                        <h2 className="text-lg font-bold text-green-700">
                            Satveda Premium Active
                        </h2>

                        <p className="text-gray-600 mt-1">
                            You have unlimited AI Coach access.
                        </p>
                    </div>
                ) : (
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Free AI Coach Trial
                        </h2>

                        <p className="text-gray-600 mt-2">
                            Free messages remaining:{" "}
                            <span className="font-bold text-green-700">
                                {remainingFreeMessages} / 5
                            </span>
                        </p>

                        {remainingFreeMessages === 1 && (
                            <p className="text-orange-600 mt-2">
                                You have only one free message remaining.
                            </p>
                        )}

                        {upgradeRequired && (
                            <div className="mt-4">
                                <p className="text-red-600 font-medium mb-3">
                                    You have used all your free AI Coach
                                    messages.
                                </p>

                                <a
                                    href="/premium"
                                    className="inline-block bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800"
                                >
                                    Upgrade to Premium – ₹199
                                </a>
                            </div>
                        )}
                    </div>
                )}

            </div>

            {/* AI Coach Introduction */}
            <div className="bg-white p-8 rounded-xl shadow-sm mb-8">

                <h2 className="text-xl font-bold text-green-700 mb-4">
                    Your Personal AI Coach
                </h2>

                <p className="text-gray-600 mb-6">
                    Your AI coach analyzes your workout activity,
                    nutrition, and fitness progress to provide
                    personalized recommendations.
                </p>

                <div className="bg-green-50 p-6 rounded-lg">
                    <p className="text-gray-700">
                        Ask your AI coach anything about your fitness
                        and nutrition.
                    </p>
                </div>

            </div>

            {/* AI Chat */}
            <div className="bg-white p-8 rounded-xl shadow-sm">

                <h2 className="text-xl font-bold text-gray-900 mb-6">
                    Chat with AI Coach
                </h2>

                {/* Messages */}
                <div className="space-y-4 mb-6">

                    {messages.map((message, index) => (
                        <div
                            key={index}
                            className={`p-4 rounded-lg max-w-3xl whitespace-pre-wrap ${
                                message.role === "user"
                                    ? "bg-green-100 ml-auto"
                                    : "bg-gray-100 mr-auto"
                            }`}
                        >
                            <p className="font-semibold mb-2">
                                {message.role === "user"
                                    ? "You"
                                    : "AI Coach"}
                            </p>

                            <p className="text-gray-800">
                                {message.content}
                            </p>
                        </div>
                    ))}

                    {loading && (
                        <div className="bg-gray-100 p-4 rounded-lg w-fit">
                            AI Coach is thinking...
                        </div>
                    )}

                </div>

                {/* Message Input */}
                <form onSubmit={sendMessage} className="flex gap-3">

                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={
                            upgradeRequired
                                ? "Upgrade to continue chatting"
                                : "Ask about your fitness or nutrition..."
                        }
                        disabled={upgradeRequired}
                        className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                    />

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !input.trim() ||
                            upgradeRequired
                        }
                        className="bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
                    >
                        Send
                    </button>

                </form>

            </div>

        </div>
    );
}

export default AICoach;
