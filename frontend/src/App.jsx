
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Workouts from "./pages/Workouts";
import Nutrition from "./pages/Nutrition";
import WeightTracking from "./pages/WeightTracking";
import AICoach from "./pages/AICoach";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Premium from "./pages/Premium";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/workouts" element={<Workouts />} />
      <Route path="/nutrition" element={<Nutrition />} />
      <Route path="/weight-tracking" element={<WeightTracking />} />
      <Route path="/ai-coach" element={<AICoach />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/premium" element={<Premium />} />
    </Routes>
  );
}

export default App;
