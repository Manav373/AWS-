# Clinic Front-Desk Agent

An AI-powered front-desk assistant for clinics, built entirely on AWS services. Handles appointment booking, rescheduling, cancellations, and FAQ responses through a conversational interface.

## 🎯 Project Overview

**Problem**: Front-desk staff spend hours on repetitive tasks like booking appointments and answering common questions.

**Solution**: An AI agent that:
- Books, reschedules, and cancels appointments in natural language
- Answers clinic policy questions from a knowledge base
- Detects emergencies and escalates appropriately
- Requires explicit confirmation before making changes
- Provides separate views for patients and staff

## 🏗️ Architecture

```
React Frontend (Amplify) 
    ↓ (JWT Auth)
API Gateway + Lambda
    ↓ (Emergency Check)
Bedrock AgentCore Runtime (Strands Agents)
    ↓ (Tools & Knowledge Base)
DynamoDB + EventBridge Scheduler
```

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Auth**: Amazon Cognito (patient/staff groups)
- **API**: API Gateway HTTP API + Lambda (Python)
- **AI Agent**: Strands Agents SDK on Bedrock AgentCore Runtime
- **Model**: Amazon Nova 2 Lite (`amazon.nova-2-lite-v1:0`)
- **FAQ Search**: Bedrock Knowledge Bases (S3 source)
- **Database**: DynamoDB (8 tables, pay-per-request)
- **Reminders**: EventBridge Scheduler + Lambda
- **Infrastructure**: AWS CDK (Python)

## 📋 Requirements

- Python 3.11+ (installed: 3.11.9 ✅)
- Node.js 18+ (installed: 24.11.0 ✅)
- AWS CLI configured with credentials
- AWS CDK (installed: 2.1150.0 ✅)
- uv package manager (installed ✅)

## 🚀 Quick Start

### 1. Configure AWS Credentials

See [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) for detailed steps.

```powershell
# Option A: AWS SSO
aws configure sso
aws sso login --profile YOUR_PROFILE

# Option B: Access Keys
aws configure
# Enter: Access Key, Secret Key, us-east-1, json
```

### 2. Verify AWS Access
```powershell
aws sts get-caller-identity
```

### 3. Bootstrap CDK (First time only)
```powershell
cd cdk
cdk bootstrap aws://YOUR_ACCOUNT_ID/us-east-1
```

### 4. Update Budget Email
Edit `cdk/stack.py` line ~192:
```python
address="YOUR_EMAIL@example.com"
```

### 5. Deploy Infrastructure
```powershell
cd cdk
cdk deploy
```

Review the changes, type `y` to approve.

## ⚠️ Cost Warning

**Estimated cost for testing**: $10-50

Services used:
- DynamoDB (pay-per-request)
- Bedrock Nova Lite (~$0.06 per 1M input tokens)
- API Gateway ($1 per 1M requests)
- Lambda (free tier: 1M requests/month)
- Cognito (free tier: 50K MAUs)

**Budget alert configured at $20/month** (80% forecast threshold)

**Teardown when done**:
```powershell
cd cdk
cdk destroy
```

## 📁 Project Structure

```
├── cdk/                    # AWS Infrastructure (CDK)
│   ├── app.py             # CDK app entry point
│   ├── stack.py           # 8 DynamoDB tables, Cognito, Secrets Manager
│   └── cdk.json           # CDK configuration
├── scripts/               # Utility scripts
│   └── seed.py           # (TODO) Populate mock data
├── lambda/                # Lambda functions
│   └── api/              # (TODO) API handlers, emergency detection
├── agent/                 # Bedrock Agent
│   └── main.py           # (TODO) Strands Agent with 8 tools
├── frontend/              # React frontend
│   └── src/              # (TODO) Patient and staff interfaces
├── tests/                 # Test suites
│   ├── unit/             # (TODO) Unit tests
│   ├── integration/      # (TODO) Integration tests
│   └── agent/            # (TODO) 30+ agent conversation tests
├── IDEA.md               # Project concept
├── PRD.md                # Product requirements document
├── TRD.md                # Technical requirements document
├── SETUP_INSTRUCTIONS.md # Detailed setup guide
└── README.md             # This file
```

## 🎯 Implementation Plan (8 Tasks)

### ✅ Task 1: Project Setup and AWS Infrastructure Foundation
**Status**: COMPLETE (pending deployment)
- [x] Created CDK project structure
- [x] Defined 8 DynamoDB tables (Patients, Doctors, Slots, Appointments, PendingActions, Conversations, Escalations, Notifications)
- [x] Configured Cognito User Pool with patient/staff groups
- [x] Set up Secrets Manager for demo passwords
- [x] Configured TTL on PendingActions (10 min) and Conversations (24 hours)
- [x] Added AWS Budgets alert ($20 threshold)
- [x] CDK synthesis successful
- [ ] **PENDING**: Deploy stack (`cdk deploy`)

