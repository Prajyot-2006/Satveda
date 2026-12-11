
import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "https://satveda.onrender.com";

interface ProfileData {
  id: number;
  name: string;
  email: string;
  heightCm: number | null;
  latestWeight: number | null;
  bmi: number | null;
  isPremium: boolean;
  premiumUntil?: string | null;
  createdAt?: string;
  subscriptionPlan: string | null;
}

interface ProfileResponse extends ProfileData {
  message?: string;
}

interface ErrorResponse {
  message?: string;
}

interface MessageResponse {
  message?: string;
}

function Profile() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (): Promise<void> => {
    try {
      const response = await axios.get<ProfileData>(
        `${API}/api/profile`,
        { withCredentials: true }
      );

      setProfile(response.data);
      setName(response.data.name);
      setHeightCm(
        response.data.heightCm !== null
          ? String(response.data.heightCm)
          : ""
      );
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Failed to load profile."
          : "Failed to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProfile();
  }, []);

  const handleProfileUpdate = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    try {
      const response = await axios.put<ProfileResponse>(
        `${API}/api/profile`,
        {
          name,
          heightCm: Number(heightCm),
        },
        { withCredentials: true }
      );

      setMessage(response.data.message || "Profile updated successfully.");
      await fetchProfile();
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Profile update failed."
          : "Profile update failed."
      );
    }
  };

  const handlePasswordChange = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    try {
      const response = await axios.put<MessageResponse>(
        `${API}/api/auth/change-password`,
        { currentPassword, newPassword },
        { withCredentials: true }
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
    } catch (error: unknown) {
      setPasswordMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Password change failed."
          : "Password change failed."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#f5f5f5]">
        <p className="text-lg font-medium text-gray-600">
          Loading profile...
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 text-base text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20";

  const labelClass =
    "mb-2 block text-base font-semibold text-gray-800";

  const buttonClass =
    "rounded-lg bg-orange-600 px-6 py-3.5 text-base font-bold uppercase tracking-wide text-white transition hover:bg-orange-700";

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-5 py-10 sm:px-8 lg:px-12">

      <div className="mx-auto w-full max-w-6xl">

        {/* Page Heading */}
        <div className="mb-9">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.25em] text-orange-600">
            Account Management
          </p>

          <h1 className="text-3xl font-extrabold uppercase tracking-tight text-black sm:text-4xl">
            Profile & Settings
          </h1>

          <p className="mt-2 text-base text-gray-600">
            Manage your personal information, fitness details, and account security.
          </p>
        </div>

        {!profile ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
            <p className="mb-5 text-base text-gray-700">
              {message || "Please log in to view your profile."}
            </p>

            <Link
              to="/login"
              className="font-bold text-orange-600 hover:text-orange-700 hover:underline"
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <>
            {/* Profile Information */}
            <div className="mb-7 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

              <div className="mb-7 border-b border-gray-200 pb-5">
                <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
                  Personal Details
                </p>

                <h2 className="text-2xl font-extrabold uppercase text-black">
                  Profile Information
                </h2>
              </div>

              {/* Account Details */}
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <div className="rounded-lg bg-[#f5f5f5] p-4">
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Email Address
                  </p>
                  <p className="break-all text-base font-semibold text-gray-900">
                    {profile.email}
                  </p>
                </div>

                <div className="rounded-lg bg-[#f5f5f5] p-4">
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Account Type
                  </p>
                  <p className="text-base font-bold text-orange-600">
                    {profile.isPremium ? "Premium" : "Free"}
                  </p>
                </div>

                <div className="rounded-lg bg-[#f5f5f5] p-4">
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Subscription Plan
                  </p>
                  <p className="text-base font-semibold capitalize text-gray-900">
                    {profile.subscriptionPlan || "Free"}
                  </p>
                </div>

                <div className="rounded-lg bg-[#f5f5f5] p-4">
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Premium Until
                  </p>
                  <p className="text-base font-semibold text-gray-900">
                    {profile.premiumUntil
                      ? new Date(profile.premiumUntil).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>

              </div>

              {/* Update Profile Form */}
              <form onSubmit={handleProfileUpdate} className="space-y-5">

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  <div>
                    <label className={labelClass}>
                      Full Name
                    </label>

                    <input
                      type="text"
                      value={name}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setName(e.target.value)
                      }
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Height (cm)
                    </label>

                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setHeightCm(e.target.value)
                      }
                      className={inputClass}
                      min="50"
                      max="300"
                      step="0.1"
                      placeholder="Enter your height in cm"
                      required
                    />
                  </div>

                </div>

                <button type="submit" className={buttonClass}>
                  Update Profile
                </button>
              </form>

              {message && (
                <p className="mt-5 text-base font-medium text-gray-700">
                  {message}
                </p>
              )}
            </div>

            {/* BMI Information */}
            <div className="mb-7 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

              <div className="mb-6 border-b border-gray-200 pb-5">
                <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
                  Fitness Overview
                </p>

                <h2 className="text-2xl font-extrabold uppercase text-black">
                  BMI Information
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                <div className="rounded-lg bg-[#f5f5f5] p-5">
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Height
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {profile.heightCm ?? "Not added"}
                    {profile.heightCm !== null ? " cm" : ""}
                  </p>
                </div>

                <div className="rounded-lg bg-[#f5f5f5] p-5">
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Latest Weight
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {profile.latestWeight ?? "Not added"}
                    {profile.latestWeight !== null ? " kg" : ""}
                  </p>
                </div>

                <div className="rounded-lg border border-orange-200 bg-orange-50 p-5">
                  <p className="mb-2 text-sm font-medium text-gray-600">
                    Body Mass Index
                  </p>
                  <p className="text-3xl font-extrabold text-orange-600">
                    {profile.bmi ?? "Not available"}
                  </p>
                </div>

              </div>

              {!profile.latestWeight && (
                <p className="mt-5 text-sm text-gray-500">
                  Add your weight in Weight Tracking to calculate BMI.
                </p>
              )}
            </div>

            {/* Change Password */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

              <div className="mb-7 border-b border-gray-200 pb-5">
                <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
                  Account Security
                </p>

                <h2 className="text-2xl font-extrabold uppercase text-black">
                  Change Password
                </h2>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-5">

                <div>
                  <label className={labelClass}>
                    Current Password
                  </label>

                  <input
                    type="password"
                    placeholder="Enter your current password"
                    value={currentPassword}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setCurrentPassword(e.target.value)
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    New Password
                  </label>

                  <input
                    type="password"
                    placeholder="New password (minimum 8 characters)"
                    value={newPassword}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setNewPassword(e.target.value)
                    }
                    className={inputClass}
                    minLength={8}
                    required
                  />
                </div>

                <button type="submit" className={buttonClass}>
                  Change Password
                </button>
              </form>

              {passwordMessage && (
                <p className="mt-5 text-base font-medium text-gray-700">
                  {passwordMessage}
                </p>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Profile;
