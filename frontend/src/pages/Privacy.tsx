
import { Link } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";

function Privacy() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-5 py-20 text-gray-200 sm:px-8">
      {/* Background effects */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-orange-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-orange-500/5 blur-[120px]" />

      <div className="relative mx-auto max-w-5xl">

        {/* Page Header */}
        <div className="mb-14 text-center">
          <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center border border-orange-500/30 bg-orange-500/10">
            <ShieldCheck size={34} className="text-orange-500" />
          </div>

          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
            Your privacy matters
          </p>

          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl lg:text-6xl">
            Privacy <span className="text-orange-500">Policy</span>
          </h1>

          <p className="mt-5 text-base text-gray-400 sm:text-lg">
            Transparency about how Satveda handles your information.
          </p>

          <p className="mt-3 text-sm font-medium text-gray-500">
            Last updated: December 10, 2026
          </p>

          <div className="mx-auto mt-8 h-1 w-20 bg-orange-500" />
        </div>

        {/* Privacy Policy Content */}
        <article className="space-y-10 border border-white/10 bg-[#0c0c0c] p-6 shadow-2xl sm:p-10 lg:p-12">

          <p className="border-l-2 border-orange-500 pl-5 text-base leading-8 text-gray-300 sm:text-lg">
            Satveda is a web-based fitness and nutrition tracking application.
            This Privacy Policy explains what information we collect when you
            use Satveda, how we use it, and how third-party services help
            provide the application's features.
          </p>

          {/* Section 1 */}
          <section>
            <h2 className="mb-5 flex items-center gap-3 text-xl font-bold text-white sm:text-2xl">
              <span className="text-orange-500">01.</span>
              Information you provide
            </h2>

            <ul className="list-disc space-y-3 pl-6 text-base leading-8 text-gray-400">
              <li>
                <strong className="text-white">Account information:</strong>{" "}
                Your name, email address, and password. Passwords are stored
                as secure hashes rather than readable text.
              </li>
              <li>
                <strong className="text-white">Profile information:</strong>{" "}
                Details such as your height and other profile information
                you choose to provide.
              </li>
              <li>
                <strong className="text-white">Fitness records:</strong>{" "}
                Workouts, weight entries, body measurements, meals, and
                nutrition information that you log.
              </li>
              <li>
                <strong className="text-white">Messages:</strong>{" "}
                Text you submit to the AI Coach.
              </li>
            </ul>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 2 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">02.</span>
              Meal photos and food recognition
            </h2>

            <div className="space-y-4 text-base leading-8 text-gray-400">
              <p>
                When you upload a meal photo for food recognition, the image is
                processed by our backend and sent to Google's Gemini API to
                identify food items and estimate portion sizes.
              </p>
              <p>
                Food names and estimated quantities are then used to look up
                nutritional information through the USDA FoodData Central API.
                Nutrition values are based on those database results rather
                than being invented by the AI model.
              </p>
              <p>
                Recognized food information is saved only when you choose to
                save the meal. We do not currently use a separate permanent
                photo gallery for uploaded recognition images.
              </p>
            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 3 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">03.</span>
              AI Coach
            </h2>

            <div className="space-y-4 text-base leading-8 text-gray-400">
              <p>
                When you use the AI Coach, Satveda sends your question and
                relevant fitness information, such as logged meals, workouts,
                and weight history, to Google's Gemini API to generate a
                response.
              </p>
              <p>
                The AI Coach is intended for general fitness guidance. It is
                not a medical professional and does not provide medical
                diagnoses.
              </p>
            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 4 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">04.</span>
              Payments
            </h2>

            <div className="space-y-4 text-base leading-8 text-gray-400">
              <p>
                Premium subscriptions are processed through Razorpay. Payment
                details such as card numbers, UPI PINs, and banking credentials
                are handled by Razorpay, not stored directly by Satveda.
              </p>
              <p>
                Satveda stores relevant subscription and payment information,
                such as plan details, payment status, and transaction
                identifiers, to manage premium access.
              </p>
            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 5 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">05.</span>
              Third-party services
            </h2>

            <p className="mb-4 text-base leading-8 text-gray-400">
              Satveda uses third-party services to operate its features:
            </p>

            <ul className="list-disc space-y-3 pl-6 text-base leading-8 text-gray-400">
              <li>
                <strong className="text-white">Supabase:</strong> Database
                hosting.
              </li>
              <li>
                <strong className="text-white">Google Gemini:</strong> Food
                recognition and AI Coach responses.
              </li>
              <li>
                <strong className="text-white">USDA FoodData Central:</strong>{" "}
                Nutritional information lookup.
              </li>
              <li>
                <strong className="text-white">Razorpay:</strong> Subscription
                payments.
              </li>
              <li>
                <strong className="text-white">Brevo:</strong> Transactional
                emails, including password reset emails.
              </li>
              <li>
                <strong className="text-white">Vercel and Render:</strong>{" "}
                Application hosting.
              </li>
            </ul>

            <p className="mt-4 text-base leading-8 text-gray-400">
              These services process information as needed to provide their
              respective functions and are subject to their own privacy
              policies.
            </p>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 6 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">06.</span>
              Cookies and authentication
            </h2>

            <p className="text-base leading-8 text-gray-400">
              Satveda uses an authentication cookie to maintain your signed-in
              session. The cookie is configured to be HTTP-only so that
              frontend JavaScript cannot directly read its value.
            </p>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 7 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">07.</span>
              Data security and retention
            </h2>

            <div className="space-y-4 text-base leading-8 text-gray-400">
              <p>
                We use security measures such as password hashing,
                authenticated API endpoints, and protected server-side
                operations to help safeguard account information.
              </p>
              <p>
                Your account and fitness records are retained while needed to
                operate the service. Retention and deletion requests can be
                directed to our contact email.
              </p>
            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 8 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">08.</span>
              Children's privacy
            </h2>

            <p className="text-base leading-8 text-gray-400">
              Satveda is not intended for children under the age of 13.
              We do not knowingly collect personal information from children
              under 13.
            </p>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 9 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">09.</span>
              Changes to this policy
            </h2>

            <p className="text-base leading-8 text-gray-400">
              We may update this Privacy Policy when our application,
              features, or data practices change. The latest revision date
              will be displayed at the top of this page.
            </p>
          </section>

          <div className="border-t border-white/10" />

          {/* Section 10 */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-white sm:text-2xl">
              <span className="mr-3 text-orange-500">10.</span>
              Contact
            </h2>

            <p className="text-base leading-8 text-gray-400">
              If you have questions about this Privacy Policy or your
              information, contact us at{" "}
              <a
                href="mailto:satveda.app@gmail.com"
                className="font-semibold text-orange-500 underline underline-offset-4 transition hover:text-orange-400"
              >
                satveda.app@gmail.com
              </a>.
            </p>
          </section>
        </article>

        {/* Back to Home */}
        <div className="mt-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold uppercase tracking-wider text-orange-500 transition hover:text-orange-400"
          >
            <ArrowLeft size={18} />
            Back to Satveda
          </Link>
        </div>

      </div>
    </main>
  );
}

export default Privacy;
