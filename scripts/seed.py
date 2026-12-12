#!/usr/bin/env python3
"""
Seed script for Clinic Front-Desk Agent
Populates DynamoDB tables with mock data for testing.

Usage:
    python seed.py              # Seed with mock data
    python seed.py --clear      # Clear existing data first
"""

import argparse
import json
import secrets
import sys
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any
import boto3
from botocore.exceptions import ClientError


# AWS Configuration
REGION = "us-east-1"
TIMEZONE = "America/New_York"

# Table names (must match CDK stack outputs)
TABLES = {
    "patients": "ClinicPatients",
    "doctors": "ClinicDoctors",
    "slots": "ClinicSlots",
    "appointments": "ClinicAppointments",
    "pending_actions": "ClinicPendingActions",
    "conversations": "ClinicConversations",
    "escalations": "ClinicEscalations",
    "notifications": "ClinicNotifications",
}

# Secrets Manager
SECRETS_NAME = "clinic-demo-passwords"

# Mock Data
DOCTORS_DATA = [
    {
        "doctorId": "doc-001",
        "name": "Dr. Test Mehta",
        "specialty": "General Medicine",
        "email": "mehta@demowellness.local",
    },
    {
        "doctorId": "doc-002",
        "name": "Dr. Test Rao",
        "specialty": "Dermatology",
        "email": "rao@demowellness.local",
    },
    {
        "doctorId": "doc-003",
        "name": "Dr. Test Lee",
        "specialty": "Physiotherapy",
        "email": "lee@demowellness.local",
    },
    {
        "doctorId": "doc-004",
        "name": "Dr. Test Khan",
        "specialty": "Nutrition",
        "email": "khan@demowellness.local",
    },
]

PATIENTS_DATA = [
    {
        "patientId": "pat-001",
        "name": "Test Patient One",
        "email": "patient1@example.com",
        "phone": "+1-202-555-0101",
    },
    {
        "patientId": "pat-002",
        "name": "Test Patient Two",
        "email": "patient2@example.com",
        "phone": "+1-202-555-0102",
    },
    {
        "patientId": "pat-003",
        "name": "Test Patient Three",
        "email": "patient3@example.com",
        "phone": "+1-202-555-0103",
    },
    {
        "patientId": "pat-004",
        "name": "Test Patient Four",
        "email": "patient4@example.com",
        "phone": "+1-202-555-0104",
    },
    {
        "patientId": "pat-005",
        "name": "Test Patient Five",
        "email": "patient5@example.com",
        "phone": "+1-202-555-0105",
    },
]

STAFF_DATA = {
    "patientId": "staff-001",  # Using same table structure
    "name": "Test Staff User",
    "email": "staff@demowellness.local",
    "phone": "+1-202-555-0199",
    "role": "staff",
}


