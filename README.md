# Decision Fatigue Reducer

The Decision Fatigue Reducer is an AI-enhanced web application designed to help users make quick decisions when they feel stuck. Leveraging AI capabilities, the app provides personalized recommendations based on user preferences and past behavior, aiming to reduce decision fatigue and enhance decision-making efficiency.

## Project Overview

- **User Authentication & Profiles**: Users can log in using email, Google, or Apple Sign-In via Supabase Auth. Each user has a profile that stores preferences and past decisions, with multi-device sync.
- **Decision Categories**: Users can choose from seven core decision categories, each adapting based on user behavior.
- **AI-Powered Recommendations**: The app integrates with OpenRouter to provide dynamic AI-driven suggestions.
- **Real-Time Feedback Loop**: User selections are logged to refine future recommendations.

## Tech Stack

- **Frontend**: 
  - **React**: For building a responsive and interactive user interface.
  - **Tailwind CSS**: For styling and creating a clean, mobile-like experience.
  - **React Router**: For navigation and routing.
  - **React Icons**: For consistent iconography.

- **State Management**: 
  - **Zustand**: For managing global state in a simple and scalable way.

- **Backend**: 
  - **Express**: For handling API requests and server-side logic.
  - **Supabase**: For authentication, database management, and real-time data handling.
  - **Node-Fetch**: For making HTTP requests to the OpenRouter API.

- **AI Integration**: 
  - **OpenRouter**: Provides AI-driven recommendations using the OpenAI-compatible API.

- **Hosting**: 
  - **Vercel**: For deploying the frontend and serverless functions.
  - **Supabase**: For managing backend services.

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

## Development Setup

### Prerequisites

- **Node.js and npm**: Ensure you have Node.js and npm installed on your machine.
- **Supabase Account**: Create a Supabase account for backend services.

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

4. **Environment Variables**:
   - Create a `.env` file in the root directory.
   - Add your Supabase and OpenRouter API keys:
     ```
     SUPABASE_URL=your_supabase_url
     SUPABASE_ANON_KEY=your_supabase_anon_key
     OPENROUTER_API_KEY=your_openrouter_api_key
     ```

5. **Run the app**:
   - **Development**: 
     ```bash
     npm run dev
     ```
   - **Build**:
     ```bash
     npm run build
     ```
   - **Preview**:
     ```bash
     npm run serve
     ```

6. **Run the Node.js Server**:
   - Start the server to handle API requests:
     ```bash
     node server.js
     ```

## Deployment

### Deploying to Vercel

1. **Connect to Vercel**:
   - Push your code to a GitHub repository.
   - Connect your repository to Vercel.

2. **Environment Variables**:
   - Set up environment variables in Vercel for `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `OPENROUTER_API_KEY`.

3. **Deploy**:
   - Vercel will automatically deploy your project when you push changes to the connected GitHub repository.

## API Endpoints

- **User Authentication & Profile Management**
  - `POST /auth/signup`: Creates a new user account.
  - `POST /auth/login`: Handles user authentication.
  - `GET /user/preferences`: Retrieves stored preferences.
  - `POST /user/preferences`: Updates user preferences.

- **Decision-Making & Recommendations**
  - `POST /api/chat`: Sends a user message to the OpenRouter API and returns an AI-generated response.

## Data Flow & Use Cases

- **User Interaction**: Users interact with the app through a clean and intuitive UI, selecting categories and receiving AI-driven suggestions.
- **AI Integration**: The app sends user queries to the OpenRouter API, which processes the input and returns a recommendation.
- **Feedback Loop**: User selections are logged and used to refine future recommendations, creating a personalized experience.

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License.

## Supabase Setup

1. **Create a Supabase Project**: Log in to Supabase and create a new project. Note the API URL and `anon` key.
2. **Configure Authentication**: Enable only email sign-in method.
3. **Integrate with React**: Use the Supabase client in your React app to handle email authentication.

## Contact

For any questions or support, please contact [Your Name] at [your-email@example.com].
