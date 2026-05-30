# 🚀 ResumePilot AI - Professional Career Suite

ResumePilot is a state-of-the-art career management platform designed to help users land their dream jobs. It combines AI-powered document generation with sophisticated tracking tools and a robust administrative backend.


## ✨ Core Features

### 🛠️ AI Resume Builder
- **Dynamic Templates**: Beautifully designed, recruiter-tested resume layouts.
- **AI Suggestions**: Real-time content optimization powered by Google Gemini AI.
- **Export to PDF**: High-fidelity PDF generation using `jspdf` and `html2canvas`.

### 📝 Cover Letter Generator
- **Auto-Tailoring**: Instantly generate professional cover letters tailored to specific job descriptions.
- **Tone Control**: Adjust the professional tone of your letters with one click.

### 📊 Intelligent Job Tracker
- **Kanban Pipeline**: Track applications from "Applied" to "Interview" and "Offer".
- **Application History**: Keep all job links, dates, and notes in one centralized location.

### 🛡️ Advanced Admin Portal
- **Dashboard Stats**: Real-time monitoring of user growth, resume generation, and system health.
- **User Management**: Easily upgrade users to 'Pro', restrict/unrestrict accounts, and manage registrations.
- **Security**: Granular access control for administrative tasks.

## 💻 Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, GSAP, Lucide Icons.
- **Backend**: Node.js, Express, Mongoose.
- **Database**: MongoDB Atlas.
- **AI Integration**: Google Gemini API.
- **Authentication**: JWT, Google OAuth 2.0.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas Account
- Google Gemini API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/ResumePilot-AI.git
   cd ResumePilot-AI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=3000
   MONGO_URI="mongodb+srv://nimrahshahid744_db_user:f16wqFmHOdqdS4YP@cluster0.86ihpid.mongodb.net/?appName=Cluster0"
   JWT_SECRET="nimrah_super_secure_2026"
   GEMINI_API_KEY="your_gemini_api_key"
   GOOGLE_CLIENT_ID="623540221648-r4ac8s5kesafv8c2lj02n8f1071i7ski.apps.googleusercontent.com"
   EMAIL_VERIFICATION_REQUIRED=true
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-email-app-password
   EMAIL_FROM="ATS Align <no-reply@yourdomain.com>"
   ```

   > If you use Gmail, enable 2-step verification and create an App Password. Use that App Password for `SMTP_PASS`; do not use your normal Gmail password.
   >
   > For production, use a dedicated mail-sending service such as SendGrid, Mailgun, or SMTP2GO.

4. **Initialize Admin Account (Optional):**
   ```bash
   npm run create-admin
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

## 🔐 Administrative Access
To access the Admin Portal, ensure your user role is set to `admin` in the database or use the provided script. The portal is located at `/admin`.

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
Built with ❤️ for career excellence.
