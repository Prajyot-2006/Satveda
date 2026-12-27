# Satveda – AI-Powered Fitness & Nutrition Tracker

**Satveda** is a full-stack fitness and nutrition tracking web application designed to help users manage their fitness journey in one place. It combines workout tracking, nutrition monitoring, weight management, and AI-powered food recognition to make health tracking easier and more accessible.

Users can log their workouts, track meals, monitor body measurements, set nutritional goals, and receive personalized guidance through an AI-powered fitness coach.

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [Screenshots](#screenshots)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [How AI Food Recognition Works](#how-ai-food-recognition-works)
7. [Project Structure](#project-structure)
8. [Getting Started](#getting-started)
9. [Environment Variables](#environment-variables)
10. [Database](#database)
11. [API Overview](#api-overview)
12. [Authentication and Security](#authentication-and-security)
13. [Deployment](#deployment)
14. [Important Notes](#important-notes)
15. [Future Improvements](#future-improvements)

---

## Overview

Maintaining a consistent fitness routine involves more than just exercising. Users also need to monitor their nutrition, track weight changes, maintain workout consistency, and understand their overall progress.

Satveda brings these activities together in a single platform.

The application provides:

- Workout and exercise tracking.
- Daily meal logging.
- AI-powered food recognition using food images.
- Nutritional information through USDA FoodData Central.
- Weight and body measurement tracking.
- Personalized calorie and macronutrient goals.
- Dashboard with fitness statistics and progress trends.
- AI-powered fitness and nutrition assistance.
- Premium subscription functionality.

The goal is to provide users with a centralized platform to understand and manage their fitness journey.

---

## Key Features

### 1. User Authentication

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only cookie-based session handling.
- Password reset functionality through email.

### 2. Workout Tracking

- Log daily workouts.
- Record exercises and workout details.
- Track workout consistency.
- Monitor workout streaks.
- View workout history.

### 3. Nutrition Tracking

- Log daily meals.
- Add food items manually.
- Upload food images for AI-based recognition.
- Review and edit recognized food items.
- Track calories and macronutrients.
- Monitor daily nutritional intake.

### 4. AI-Powered Food Recognition

Satveda uses Google's Gemini API to analyze uploaded food images and identify food items.

The application then uses USDA FoodData Central to retrieve nutritional information.

Users can review the recognized food items and their estimated quantities before recording the meal.

### 5. Weight Tracking

- Record daily weight.
- View historical weight records.
- Monitor weight changes over time.
- Visualize weight progress.

### 6. Body Measurements

- Record body measurements.
- Monitor changes over time.
- View BMI information.
- Track physical progress.

### 7. Personalized Dashboard

The dashboard provides an overview of the user's fitness activity.

It includes:

- Daily calorie consumption.
- Protein, carbohydrate, and fat intake.
- Workout statistics.
- Weight progress.
- Workout and meal streaks.
- Seven-day progress trends.

### 8. AI Fitness Coach

Satveda includes an AI-powered coach that provides fitness and nutrition guidance.

The AI Coach uses relevant user activity information, including recent workouts, meals, and weight records, to generate contextual responses.

**Free and Premium Access:**
- Free users receive a limited number of AI Coach messages.
- Premium users receive expanded access to the AI Coach.

### 9. Premium Subscription

- Premium subscription functionality.
- Razorpay payment gateway integration.
- Payment verification on the backend.
- Subscription status management.
- Premium access control.

### 10. Admin Functionality

The application includes an admin section for administrative operations and user management.

---

## Screenshots

Add screenshots of your application here.

Suggested screenshots:

| Page | Screenshot |
|---|---|
| Home | `screenshots/home.png` |
| Dashboard | `screenshots/dashboard.png` |
| Workouts | `screenshots/workouts.png` |
| Nutrition | `screenshots/nutrition.png` |
| Weight Tracking | `screenshots/weight-tracking.png` |
| AI Coach | `screenshots/ai-coach.png` |
| Profile | `screenshots/profile.png` |

You can create a `screenshots` folder in the project root and add screenshots later.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Building the user interface |
| TypeScript | Type safety and maintainable code |
| Vite | Frontend development and build tooling |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side navigation |
| Axios | HTTP requests to the backend |
| React Hook Form | Form handling |
| Recharts | Data visualization and charts |
| Lucide React | Icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework and REST APIs |
| TypeScript / JavaScript | Backend development |
| Prisma ORM | Database access |
| PostgreSQL | Relational database |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Multer | File upload handling |
| Sharp | Image processing |

### AI and External Services

| Service | Purpose |
|---|---|
| Google Gemini API | Food image recognition and AI Coach |
| USDA FoodData Central | Nutritional information |
| Razorpay | Payment processing |
| Brevo | Transactional emails |

### Deployment and Hosting

| Platform | Purpose |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| Supabase | Hosted PostgreSQL database |
| GitHub | Source code management and version control |

---

## Application Architecture

Satveda follows a frontend-backend architecture.

The React frontend communicates with the Express backend through REST APIs. The backend handles authentication, business logic, database operations, AI integrations, and payment processing.

**Application flow:**

```text
              USER
                |
                v
       REACT FRONTEND
         (Vercel)
                |
                | HTTP Requests
                v
       EXPRESS BACKEND
          (Render)
                |
        +-------+--------+
        |       |        |
        v       v        v
    PostgreSQL Gemini   External
    Database   API      Services
    (Supabase)          |
                        +-- USDA
                        +-- Razorpay
                        +-- Brevo
```

---

## How AI Food Recognition Works

Satveda uses a combination of Gemini Vision and USDA FoodData Central to estimate nutritional information from food images.

**Processing workflow:**

1. The user uploads an image of a meal.
2. The backend processes the uploaded image.
3. Gemini analyzes the image and identifies possible food items.
4. The identified food items are used to search USDA FoodData Central.
5. Nutritional information is retrieved from the USDA database.
6. Nutritional values are estimated based on the food quantity in grams.
7. The user can review and edit the recognized food items.
8. The meal is saved with its nutritional information.

**Workflow:**

```text
Food Image
    |
    v
Gemini Vision API
    |
    v
Food Identification
    |
    v
USDA FoodData Central
    |
    v
Nutritional Information
    |
    v
Quantity-based Estimation
    |
    v
User Review and Editing
    |
    v
Save Meal
```

Gemini is used for food identification, while USDA FoodData Central provides the nutritional reference data.

AI-generated food recognition and portion estimates may not always be accurate. Users should review the results before saving them.

---

## Project Structure

The project is organized into separate frontend and backend directories.

```text
Satveda/
|
|-- frontend/
|   |
|   |-- public/
|   |
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- App.tsx
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.tsx
|   |
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|   |-- tsconfig.json
|   |
|
|-- backend/
|   |
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- routes/
|   |-- prisma/
|   |-- generated/
|   |-- app.js
|   |-- package.json
|   |
|
|-- .gitignore
|-- README.md
```

*The structure above is a high-level overview. Individual files and folders may vary as the project evolves.*

---

## Getting Started

Follow these steps to run Satveda locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Supabase PostgreSQL database
- Required API credentials for the external services

### 1. Clone the Repository

```bash
git clone https://github.com/Prajyot-2006/Satveda.git
```

Navigate to the project directory:

```bash
cd Satveda
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables.

Generate the Prisma Client:

```bash
npx prisma generate
```

Start the backend:

```bash
node app.js
```

The backend should now be running locally on the configured port.

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## Environment Variables

Satveda requires environment variables for database connectivity, authentication, AI integrations, payment processing, and email services.

Create a `.env` file inside the backend directory.

**Backend `.env` configuration:**

```env
# Database
DATABASE_URL=
DIRECT_URL=

# Authentication
JWT_SECRET=

# Gemini AI
GEMINI_API_KEY=
GEMINI_MODEL=

# USDA Food Database
USDA_API_KEY=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Brevo Email Service
BREVO_API_KEY=
BREVO_SENDER_EMAIL=
BREVO_SENDER_NAME=

# Frontend URL
FRONTEND_URL=
```

### Environment Variable Description

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string used by the application |
| `DIRECT_URL` | Direct PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model identifier |
| `USDA_API_KEY` | USDA FoodData Central API key |
| `RAZORPAY_KEY_ID` | Razorpay public key identifier |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `BREVO_API_KEY` | Brevo API key for sending emails |
| `BREVO_SENDER_EMAIL` | Verified sender email address |
| `BREVO_SENDER_NAME` | Sender name used in emails |
| `FRONTEND_URL` | Deployed frontend URL used by the backend |

**Important:**

- Never upload your `.env` file to GitHub.
- Never expose API keys or database credentials in frontend code.
- Use environment variables in your hosting platforms for production configuration.
- Keep your JWT and payment secrets private.

---

## Database

Satveda uses PostgreSQL as its primary relational database.

The database is hosted using Supabase, while Prisma ORM handles database queries and communication between the backend and PostgreSQL.

The database stores application information such as:

- User accounts and authentication-related data.
- Workout records.
- Meal and nutrition records.
- Weight records.
- Body measurements.
- Subscription information.
- Payment records.
- Password reset information.

Prisma provides a structured way to interact with the database through models and generated client methods.

---

## API Overview

The backend exposes REST API endpoints used by the frontend.

The main API areas include:

| API Area | Responsibility |
|---|---|
| Authentication | Registration, login, logout, and user authentication |
| Profile | User profile and personal fitness information |
| Workouts | Workout and exercise management |
| Nutrition | Meal logging and nutritional information |
| Food Recognition | AI-powered food image processing |
| Weight Tracking | Weight record management |
| Measurements | Body measurement management |
| Dashboard | Fitness summaries, statistics, and trends |
| AI Coach | AI-powered fitness and nutrition guidance |
| Premium | Subscription and payment operations |
| Admin | Administrative operations |

The frontend communicates with these endpoints using Axios.

---

## Authentication and Security

Satveda implements several security measures:

- Password hashing using bcryptjs.
- JWT-based authentication.
- HTTP-only cookies for authentication sessions.
- Protected backend routes using authentication middleware.
- Input validation using Zod.
- Environment variables for sensitive credentials.
- Helmet for HTTP security headers.
- Rate limiting for API protection.

The backend is responsible for verifying authentication and enforcing protected operations.

---

## Deployment

Satveda is deployed using separate hosting platforms for the frontend and backend.

### Frontend – Vercel

The React application is deployed on Vercel.

Production URL:

**https://satveda-woad.vercel.app**

The frontend is connected to the GitHub repository. New commits pushed to the configured production branch can trigger automatic deployments.

### Backend – Render

The Express backend is deployed on Render.

Backend URL:

**https://satveda.onrender.com**

Render builds and runs the backend using the configured build and start commands.

### Database – Supabase

PostgreSQL is hosted on Supabase and accessed by the backend through Prisma.

---

## Important Notes

- Satveda is a web application.
- Food recognition and nutritional values are estimates, not medical advice.
- AI-generated responses may occasionally be inaccurate.
- Payment functionality depends on the configured Razorpay environment.
- Keep all production credentials and API keys secure.
- The backend and frontend must use the correct production URLs when deployed.

---

## Future Improvements

Potential areas for future enhancement include:

- More accurate food portion estimation.
- Improved nutritional recommendations.
- Additional fitness analytics.
- Enhanced progress visualization.
- More personalized AI Coach capabilities.
- Additional workout and nutrition insights.
- Further improvements to the responsive user interface.

---

## Author

**Prajyot Jore**

- GitHub: [Prajyot-2006](https://github.com/Prajyot-2006)
- Project Repository: [Satveda](https://github.com/Prajyot-2006/Satveda)

---

## License

This project is currently available for educational and demonstration purposes. Add a formal license if you intend to specify permissions for reuse, modification, or distribution.

---

**Built with React, Node.js, PostgreSQL, Prisma, and Google Gemini.**

*Satveda – Train smarter. Eat better. Track your progress.*