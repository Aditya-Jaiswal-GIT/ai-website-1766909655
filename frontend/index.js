```jsx
// src/index.css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom styles not directly covered by Tailwind, if any, or overrides */
body {
  font-family: 'Inter', sans-serif;
}
```

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

```jsx
// src/components/CourseCard.js
import React from 'react';
import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => {
  return (
    <Link to={`/courses/${course.id}`} className="block">
      <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden">
        <img
          src={course.image_url || "https://via.placeholder.com/400x200?text=Course+Image"}
          alt={course.title}
          className="w-full h-48 object-cover"
        />
        <div className="p-4">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">{course.title}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{course.description}</p>
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>Instructor: {course.instructor}</span>
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {course.lessons ? course.lessons.length : 0} Lessons
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
```

```jsx
// src/pages/HomePage.js
import React, { useEffect, useState } from 'react';
import CourseCard from '../components/CourseCard';

const HomePage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/courses');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCourses(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8 bg-red-100 text-red-700 rounded-lg mx-auto max-w-lg mt-10">
        <h2 className="text-2xl font-bold mb-4">Error loading courses:</h2>
        <p>{error}</p>
        <p className="mt-2">Please ensure the backend server is running.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-extrabold text-gray-900 text-center mb-10">Our Courses</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
      {courses.length === 0 && (
        <p className="text-center text-gray-600 text-lg mt-10">No courses available at the moment. Please check back later!</p>
      )}
    </div>
  );
};

export default HomePage;
```

```jsx
// src/pages/CourseDetailPage.js
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const CourseDetailPage = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/courses/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCourse(data);
        if (data.lessons && data.lessons.length > 0) {
          setActiveLesson(data.lessons[0]); // Set first lesson as active by default
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8 bg-red-100 text-red-700 rounded-lg mx-auto max-w-lg mt-10">
        <h2 className="text-2xl font-bold mb-4">Error loading course:</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center p-8 bg-yellow-100 text-yellow-700 rounded-lg mx-auto max-w-lg mt-10">
        <h2 className="text-2xl font-bold mb-4">Course Not Found</h2>
        <p>The course you are looking for does not exist.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{course.title}</h1>
        <p className="text-lg text-gray-700 mb-4">{course.description}</p>
        <p className="text-md text-gray-600 mb-6">
          <strong>Instructor:</strong> {course.instructor}
        </p>
        {course.image_url && (
          <img
            src={course.image_url}
            alt={course.title}
            className="w-full h-64 object-cover rounded-md mb-6"
          />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lesson List Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Lessons</h2>
          <ul className="space-y-2">
            {course.lessons && course.lessons.length > 0 ? (
              course.lessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className={`cursor-pointer p-3 rounded-md transition-colors duration-200
                    ${activeLesson && activeLesson.id === lesson.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                    }`}
                  onClick={() => setActiveLesson(lesson)}
                >
                  <span className="font-medium">{lesson.title}</span>
                </li>
              ))
            ) : (
              <p className="text-gray-600">No lessons available for this course yet.</p>
            )}
          </ul>
        </div>

        {/* Active Lesson Content */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          {activeLesson ? (
            <>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{activeLesson.title}</h2>
              {activeLesson.video_url && (
                <div className="aspect-w-16 aspect-h-9 mb-6">
                  <iframe
                    className="w-full h-full rounded-md shadow-inner"
                    src={activeLesson.video_url}
                    title={activeLesson.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              )}
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{activeLesson.content}</p>
            </>
          ) : (
            <div className="text-center py-10 text-gray-600">
              <p className="text-xl">Select a lesson from the left to start learning!</p>
              <p className="text-sm mt-2">If no lessons are listed, this course might not have content yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
```

```jsx
// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CourseDetailPage from './pages/CourseDetailPage';

function App() {
  return (
    <Router>
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 shadow-lg sticky top-0 z-10">
        <nav className="container mx-auto flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold hover:text-blue-100 transition duration-300">
            EduPlatform
          </Link>
          <ul className="flex space-x-6">
            <li>
              <Link to="/" className="hover:text-blue-100 transition duration-300">
                Courses
              </Link>
            </li>
            <li>
              <a href="#" className="hover:text-blue-100 transition duration-300">
                About
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-blue-100 transition duration-300">
                Contact
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          {/* Add more routes here if needed, e.g., /about, /contact */}
        </Routes>
      </main>

      <footer className="bg-gray-800 text-white p-6 text-center mt-12">
        <div className="container mx-auto">
          <p>&copy; {new Date().getFullYear()} EduPlatform. All rights reserved.</p>
          <p className="text-sm mt-2">Built with React, Tailwind CSS, and Flask.</p>
        </div>
      </footer>
    </Router>
  );
}

export default App;
```

```jsx
// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Make sure this imports Tailwind CSS
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```