class ClinicSeeder:
    def __init__(self, region: str = REGION):
        """Initialize AWS clients."""
        self.dynamodb = boto3.resource("dynamodb", region_name=region)
        self.secrets_manager = boto3.client("secretsmanager", region_name=region)
        self.cognito = boto3.client("cognito-idp", region_name=region)
        self.region = region
        self.user_pool_id = None
        self.passwords = {}

    def get_user_pool_id(self) -> str:
        """Get Cognito User Pool ID from CloudFormation outputs."""
        try:
            cf = boto3.client("cloudformation", region_name=self.region)
            response = cf.describe_stacks(StackName="ClinicFrontDeskStack")
            outputs = response["Stacks"][0]["Outputs"]
            for output in outputs:
                if output["OutputKey"] == "UserPoolId":
                    return output["OutputValue"]
            raise ValueError("UserPoolId not found in stack outputs")
        except Exception as e:
            print(f"⚠️  Warning: Could not get User Pool ID: {e}")
            print("    Skipping Cognito user creation. Run seed again after CDK deploy.")
            return None

    def generate_password(self) -> str:
        """Generate a secure random password."""
        # At least 8 chars, with uppercase, lowercase, and digits
        return f"Demo{secrets.token_urlsafe(8)}1!"

    def clear_table(self, table_name: str):
        """Clear all items from a DynamoDB table."""
        table = self.dynamodb.Table(table_name)
        
        try:
            # Get table key schema
            key_schema = table.key_schema
            keys = [key["AttributeName"] for key in key_schema]
            
            # Scan and delete
            response = table.scan(ProjectionExpression=",".join(keys))
            items = response.get("Items", [])
            
            if not items:
                print(f"  ✓ {table_name} is already empty")
                return
            
            # Batch delete
            with table.batch_writer() as batch:
                for item in items:
                    key = {k: item[k] for k in keys}
                    batch.delete_item(Key=key)
            
            print(f"  ✓ Cleared {len(items)} items from {table_name}")
        
        except ClientError as e:
            if e.response["Error"]["Code"] == "ResourceNotFoundException":
                print(f"  ⚠️  Table {table_name} does not exist yet")
            else:
                raise

    def clear_all_tables(self):
        """Clear all tables."""
        print("\n🗑️  Clearing existing data...")
        for table_name in TABLES.values():
            self.clear_table(table_name)

    def seed_doctors(self):
        """Seed doctors table."""
        print("\n👨‍⚕️  Seeding doctors...")
        table = self.dynamodb.Table(TABLES["doctors"])
        
        with table.batch_writer() as batch:
            for doctor in DOCTORS_DATA:
                batch.put_item(Item=doctor)
        
        print(f"  ✓ Created {len(DOCTORS_DATA)} doctors")

    def seed_patients(self):
        """Seed patients table (includes staff user)."""
        print("\n👥 Seeding patients...")
        table = self.dynamodb.Table(TABLES["patients"])
        
        all_users = PATIENTS_DATA + [STAFF_DATA]
        
        with table.batch_writer() as batch:
            for user in all_users:
                batch.put_item(Item=user)
        
        print(f"  ✓ Created {len(PATIENTS_DATA)} patients + 1 staff user")

    def generate_slots(self) -> List[Dict[str, Any]]:
        """Generate appointment slots for the next 14 days."""
        print("\n📅 Generating appointment slots...")
        
        slots = []
        now = datetime.now(timezone.utc)
        
        # Generate for next 14 days
        for day_offset in range(14):
            date = now + timedelta(days=day_offset)
            
            # Skip weekends (Saturday=5, Sunday=6)
            if date.weekday() >= 5:
                continue
            
            # Generate slots from 9 AM to 6 PM (every 30 minutes)
            for hour in range(9, 18):  # 9 AM to 5:30 PM
                for minute in [0, 30]:
                    slot_time = date.replace(
                        hour=hour, minute=minute, second=0, microsecond=0
                    )
                    
                    # Create slot for each doctor
                    for doctor in DOCTORS_DATA:
                        slots.append({
                            "doctorId": doctor["doctorId"],
                            "startTime": slot_time.isoformat(),
                            "status": "available",
                            "durationMinutes": 30,
                        })
        
        print(f"  ✓ Generated {len(slots)} slots ({len(slots) // len(DOCTORS_DATA)} per doctor)")
        return slots

    def seed_slots_and_appointments(self):
        """Seed slots and create ~30% pre-booked appointments."""
        slots = self.generate_slots()
        
        # Seed slots
        print("\n🕐 Seeding slots...")
        slots_table = self.dynamodb.Table(TABLES["slots"])
        
        # Batch write slots (DynamoDB batch limit: 25 items)
        batch_size = 25
        for i in range(0, len(slots), batch_size):
            batch = slots[i:i + batch_size]
            with slots_table.batch_writer() as writer:
                for slot in batch:
                    writer.put_item(Item=slot)
        
        print(f"  ✓ Created {len(slots)} slots")
        
        # Create appointments (~30% of slots)
        print("\n🗓️  Creating pre-booked appointments (~30%)...")
        num_appointments = int(len(slots) * 0.3)
        appointments = []
        
        # Randomly select slots to book
        import random
        random.seed(42)  # Reproducible results
        booked_slots = random.sample(slots, num_appointments)
        
        appointments_table = self.dynamodb.Table(TABLES["appointments"])
        
        for idx, slot in enumerate(booked_slots):
            # Rotate through patients
            patient = PATIENTS_DATA[idx % len(PATIENTS_DATA)]
            appointment_id = f"appt-{idx+1:04d}"
            
            appointment = {
                "patientId": patient["patientId"],
                "appointmentId": appointment_id,
                "doctorId": slot["doctorId"],
                "startTime": slot["startTime"],
                "status": "active",
                "reason": random.choice([
                    "Regular checkup",
                    "Follow-up visit",
                    "Consultation",
                    "Routine examination",
                ]),
                "createdAt": datetime.now(timezone.utc).isoformat(),
            }
            appointments.append(appointment)
            
            # Update slot status
            slots_table.update_item(
                Key={
                    "doctorId": slot["doctorId"],
                    "startTime": slot["startTime"],
                },
                UpdateExpression="SET #status = :status, appointmentId = :apptId",
                ExpressionAttributeNames={"#status": "status"},
                ExpressionAttributeValues={
                    ":status": "booked",
                    ":apptId": appointment_id,
                },
            )
        
        # Batch write appointments
        for i in range(0, len(appointments), batch_size):
            batch = appointments[i:i + batch_size]
            with appointments_table.batch_writer() as writer:
                for appt in batch:
                    writer.put_item(Item=appt)
        
        print(f"  ✓ Created {len(appointments)} appointments")
        print(f"  ℹ️  Available slots: {len(slots) - len(appointments)}")

    def create_cognito_users(self):
        """Create Cognito users with demo passwords."""
        if not self.user_pool_id:
            self.user_pool_id = self.get_user_pool_id()
            if not self.user_pool_id:
                return
        
        print("\n🔐 Creating Cognito users...")
        
        # Create patients
        for patient in PATIENTS_DATA:
            password = self.generate_password()
            self.passwords[patient["email"]] = password
            
            try:
                self.cognito.admin_create_user(
                    UserPoolId=self.user_pool_id,
                    Username=patient["email"],
                    UserAttributes=[
                        {"Name": "email", "Value": patient["email"]},
                        {"Name": "email_verified", "Value": "true"},
                        {"Name": "given_name", "Value": patient["name"].split()[0]},
                        {"Name": "family_name", "Value": patient["name"].split()[-1]},
                    ],
                    TemporaryPassword=password,
                    MessageAction="SUPPRESS",
                )
                
                # Set permanent password
                self.cognito.admin_set_user_password(
                    UserPoolId=self.user_pool_id,
                    Username=patient["email"],
                    Password=password,
                    Permanent=True,
                )
                
                # Add to patient group
                self.cognito.admin_add_user_to_group(
                    UserPoolId=self.user_pool_id,
                    Username=patient["email"],
                    GroupName="patient",
                )
                
                print(f"  ✓ Created patient: {patient['email']}")
            
            except ClientError as e:
                if e.response["Error"]["Code"] == "UsernameExistsException":
                    print(f"  ⚠️  User {patient['email']} already exists")
                else:
                    raise
        
        # Create staff user
        staff_password = self.generate_password()
        self.passwords[STAFF_DATA["email"]] = staff_password
        
        try:
            self.cognito.admin_create_user(
                UserPoolId=self.user_pool_id,
                Username=STAFF_DATA["email"],
                UserAttributes=[
                    {"Name": "email", "Value": STAFF_DATA["email"]},
                    {"Name": "email_verified", "Value": "true"},
                    {"Name": "given_name", "Value": "Test"},
                    {"Name": "family_name", "Value": "Staff"},
                ],
                TemporaryPassword=staff_password,
                MessageAction="SUPPRESS",
            )
            
            self.cognito.admin_set_user_password(
                UserPoolId=self.user_pool_id,
                Username=STAFF_DATA["email"],
                Password=staff_password,
                Permanent=True,
            )
            
            # Add to staff group
            self.cognito.admin_add_user_to_group(
                UserPoolId=self.user_pool_id,
                Username=STAFF_DATA["email"],
                GroupName="staff",
            )
            
            print(f"  ✓ Created staff: {STAFF_DATA['email']}")
        
        except ClientError as e:
            if e.response["Error"]["Code"] == "UsernameExistsException":
                print(f"  ⚠️  User {STAFF_DATA['email']} already exists")
            else:
                raise

    def store_passwords(self):
        """Store demo passwords in Secrets Manager."""
        print("\n🔑 Storing passwords in Secrets Manager...")
        
        try:
            self.secrets_manager.update_secret(
                SecretId=SECRETS_NAME,
                SecretString=json.dumps(self.passwords, indent=2),
            )
            print(f"  ✓ Stored {len(self.passwords)} passwords")
            print(f"  ℹ️  Retrieve with: aws secretsmanager get-secret-value --secret-id {SECRETS_NAME}")
        
        except ClientError as e:
            if e.response["Error"]["Code"] == "ResourceNotFoundException":
                print(f"  ⚠️  Secret {SECRETS_NAME} not found. Run CDK deploy first.")
            else:
                raise

    def print_summary(self):
        """Print seeding summary."""
        print("\n" + "="*60)
        print("✅ SEEDING COMPLETE")
        print("="*60)
        print(f"\n📊 Summary:")
        print(f"  • Doctors: {len(DOCTORS_DATA)}")
        print(f"  • Patients: {len(PATIENTS_DATA)}")
        print(f"  • Staff: 1")
        print(f"  • Appointment slots: ~{18 * 2 * 10 * len(DOCTORS_DATA)} (14 weekdays)")
        print(f"  • Pre-booked appointments: ~30%")
        
        if self.passwords:
            print(f"\n🔐 Demo Credentials:")
            print(f"  Stored in Secrets Manager: {SECRETS_NAME}")
            print(f"\n  Quick access - Patient users:")
            for email in [p["email"] for p in PATIENTS_DATA[:2]]:
                if email in self.passwords:
                    print(f"    Email: {email}")
                    print(f"    Password: {self.passwords[email]}")
            
            if STAFF_DATA["email"] in self.passwords:
                print(f"\n  Staff user:")
                print(f"    Email: {STAFF_DATA['email']}")
                print(f"    Password: {self.passwords[STAFF_DATA['email']]}")
        
        print("\n📝 Next Steps:")
        print("  1. Test login with Cognito credentials")
        print("  2. Continue with Task 3: Booking Logic API")
        print("  3. Build the agent (Task 4)")
        print("\n" + "="*60)

    def run(self, clear_first: bool = False):
        """Run the seeding process."""
        try:
            print("🌱 Clinic Front-Desk Agent - Data Seeder")
            print(f"   Region: {self.region}")
            print(f"   Timezone: {TIMEZONE}")
            
            if clear_first:
                self.clear_all_tables()
            
            self.seed_doctors()
            self.seed_patients()
            self.seed_slots_and_appointments()
            self.create_cognito_users()
            self.store_passwords()
            self.print_summary()
            
            return 0
        
        except ClientError as e:
            error_code = e.response["Error"]["Code"]
            if error_code == "ResourceNotFoundException":
                print(f"\n❌ Error: DynamoDB tables not found.")
                print("   Please run 'cdk deploy' first to create the infrastructure.")
            else:
                print(f"\n❌ AWS Error: {error_code}")
                print(f"   {e.response['Error']['Message']}")
            return 1
        
        except Exception as e:
            print(f"\n❌ Unexpected error: {e}")
            import traceback
            traceback.print_exc()
            return 1


def main():
    """Main entry point."""
    parser = argparse.ArgumentParser(
        description="Seed Clinic Front-Desk Agent with mock data"
    )
    parser.add_argument(
        "--clear",
        action="store_true",
        help="Clear existing data before seeding",
    )
    
    args = parser.parse_args()
    
    seeder = ClinicSeeder(region=REGION)
    sys.exit(seeder.run(clear_first=args.clear))


if __name__ == "__main__":
    main()
