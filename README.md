# Decision Fatigue Reducer

The Decision Fatigue Reducer is a lightweight, AI-ready web app designed to help users make quick decisions when they feel stuck. The app provides personalized recommendations based on user preferences and past behavior, with the potential for AI integration to enhance decision-making capabilities.

## Project Overview

- **User Authentication & Profiles**: Users can log in using email, Google, or Apple Sign-In via Supabase Auth. Each user has a profile that stores preferences and past decisions, with multi-device sync.
- **Decision Categories**: Users can choose from seven core decision categories, each adapting based on user behavior.
- **Recommendation System**: The app uses a simple weighted scoring system to adjust future recommendations based on user choices.
- **AI Integration**: Future enhancements will include AI to analyze behavior trends and suggest more dynamic recommendations.

## Tech Stack

- **Frontend**: React with Tailwind CSS or Material UI for a clean, mobile-like experience.
- **State Management**: React Context or Zustand.
- **Backend**: Supabase for server, authentication, and PostgreSQL database.
- **Hosting**: Vercel for frontend and Supabase for backend.

## Features

1. **User Authentication & Profile Management**
   - Sign up and log in with email, Google, or Apple.
   - Retrieve and update user preferences.

2. **Decision-Making & Recommendations**
   - Get personalized suggestions for various categories.
   - Log user selections for smarter future recommendations.

3. **UI/UX Flow**
   - Landing page with a "Stuck? Let's Decide" button.
   - Category selection and decision interface.
   - Learning and feedback loop to adjust recommendations.

## API Endpoints

- **User Authentication & Profile Management**
  - `POST /auth/signup`: Creates a new user account.
  - `POST /auth/login`: Handles user authentication.
  - `GET /user/preferences`: Retrieves stored preferences.
  - `POST /user/preferences`: Updates user preferences.

- **Decision-Making & Recommendations**
  - `GET /recommendation?category=food`: Returns a personalized food suggestion.
  - `GET /recommendation?category=entertainment`: Suggests an entertainment option.
  - `GET /recommendation?category=yesno`: Returns a binary decision ("Yes" or "No").
  - `POST /feedback`: Logs user selections for smarter future recommendations.

## Getting Started

### Prerequisites

- Node.js and npm installed on your machine.
- A Supabase account for backend services.

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/decision-fatigue-reducer.git
   cd decision-fatigue-reducer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Supabase**:
   - Create a new project on Supabase.
   - Set up authentication and database tables as per the project requirements.

4. **Run the app**:
   ```bash
   npm start
   ```

5. **Deploy**:
   - Frontend: Deploy to Vercel.
   - Backend: Managed via Supabase.

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License.

## Supabase Setup

1. **Create a Supabase Project**: Log in to Supabase and create a new project. Note the API URL and `anon` key.
2. **Configure Authentication**: Enable only email sign-in method.
3. **Integrate with React**: Use the Supabase client in your React app to handle email authentication.
