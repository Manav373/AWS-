# Seed Script

This directory contains utility scripts for the Clinic Front-Desk Agent.

## seed.py

Populates DynamoDB tables with mock data for testing.

### Prerequisites

1. Infrastructure must be deployed: `cd ../cdk && cdk deploy`
2. AWS credentials configured with access to DynamoDB, Cognito, and Secrets Manager

### Usage

```powershell
# Install dependencies (if not already installed)
pip install -r requirements.txt

# Run seed script
python seed.py

# Clear existing data first, then seed
python seed.py --clear
```

### What It Creates

**Doctors (4)**:
- Dr. Test Mehta (General Medicine)
- Dr. Test Rao (Dermatology)
- Dr. Test Lee (Physiotherapy)
- Dr. Test Khan (Nutrition)

**Patients (5)**:
- patient1@example.com through patient5@example.com
- Each with phone numbers +1-202-555-0101 through 0105

**Staff (1)**:
- staff@demowellness.local

**Appointment Slots**:
- Next 14 weekdays (excludes weekends)
- 9:00 AM to 5:30 PM
- 30-minute intervals
- For all 4 doctors
- **Total**: ~1,120 slots

**Pre-booked Appointments**:
- ~30% of slots randomly pre-booked
- Distributed across all 5 patients
- With realistic reasons (checkup, follow-up, consultation, etc.)

**Cognito Users**:
- All 6 users created in Cognito User Pool
- Passwords auto-generated and stored in Secrets Manager
- Patients added to `patient` group
- Staff added to `staff` group

### Retrieving Demo Passwords

```powershell
# Get all passwords
aws secretsmanager get-secret-value --secret-id clinic-demo-passwords --query SecretString --output text

# Or parse with PowerShell
aws secretsmanager get-secret-value --secret-id clinic-demo-passwords --query SecretString --output text | ConvertFrom-Json | Format-List
```

### Example Output

```
🌱 Clinic Front-Desk Agent - Data Seeder
   Region: us-east-1
   Timezone: America/New_York

👨‍⚕️  Seeding doctors...
  ✓ Created 4 doctors

👥 Seeding patients...
  ✓ Created 5 patients + 1 staff user

📅 Generating appointment slots...
  ✓ Generated 1120 slots (280 per doctor)

🕐 Seeding slots...
  ✓ Created 1120 slots

🗓️  Creating pre-booked appointments (~30%)...
  ✓ Created 336 appointments
  ℹ️  Available slots: 784

🔐 Creating Cognito users...
  ✓ Created patient: patient1@example.com
  ✓ Created patient: patient2@example.com
  ...
  ✓ Created staff: staff@demowellness.local

🔑 Storing passwords in Secrets Manager...
  ✓ Stored 6 passwords

============================================================
✅ SEEDING COMPLETE
============================================================

📊 Summary:
  • Doctors: 4
  • Patients: 5
  • Staff: 1
  • Appointment slots: ~1120 (14 weekdays)
  • Pre-booked appointments: ~30%

🔐 Demo Credentials:
  Stored in Secrets Manager: clinic-demo-passwords

  Quick access - Patient users:
    Email: patient1@example.com
    Password: DemoXXXXXXXXXXX1!

  Staff user:
    Email: staff@demowellness.local
    Password: DemoYYYYYYYYYYY1!

📝 Next Steps:
  1. Test login with Cognito credentials
  2. Continue with Task 3: Booking Logic API
  3. Build the agent (Task 4)
============================================================
```

### Troubleshooting

**"DynamoDB tables not found"**
- Run `cd ../cdk && cdk deploy` first

**"Secret not found"**
- The CDK stack creates the secret. Deploy infrastructure first.

**"AccessDenied"**
- Ensure your IAM user/role has permissions for DynamoDB, Cognito, Secrets Manager

**"UsernameExistsException"**
- Users already exist in Cognito. Use `--clear` flag or manually delete users.

### Data Reset

To completely reset the data:

```powershell
# Clear and re-seed
python seed.py --clear

# Or manually clear Cognito users (if needed)
# Then re-run seed
```

## Notes

- All data is **mock/fake** - safe for testing
- Phone numbers use reserved test range (555)
- Email domains are example.com or .local (non-routable)
- Passwords are auto-generated (8+ chars, secure)
- Times stored in UTC, displayed in America/New_York
- Reproducible: same seed=42 for random selections
