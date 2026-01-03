import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import DashboardLayout from './components/layout/DashboardLayout';
import CourseList from './pages/teacher/CourseList';
import CourseForm from './pages/teacher/CourseForm';
import CourseContent from './pages/teacher/CourseContent';
import Announcements from './pages/teacher/Announcements';
import QuizList from './pages/teacher/QuizList';
import CreateQuiz from './pages/teacher/CreateQuiz';
import StudentList from './pages/teacher/StudentList';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentCourseList from './pages/student/StudentCourseList';
import StudentCourseDetail from './pages/student/StudentCourseDetail';
import QuizAttempt from './pages/student/QuizAttempt';
import StudentResults from './pages/student/StudentResults';
import StudentQuizList from './pages/student/StudentQuizList';
import { useAuth } from './context/AuthContext';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard if unauthorized for this route
    return <Navigate to={user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard'} replace />;
  }

  return children;
};

// Placeholders for dashboards
// NONE

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="courses" element={<StudentCourseList />} />
        <Route path="course/:id" element={<StudentCourseDetail />} />
        <Route path="quiz/:id" element={<QuizAttempt />} />
        <Route path="quizzes" element={<StudentQuizList />} />
        <Route path="results" element={<StudentResults />} />
        <Route path="announcements" element={<Announcements />} />
        {/* Add more student sub-routes here */}
        <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
      </Route>

      {/* Teacher Routes */}
      <Route path="/teacher" element={
        <ProtectedRoute allowedRoles={['teacher']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="courses" element={<CourseList />} />
        <Route path="create-course" element={<CourseForm />} />
        <Route path="edit-course/:id" element={<CourseForm />} />
        <Route path="course/:id/content" element={<CourseContent />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="students" element={<StudentList />} />
        <Route path="quizzes" element={<QuizList />} />
        <Route path="create-quiz" element={<CreateQuiz />} />
        {/* Add more teacher sub-routes here */}
        <Route path="*" element={<Navigate to="/teacher/courses" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
