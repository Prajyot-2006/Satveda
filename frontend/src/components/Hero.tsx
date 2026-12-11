
import { Link } from "react-router-dom";
import { Dumbbell, ShieldCheck, Smartphone } from "lucide-react";

function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-64px)] items-center overflow-hidden bg-black text-white">

      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        aria-hidden="true"
      >
        <source src="/videos/gym-video.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay */}
      <div className="absolute inset-0 -z-10 bg-black/65" />

      {/* Hero Content */}
      <div className="relative mx-auto w-full max-w-7xl px-6 py-20 text-center sm:px-10 md:py-28 lg:px-12">

        <img
          src="/images/satveda-logo.png"
          alt="Satveda"
          className="mx-auto mb-1 block h-16 w-auto object-contain mix-blend-screen"
        />

        <h1 className="mx-auto max-w-5xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Train and nourish —
          <br className="hidden sm:block" />
          <span className="text-orange-500">
            tracked in one place.
          </span>
        </h1>

        <p className="mx-auto mt-7 max-w-3xl text-xl leading-9 text-gray-200 sm:text-2xl">
          Satveda logs your workouts and meals day by day, then uses AI to
          turn a photo of your plate into calories and macros — and coaches
          you along the way.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/signup"
            className="!text-2xl inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-8 py-4 font-bold text-white transition hover:-translate-y-0.5 hover:bg-orange-700"
          >
            Get started — it's free <span>→</span>
          </Link>

          <Link
            to="/premium"
            className="!text-2xl inline-flex items-center justify-center rounded-lg border border-white/40 bg-black/50 px-8 py-4 text-lg font-semibold text-white transition hover:border-orange-500 hover:text-orange-500"
          >
            View pricing
          </Link>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 text-lg text-white sm:text-2xl">
          <div className="flex items-center gap-2.5">
            <Dumbbell size={25} className="text-orange-500" />
            Workout & meal streaks
          </div>

          <div className="flex items-center gap-2.5">
            <ShieldCheck size={25} className="text-orange-500" />
            Private, per-user account
          </div>

          <div className="flex items-center gap-2.5">
            <Smartphone size={25} className="text-orange-500" />
            Web access on your phone
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
