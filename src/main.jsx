import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { CourseProvider } from './context/CourseContext'
import { AnnouncementProvider } from './context/AnnouncementContext'
import { QuizProvider } from './context/QuizContext'
import { StudentProvider } from './context/StudentContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CourseProvider>
          <AnnouncementProvider>
            <QuizProvider>
              <StudentProvider>
                <App />
              </StudentProvider>
            </QuizProvider>
          </AnnouncementProvider>
        </CourseProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
