# 🎬 WatchNext — Movie Recommendation System

**Discover movies you'll love.**

WatchNext is a full-stack movie recommendation application that helps users discover movies through personalized recommendations. It combines a React-based frontend with a Python-powered recommendation engine to provide movie discovery, search, and intelligent recommendations.

The project explores two fundamental approaches to recommendation systems: **Content-Based Filtering** and **Collaborative Filtering**, demonstrating how machine learning techniques can be applied to improve personalized content discovery.

🌐 **Live Demo:** [WatchNext](https://movie-recommendation-system-topaz.vercel.app/)

---

## ✨ Key Features

- **Movie Discovery:** Browse and explore available movies.
- **Movie Search:** Find movies based on user search queries.
- **Personalized Recommendations:** Discover movies based on recommendation algorithms.
- **Content-Based Filtering:** Recommend movies based on similarities in their content and characteristics.
- **Collaborative Filtering:** Explore recommendations based on user preferences and interactions.
- **Full-Stack Architecture:** React frontend integrated with a Python FastAPI backend.

---

## 🧠 Recommendation System

WatchNext explores two major approaches to building recommendation systems.

### 1. Content-Based Filtering

Content-based filtering recommends movies by identifying similarities between their attributes.

For example, if a user likes science-fiction movies, the system can recommend other movies with similar genres, descriptions, or characteristics.

**How it works:**

1. Extract relevant movie features.
2. Transform movie attributes into numerical representations.
3. Calculate similarities between movies.
4. Recommend movies with the highest similarity to the selected movie.

### 2. Collaborative Filtering

Collaborative filtering generates recommendations by identifying patterns in user preferences and interactions.

For example, if multiple users enjoy similar movies, the system can recommend movies that other users with similar preferences have enjoyed.

**How it works:**

1. Analyze available user-movie interactions.
2. Identify similarities in user preferences or movie interactions.
3. Generate recommendations based on those patterns.
4. Return relevant movie suggestions.

---

## 🛠️ Tech Stack

| Category         | Technologies                                    |
| ---------------- | ----------------------------------------------- |
| Frontend         | React, Vite                                     |
| HTTP Client      | Axios                                           |
| Backend          | Python, FastAPI                                 |
| Data Processing  | Pandas, NumPy                                   |
| Machine Learning | Scikit-learn                                    |
| Generative AI    | Google Gemini                                   |
| RAG              | Vector Database, Retrieval-Augmented Generation |
| Voice AI         | Vapi                                            |
| Authentication   | JWT                                             |
| Deployment       | Vercel (Frontend), Render (Backend)             |

---

## 🏗️ Project Architecture

The application follows a client-server architecture, separating the user interface from the recommendation engine.

```text
                 ┌──────────────────────┐
                 │      User            │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   React Frontend     │
                 │                      │
                 │  Movie Discovery     │
                 │  Search Interface    │
                 │  Recommendations     │
                 └──────────┬───────────┘
                            │
                       HTTP Requests
                         (Axios)
                            │
                            ▼
                 ┌──────────────────────┐
                 │    FastAPI Backend   │
                 │                      │
                 │    API Endpoints     │
                 │    Request Handling  │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │ Recommendation Engine│
                 │                      │
                 │ Content-Based        │
                 │ Collaborative        │
                 │ Filtering            │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Recommendation    │
                 │       Results        │
                 └──────────────────────┘
```

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Python 3.9+
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd movie-recommendation-system
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

**Windows:**

```bash
venv\Scripts\activate
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server using your actual application entry point:

```bash
uvicorn main:app --reload
```

The API documentation should be available at:

```text
http://127.0.0.1:8000/docs
```

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the backend API URL using the environment variable expected by your application.

For example, if your Axios configuration uses `VITE_API_URL`, create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 🔌 API Documentation

The backend uses FastAPI to expose endpoints for movie discovery and recommendation functionality.

The interactive API documentation can be accessed through:

```text
http://127.0.0.1:8000/docs
```

Refer to the FastAPI documentation for the available endpoints, request parameters, and response formats.

---

## 📚 Concepts Explored

This project provides practical exposure to:

### Machine Learning

- Recommendation Systems
- Content-Based Filtering
- Collaborative Filtering
- Feature Extraction and Representation
- Similarity-Based Recommendations

### Generative AI

- Large Language Models (LLMs)
- Retrieval-Augmented Generation (RAG)
- Vector Search and Information Retrieval
- Context-Aware Response Generation
- Gemini API Integration

### Voice AI

- Voice-Based Conversational Interfaces
- Vapi Integration
- Backend Integration for Voice Assistants

### Software Engineering

- Full-Stack Application Development
- JWT Authentication
- REST API Development with FastAPI
- Frontend and Backend Integration
- Application Deployment

---

## 🎯 Project Objectives

The primary objectives of this project are to:

- Understand the fundamentals of recommendation systems.
- Explore different approaches to personalized recommendations.
- Apply machine learning concepts to a practical application.
- Build and integrate a Python-based recommendation engine with a React frontend.
- Gain experience developing and deploying a full-stack machine learning application.

---

## 👩‍💻 Author

**Sonu Thapa Magar**

Frontend Developer | Exploring Artificial Intelligence and Machine Learning

- GitHub: [SonuThapaMagar](https://github.com/SonuThapaMagar)
- Portfolio: [Personal Portfolio](https://sonuthapamagar.com/)

---

_Built as a practical exploration of full-stack development and machine learning-powered recommendation systems._
