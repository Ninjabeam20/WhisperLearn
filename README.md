# WhisperLearn - Secure Authentication Platform

WhisperLearn is a responsive, full-stack MERN-monolithic application featuring a modern, high-contrast dark theme with dim purple accents. It implements a robust dual-authentication system combining local email/password security with Google OAuth 2.0.

## ✨ Key Features

*   **Premium UI/UX:** A sleek "dim purple" and deep black aesthetic with a smooth slide-down entrance animation.
*   **MVVM Architecture:** Cleanly separated concerns using Models (Mongoose), Views (Handlebars), and View-Models/Controllers (Express/Passport).
*   **Dual Authentication:**
    *   **Local Strategy:** Uses Node's native `crypto` library for secure salting and PBKDF2 hashing.
    *   **Social Strategy:** Google OAuth 2.0 integration via Passport.js.
*   **Fully Responsive:** Optimized for desktop and mobile browsers.
*   **Dynamic UI Toggling:** Seamlessly switch between Sign Up and Login modes within a single view.

## 🛠️ Tech Stack

*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB (via Mongoose ODM)
*   **Templating:** Handlebars (HBS)
*   **Authentication:** Passport.js, Crypto (PBKDF2)
*   **Styling:** CSS3 (Custom variables, Flexbox, Keyframe Animations)

## 📁 Project Structure

```text
whisperlearn/
├── models/             # Database Schemas (User.js)
├── public/
│   ├── css/            # Dim purple & Dark theme styles
│   └── js/             # Client-side UI logic & animations
├── routes/             # Auth & OAuth route handlers
├── views/
│   ├── layouts/        # Handlebars main skeleton
│   └── auth.hbs        # Login/Signup card template
├── .env                # Secret environment variables (ignored by git)
├── .gitignore          # Prevents sensitive data uploads
├── app.js              # Entry point & Server configuration
└── package.json        # Project dependencies


Getting Started
1. Prerequisites
Node.js installed
MongoDB installed and running locally
Google Cloud Console credentials (Client ID & Secret)
2. Installation
code
Bash
git clone https://github.com/YOUR_USERNAME/whisperlearn.git
cd whisperlearn
npm install
3. Environment Setup
Create a .env file in the root directory and add your credentials:
code
Env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/whisperlearn
SESSION_SECRET=your_random_session_secret
GOOGLE_CLIENT_ID=your_google_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_secret
4. Running the App
code
Bash
node app.js
The application will be available at http://localhost:3000.
🔒 Security Implementation
Local Password Security
WhisperLearn does not store plain-text passwords. When a user signs up via email:
A unique 16-byte Salt is generated.
The password is hashed using the PBKDF2 algorithm with 1,000 iterations and a SHA-512 digest.
The final hash and salt are stored in MongoDB for later verification.
OAuth 2.0
Social login is handled via Google's secure servers. WhisperLearn only requests the user's email and profile information to create a linked account, ensuring user passwords never touch our server.