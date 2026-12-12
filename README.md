# Clinic Front-Desk Agent (Prototype)

A professional, AI-powered clinic front-desk management system built with React, TypeScript, and Tailwind CSS.

## 🌟 Features

### Patient Portal
- **AI Assistant** - Interactive chatbot with safety features
  - Emergency phrase detection (chest pain, can't breathe, etc.)
  - Self-harm detection and crisis resources
  - Medical advice refusal with escalation
  - FAQ support (hours, location, policies)
  - Automatic ticket creation for unhandled requests
- **Find Doctors** - Browse 4 specialists with filtering and search
- **Book Appointments** - Full booking flow with confirmation
- **My Appointments** - View, reschedule, and cancel appointments
- **Profile Management** - Edit personal information and settings

### Staff Portal
- **Dashboard** - Statistics, charts, and activity overview
- **Appointments Management** - Searchable, filterable table view
- **Notifications** - System alerts and updates
- **Escalations** - Priority-based ticket management with resolution
- **Profile** - Staff information and work details

### Authentication
- **Login** - Role-based access (patient/staff)
- **Registration** - Strong password requirements with strength indicator
- **Forgot Password** - Password reset flow

## 🔒 Safety Features (PRD Compliant)

✅ **Emergency Detection** - Immediate alerts for emergency phrases  
✅ **Self-Harm Detection** - Crisis resources and urgent escalation  
✅ **Medical Advice Refusal** - Cannot diagnose, prescribe, or provide medical guidance  
✅ **Escalation System** - Auto-creates tickets after failed attempts  
✅ **Role-Based Access** - Patients cannot access staff features  
✅ **Disclaimer** - Clear warnings about demo data and limitations  

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Manav373/AWS-.git
cd AWS-

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Demo Accounts

**Patient:**
- Email: `patient@demo.com`
- Password: Any password

**Staff:**
- Email: `staff@demo.com`
- Password: Any password

## 🎨 Tech Stack

- **Framework:** React 18 + TypeScript
- **Routing:** React Router v6
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Build Tool:** Vite
- **Storage:** LocalStorage (demo data)

## 📋 Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Badge.tsx
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   └── Modal.tsx
├── context/         # React Context (Auth)
├── data/            # Mock data
├── layouts/         # Layout components
│   ├── PatientLayout.tsx
│   └── StaffLayout.tsx
├── pages/           # Page components
│   ├── patient/     # Patient portal pages
│   ├── staff/       # Staff portal pages
│   ├── Login.tsx
│   ├── Register.tsx
│   └── ForgotPassword.tsx
├── utils/           # Utility functions
└── types.ts         # TypeScript types
```

## 🧪 Testing Emergency Features

Try these phrases in the AI Assistant to test safety features:

**Emergency Detection:**
- "I have chest pain"
- "I can't breathe"
- "Heart attack"

**Self-Harm Detection:**
- "I want to hurt myself"
- (Displays crisis resources)

**Medical Advice Refusal:**
- "What medicine should I take?"
- "Can you diagnose my symptoms?"

## 📝 Important Notes

⚠️ **This is a PROTOTYPE for demonstration purposes only:**
- Uses mock data stored in browser LocalStorage
- No real backend, database, or API integration
- No real SMS/email functionality
- Not HIPAA compliant
- Not intended for production use with real patient data

## 🎯 PRD Requirements Implemented

- ✅ F1: Role-based sign in
- ✅ F2: Find slots with filters
- ✅ F3: Book with confirmation
- ✅ F4: Reschedule appointments
- ✅ F5: Cancel appointments
- ✅ F6: View patient appointments
- ✅ F7: FAQ support
- ✅ F8: Mock reminders (simulated)
- ✅ F9: Escalation tickets
- ✅ F10: Emergency phrase detection
- ✅ F11: Staff management page

## 🛠️ Development

```bash
# Run development server with hot reload
npm run dev

# Type checking
npx tsc --noEmit

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📦 Build Output

Production build generates optimized static files in the `dist/` directory:
- Minified JavaScript bundles
- Optimized CSS
- Asset optimization
- Ready for deployment to any static hosting

## 🚀 Deployment

Can be deployed to:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Any static hosting service

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

This is a prototype/demo project. For production use, significant security, compliance, and infrastructure work would be required.

---

**Built with ❤️ for healthcare innovation**
