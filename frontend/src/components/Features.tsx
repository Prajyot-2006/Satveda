
import { Link } from "react-router-dom";
import {
  Dumbbell,
  Camera,
  Sparkles,
  ChartNoAxesCombined,
  Bot,
  Target,
  Check,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Dumbbell,
    title: "Exercise logging",
    description:
      "Log workouts by muscle group — chest, back, legs, shoulders, arms, core and cardio — with sets, reps and weight.",
    path: "/workouts",
  },
  {
    icon: Camera,
    title: "Meal photos",
    description:
      "Log your breakfast, lunch, dinner and snacks. Keep track of your meals and nutrition history.",
    path: "/nutrition",
  },
  {
    icon: Sparkles,
    title: "Food AI",
    description:
      "AI identifies food in your photo and estimates calories and macros using the USDA nutrition database. Review before saving.",
    path: "/nutrition",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Dashboard & trends",
    description:
      "See your daily nutrition, workouts, weight progress and seven-day trends in one place.",
    path: "/dashboard",
  },
  {
    icon: Bot,
    title: "AI Coach",
    description:
      "Get personalized recaps of your day and week, grounded in your logged fitness and nutrition data.",
    path: "/ai-coach",
  },
  {
    icon: Target,
    title: "Goals & progress",
    description:
      "Track your calorie and nutrition targets while monitoring your weight and body measurements.",
    path: "/dashboard",
  },
];

const plans = [
  { id: "monthly", name: "Monthly", price: "₹89", period: "1 month" },
  {
    id: "quarterly",
    name: "Quarterly",
    price: "₹249",
    period: "3 months",
    note: "Save 7% vs monthly",
  },
  {
    id: "annual",
    name: "Annual",
    price: "₹799",
    period: "1 year",
    note: "Best value — save 25%",
    best: true,
  },
];

const planFeatures = [
  "AI-powered daily nutrition recap",
  "Unlimited coaching chat",
  "7-day nutrition trends & insights",
  "Personalized recommendations",
];

function Features() {
  return (
    <>
      {/* Features */}
      <section
        id="features"
        className="bg-[#0b0b0b] px-6 py-16 text-white sm:px-10 lg:px-12 lg:py-20"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Everything you need to stay on track
            </h2>

            <p className="mt-4 text-lg text-gray-400 sm:text-xl">
              Fitness and nutrition in a single, easy-to-use app.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {features.map(({ icon: Icon, title, description, path }) => (
              <Link
                to={path}
                key={title}
                className="group rounded-xl border border-white/10 bg-[#151515] p-7 transition duration-200 hover:-translate-y-1 hover:border-orange-500/50 hover:bg-[#1b1714] sm:p-8"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 transition group-hover:bg-orange-500/20">
                  <Icon size={24} />
                </div>

                <h3 className="mb-3 text-2xl font-semibold text-white sm:text-3xl">
                  {title}
                </h3>

                <p className="text-lg leading-8 text-gray-400">
                  {description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#0b0b0b] px-6 py-14 text-white sm:px-10 lg:px-12 lg:py-16">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-10 text-center">
            <h2 className="text-4xl font-bold sm:text-5xl lg:text-6xl">
              How it works
            </h2>

            <p className="mt-4 text-lg text-gray-400 sm:text-xl">
              Three steps, every day.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                number: "1",
                title: "Log your day",
                description:
                  "Record your workouts and meals as you go. Your fitness history stays organized.",
              },
              {
                number: "2",
                title: "Let AI do the math",
                description:
                  "Use food recognition to identify meals and estimate portions, then review the nutrition details.",
              },
              {
                number: "3",
                title: "See your progress",
                description:
                  "Follow your trends, track your progress and get guidance from your AI Coach.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-white/10 bg-[#151515] p-7 sm:p-8"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-orange-600 text-lg font-bold text-white">
                  {step.number}
                </div>

                <h3 className="mb-3 text-2xl font-semibold sm:text-3xl">
                  {step.title}
                </h3>

                <p className="text-lg leading-8 text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="bg-[#0b0b0b] px-6 py-16 text-white sm:px-10 lg:px-12 lg:py-20"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Unlock AI Coach
            </h2>

            <p className="mt-4 text-lg text-gray-400 sm:text-xl">
              Get personalized nutrition insights and coaching powered by AI.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-xl border p-7 sm:p-8 ${
                  plan.best
                    ? "border-orange-500 bg-[#1b1714] shadow-[0_0_30px_rgba(249,115,22,0.12)]"
                    : "border-white/10 bg-[#151515]"
                }`}
              >
                {plan.best && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-orange-600 px-4 py-1.5 text-sm font-bold text-white">
                    Best Value
                  </span>
                )}

                <h3 className="text-2xl font-semibold">{plan.name}</h3>

                <p className="mt-5 text-5xl font-extrabold">{plan.price}</p>

                <p className="mt-2 text-lg text-gray-400">{plan.period}</p>

                <p className="mt-3 min-h-5 text-base text-orange-400">
                  {plan.note || ""}
                </p>

                <ul className="mb-8 mt-8 space-y-4">
                  {planFeatures.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-lg text-gray-300"
                    >
                      <Check
                        size={22}
                        className="mt-1 shrink-0 text-orange-500"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/premium"
                  className={`mt-auto flex w-full items-center justify-center gap-2 rounded-lg py-4 text-lg font-semibold transition ${
                    plan.best
                      ? "bg-orange-600 text-white hover:bg-orange-700"
                      : "border border-white/10 bg-white/10 text-white hover:border-orange-500/50 hover:bg-white/15"
                  }`}
                >
                  Get started <ArrowRight size={20} />
                </Link>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-base leading-7 text-gray-500">
            All plans include the same features. Pay once for the access
            period that works for you — no auto-renewal, renew whenever you like.
          </p>
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        id="contact"
        className="bg-[#0b0b0b] px-6 pb-16 sm:px-10 lg:px-12 lg:pb-20"
      >
        <div
          className="mx-auto w-full max-w-7xl overflow-hidden rounded-xl border border-orange-500/20 bg-cover bg-center bg-no-repeat px-6 py-12 text-center sm:px-12 sm:py-16"
          style={{
            backgroundImage:
              "linear-gradient(rgba(11,11,11,0.45), rgba(11,11,11,0.60)), url('/images/cta-bg.jpg')",
          }}
        >
          <h2 className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            Ready to start tracking?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-gray-200 sm:text-xl">
            Create a free account and log your first workout or meal in under
            a minute.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-7 py-4 text-xl font-semibold text-white transition hover:bg-orange-700"
            >
              Create your account <ArrowRight size={20} />
            </Link>

            <a
              href="mailto:satveda.app@gmail.com"
              className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-black/40 px-7 py-4 text-xl font-semibold text-white transition hover:border-orange-500 hover:bg-black/60"
            >
              Contact us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

export default Features;
