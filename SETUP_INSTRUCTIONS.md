# Setup Instructions - Clinic Front-Desk Agent

## Current Status
✅ Project structure created
✅ CDK infrastructure code written (8 DynamoDB tables, Cognito, Secrets Manager)
✅ CDK synthesis successful
✅ Python 3.11.9 installed
✅ Node.js 24.11.0 installed
✅ AWS CDK 2.1150.0 installed  
✅ uv package manager installed

## ⚠️ NEXT STEPS BEFORE DEPLOYMENT

### 1. Configure AWS CLI Credentials

You need to configure your AWS access credentials before deploying. Choose one of these methods:

#### Option A: AWS SSO (Recommended if you use AWS Organizations)
```powershell
# Install AWS CLI v2 (if the previous installation had issues, try downloading manually)
# Download from: https://awscli.amazonaws.com/AWSCLIV2.msi

# Configure SSO
aws configure sso

# Start session
aws sso login --profile YOUR_PROFILE_NAME
```

#### Option B: IAM User Access Keys
```powershell
# Configure with access keys
aws configure

# You'll be prompted for:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region: us-east-1
# - Default output format: json
```

#### Option C: Temporary Credentials (For testing)
```powershell
# Set environment variables manually
$env:AWS_ACCESS_KEY_ID="YOUR_ACCESS_KEY"
$env:AWS_SECRET_ACCESS_KEY="YOUR_SECRET_KEY"
$env:AWS_SESSION_TOKEN="YOUR_SESSION_TOKEN"  # If using temporary credentials
$env:AWS_REGION="us-east-1"
```

### 2. Verify AWS Access
```powershell
# Test AWS connection
aws sts get-caller-identity

# This should return your AWS account ID and user/role
```

### 3. Bootstrap CDK (First time only)
```powershell
cd "d:\Hackathons\aws hackathon\cdk"
cdk bootstrap aws://YOUR_ACCOUNT_ID/us-east-1
```

### 4. Update Budget Email
Before deploying, update the budget alert email in `cdk/stack.py`:
- Find line: `address="REPLACE_WITH_YOUR_EMAIL@example.com"`
- Replace with your actual email address

### 5. Deploy Infrastructure
```powershell
cd "d:\Hackathons\aws hackathon\cdk"
cdk deploy

# Review the changes and type 'y' to approve
```

## ⚠️ COST WARNING

This prototype uses AWS services that incur charges:
- **DynamoDB**: Pay-per-request pricing (~$1.25 per million requests)
- **Cognito**: Free tier: 50,000 MAUs, then $0.0055/MAU
- **Bedrock**: Model invocation costs (Nova Lite: ~$0.06 per million input tokens)
- **API Gateway**: $1.00 per million requests
- **Lambda**: Free tier: 1M requests/month, then $0.20 per 1M
- **EventBridge Scheduler**: $1.00 per million invocations

**Estimated cost for testing**: $10-50
**Budget alert configured at**: $20/month

### To minimize costs:
1. Delete resources when not in use: `cdk destroy`
2. Use mock data only (no real traffic)
3. Test efficiently, avoid unnecessary API calls
4. Set up AWS Budgets alert (included in CDK stack)

## Project Structure
```
d:\Hackathons\aws hackathon\
├── cdk/                    # AWS CDK infrastructure
│   ├── app.py             # CDK app entry point
│   ├── stack.py           # Infrastructure definitions
│   ├── cdk.json           # CDK configuration
│   └── requirements.txt   # Python dependencies
├── scripts/               # Utility scripts (seed data)
├── lambda/                # Lambda function code
├── agent/                 # Bedrock agent code
├── frontend/              # React frontend
├── tests/                 # Test files
├── IDEA.md               # Project concept
├── PRD.md                # Product requirements
├── TRD.md                # Technical requirements
└── SETUP_INSTRUCTIONS.md # This file
```

## What Was Created

### DynamoDB Tables
- **ClinicPatients**: Patient information
- **ClinicDoctors**: Doctor information
- **ClinicSlots**: Available appointment slots
- **ClinicAppointments**: Booked appointments
- **ClinicPendingActions**: Pending confirmations (10-min TTL)
- **ClinicConversations**: Chat history (24-hour TTL)
- **ClinicEscalations**: Staff tickets
- **ClinicNotifications**: Simulated reminders

### Cognito
- **User Pool**: ClinicFrontDeskUsers
- **Groups**: `patient` and `staff`
- **Client**: Frontend application client

### Other Resources
- **Secrets Manager**: Demo passwords storage
- **Budget Alert**: $20/month threshold (80% forecast)

## Next Task: Mock Data Seed Script

Once deployed, the next step is to create a seed script that populates the DynamoDB tables with:
- 4 doctors (General, Dermatology, Physiotherapy, Nutrition)
- 5 patients + 1 staff user
- Appointment slots for the next 14 days
- ~30% of slots pre-booked

## Troubleshooting

### AWS CLI Installation Issues
If you encountered errors installing AWS CLI, try:
1. Manual download: https://awscli.amazonaws.com/AWSCLIV2.msi
2. Run the MSI installer
3. Restart PowerShell
4. Test: `aws --version`

### CDK Bootstrap Fails
- Ensure you have administrator permissions in your AWS account
- Check that you're using the correct region: `us-east-1`
- Verify your AWS credentials are working: `aws sts get-caller-identity`

### Python Package Installation Slow
This is normal for the first installation of aws-cdk-lib (62MB package). Subsequent runs will be faster.

## Ready to Continue?

Once you have:
1. ✅ AWS credentials configured
2. ✅ Verified AWS access with `aws sts get-caller-identity`
3. ✅ Bootstrapped CDK (if first time)
4. ✅ Updated budget email in `cdk/stack.py`

Then run:
```powershell
cd "d:\Hackathons\aws hackathon\cdk"
cdk deploy
```

After successful deployment, we'll move to **Task 2: Mock Data Seed Script**.