### 🔄 Task 2: Mock Data Seed Script
**Status**: NOT STARTED
- Create `scripts/seed.py`
- Generate 4 doctors, 6 users, ~1120 slots (14 days, weekdays, 9am-6pm)
- Store demo passwords in Secrets Manager
- Seed ~30% appointments

### 🔄 Task 3: Booking Logic and Confirmation API (No AI)
**Status**: NOT STARTED
- Implement PendingActionService
- Implement ConfirmationService with DynamoDB transactions
- Create `/actions/{id}/confirm` endpoint
- Handle race conditions and idempotency

### 🔄 Task 4: Bedrock Agent with Tools and Knowledge Base
**Status**: NOT STARTED
- Create Strands Agent with 8 tools
- Deploy to Bedrock AgentCore Runtime
- Create 5 FAQ markdown files
- Configure Knowledge Base and Guardrails

### 🔄 Task 5: Chat API with Emergency Rules
**Status**: NOT STARTED
- Emergency phrase detection (before AI)
- Create `POST /chat` endpoint
- Invoke Bedrock AgentCore Runtime
- Return structured responses

### 🔄 Task 6: Patient Frontend (React + Vite)
**Status**: NOT STARTED
- Create Vite React TypeScript app
- Implement Cognito authentication
- Build chat interface with confirmation buttons
- Display appointment list

### 🔄 Task 7: Staff Dashboard and Reminders
**Status**: NOT STARTED
- Create staff-only pages
- Implement EventBridge Scheduler for 24-hour reminders
- Build escalation resolution workflow

### 🔄 Task 8: Full Testing, Demo Script, and Documentation
**STATUS**: NOT STARTED
- Write 30+ agent conversation tests
- Run PRD demo script (6 steps)
- Verify all acceptance criteria
- Final documentation

## 🔐 Safety Features

1. **Emergency Detection**: Keyword-based detection (chest pain, can't breathe, etc.) before AI
2. **Confirmation Required**: All booking changes require explicit button press
3. **No Medical Advice**: Agent declines diagnosis, medication advice, or test interpretation
4. **Patient Isolation**: JWT-based patientId, never from user input
5. **Guardrails**: Bedrock Guardrails filter harmful content and prompt attacks
6. **Escalation**: Automatic escalation for unsupported requests or emergencies

## 📊 Success Targets (Prototype)

- ✅ 90%+ routine tasks completed correctly
- ✅ 100% emergency phrases detected
- ✅ 0 actions executed without confirmation
- ✅ 0 cross-patient data exposure
- ✅ 0 double bookings
- ✅ <8 seconds typical response time

## 🧪 Testing Strategy

- **Unit Tests**: Emergency detection, timezone conversion, validation
- **Integration Tests**: Race conditions, idempotency, reminders
- **Access Tests**: Patient isolation, staff endpoint protection
- **Agent Tests**: 30+ conversations (routine, FAQ, medical decline, prompt attacks)

## 📝 Key Decisions

1. **Two-Phase Execution**: Agent proposes → User confirms → System executes
2. **Emergency-First**: Keyword matching before AI invocation
3. **Identity as Context**: PatientId from JWT, never from request body
4. **AgentCore Runtime**: Managed deployment vs. custom FastAPI
5. **Mock-First**: All data relative to current date, no hardcoded dates

## 🤝 Contributing

This is a hackathon prototype. For production use:
- [ ] Complete HIPAA compliance review
- [ ] Add real EHR integration
- [ ] Implement proper SMS/email notifications
- [ ] Enhanced emergency detection (ML-based)
- [ ] Multi-clinic support
- [ ] Voice interface (Amazon Connect)

## 📚 Documentation

- [IDEA.md](./IDEA.md) - Original concept and problem statement
- [PRD.md](./PRD.md) - Product requirements and acceptance criteria
- [TRD.md](./TRD.md) - Technical design and build order
- [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - Detailed setup guide

## 📄 License

This is a prototype for educational and demonstration purposes.

## ⚙️ Current Environment

- **OS**: Windows (D:\ drive)
- **Python**: 3.11.9
- **Node.js**: 24.11.0
- **AWS CDK**: 2.1150.0
- **Package Manager**: uv 0.13.14
- **Region**: us-east-1 (N. Virginia)
- **Timezone**: America/New_York

---

**Next Step**: Configure AWS credentials and run `cdk deploy` to create the infrastructure.

See [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) for detailed next steps.
