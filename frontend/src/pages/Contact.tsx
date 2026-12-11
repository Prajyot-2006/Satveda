
function Contact() {
  return (
    <div className="min-h-screen bg-black px-6 py-20 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-5xl font-bold uppercase text-orange-500">
          Contact Us
        </h1>

        <p className="mt-6 text-xl text-gray-300">
          Have questions or need help? Get in touch with the Satveda team.
        </p>

        <div className="mt-10">
          <p className="text-lg text-gray-300">Email us at:</p>
          <a
            href="mailto:satveda.app@gmail.com"
            className="mt-2 inline-block text-2xl font-bold text-orange-500 hover:text-orange-400"
          >
            satveda.app@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}

export default Contact;
