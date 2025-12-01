# Cloud Voyage

![Cloud Voyage](https://your-image-link.com/banner.png)  
_A cloud-based AI-powered travel planning platform_

## 🚀 Overview
Cloud Voyage is a **Next.js** and **Google Gemini AI**-powered application designed to help users plan trips efficiently. The platform leverages AI to provide personalized travel suggestions, itineraries, and recommendations based on user preferences.

## ✨ Features
- 🌍 AI-powered trip planning
- 🏨 Personalized travel recommendations
- 📍 Dynamic itinerary generation
- 🔍 Search destinations with AI insights
- ⚡ Built with **Next.js, TypeScript, and MongoDB**

## 🛠️ Tech Stack
- **Frontend:** Next.js 15, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Google Gemini AI
- **Database:** MongoDB
- **Hosting:** Vercel

## 📸 Screenshots
![Screenshot 1](https://your-image-link.com/screenshot1.png)  
![Screenshot 2](https://your-image-link.com/screenshot2.png)  

## 🎯 Setup Instructions
### Prerequisites
- Node.js >= 18
- PNPM installed (`npm install -g pnpm`)
- MongoDB setup

### Installation
```sh
# Clone the repository
git clone https://github.com/sarthakvitmal/cloud-voyage.git
cd cloud-voyage

# Install dependencies
pnpm install

# Create an .env file and add the following:
GEMINI_API_KEY=your_google_gemini_api_key
MONGODB_URI=your_mongodb_connection_string
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Start the development server
pnpm run dev
```

## 🚀 Deployment
To deploy on **Vercel**, run:
```sh
vercel --prod
```
Ensure `vercel.json` includes:
```json
{
  "functions": {
    "api/auth/plan-trip": {
      "maxDuration": 30
    }
  }
}
```

## 🛠️ API Routes
### **POST /api/auth/plan-trip**
- **Request:**
  ```json
  {
    "prompt": "Plan a trip to Goa"
  }
  ```
- **Response:**
  ```json
  {
    "reply": "Here's a 5-day itinerary for Goa..."
  }
  ```

## 🐛 Troubleshooting
### **Common Issues & Fixes**
- **504 Gateway Timeout**: Increase function execution time in `vercel.json`
- **CORS Issues**: Ensure API calls are made from the same origin
- **Deployment Fails**: Run `vercel logs cloud-voyage --prod` for debugging

## 🎯 Roadmap
- [ ] User authentication & profiles
- [ ] Multi-language support
- [ ] Budget-based trip planning
- [ ] AI-enhanced travel insights

## 🤝 Contribution
We welcome contributions! Feel free to fork the repo, open issues, or submit pull requests.

## 📜 License
MIT License

## 📬 Contact
- **GitHub:** [sarthakvitmal](https://github.com/sarthakvitmal)
- **LinkedIn:** [Sarthak Vitmal](https://www.linkedin.com/in/sarthakvitmal)
- **Email:** sarthakvitmal@example.com




