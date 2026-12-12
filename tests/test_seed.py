"""
Unit tests for seed.py
Tests data generation logic without requiring AWS infrastructure.
"""

import sys
from pathlib import Path
from datetime import datetime, timezone, timedelta

# Add scripts directory to path
sys.path.insert(0, str(Path(__file__).parent.parent / "scripts"))

import pytest


def test_slot_generation_logic():
    """Test that slot generation creates correct number of slots."""
    from seed import ClinicSeeder, DOCTORS_DATA
    
    seeder = ClinicSeeder()
    slots = seeder.generate_slots()
    
    # 14 days, skip weekends (assume ~10 weekdays)
    # 9 AM to 5:30 PM = 9 hours = 18 slots per day
    # 4 doctors
    # ~10 days * 18 slots * 4 doctors = ~720 slots minimum
    
    assert len(slots) >= 700, f"Expected at least 700 slots, got {len(slots)}"
    assert len(slots) <= 1200, f"Expected at most 1200 slots, got {len(slots)}"
    
    # Verify each slot has required fields
    for slot in slots[:5]:  # Check first 5
        assert "doctorId" in slot
        assert "startTime" in slot
        assert "status" in slot
        assert slot["status"] == "available"
        assert slot["durationMinutes"] == 30
    
    print(f"✓ Generated {len(slots)} slots")


def test_no_weekend_slots():
    """Test that no slots are created on weekends."""
    from seed import ClinicSeeder
    
    seeder = ClinicSeeder()
    slots = seeder.generate_slots()
    
    for slot in slots:
        # Parse ISO timestamp
        dt = datetime.fromisoformat(slot["startTime"])
        # 0=Monday, 6=Sunday
        assert dt.weekday() < 5, f"Found weekend slot: {slot['startTime']}"
    
    print(f"✓ All {len(slots)} slots are on weekdays")


def test_slot_time_range():
    """Test that slots are only between 9 AM and 5:30 PM."""
    from seed import ClinicSeeder
    
    seeder = ClinicSeeder()
    slots = seeder.generate_slots()
    
    for slot in slots:
        dt = datetime.fromisoformat(slot["startTime"])
        hour = dt.hour
        minute = dt.minute
        
        # Must be between 9:00 and 17:30 (5:30 PM)
        assert hour >= 9, f"Slot too early: {slot['startTime']}"
        assert (hour < 17) or (hour == 17 and minute <= 30), \
            f"Slot too late: {slot['startTime']}"
        
        # Must be on 30-minute intervals
        assert minute in [0, 30], f"Invalid minute: {slot['startTime']}"
    
    print(f"✓ All slots within 9 AM - 5:30 PM range")


def test_doctors_data():
    """Test that doctors data is complete."""
    from seed import DOCTORS_DATA
    
    assert len(DOCTORS_DATA) == 4
    
    specialties = [d["specialty"] for d in DOCTORS_DATA]
    assert "General Medicine" in specialties
    assert "Dermatology" in specialties
    assert "Physiotherapy" in specialties
    assert "Nutrition" in specialties
    
    for doctor in DOCTORS_DATA:
        assert "doctorId" in doctor
        assert "name" in doctor
        assert "specialty" in doctor
        assert "email" in doctor
        assert doctor["doctorId"].startswith("doc-")
    
    print("✓ Doctors data validated")


def test_patients_data():
    """Test that patients data is complete."""
    from seed import PATIENTS_DATA, STAFF_DATA
    
    assert len(PATIENTS_DATA) == 5
    
    for patient in PATIENTS_DATA:
        assert "patientId" in patient
        assert "name" in patient
        assert "email" in patient
        assert "phone" in patient
        assert patient["patientId"].startswith("pat-")
        assert "@example.com" in patient["email"]
        assert "+1-202-555" in patient["phone"]
    
    # Verify staff data
    assert STAFF_DATA["patientId"] == "staff-001"
    assert "staff@demowellness.local" == STAFF_DATA["email"]
    
    print("✓ Patients and staff data validated")


def test_password_generation():
    """Test password generation creates valid passwords."""
    from seed import ClinicSeeder
    
    seeder = ClinicSeeder()
    
    passwords = [seeder.generate_password() for _ in range(10)]
    
    for pwd in passwords:
        # At least 8 characters
        assert len(pwd) >= 8, f"Password too short: {pwd}"
        
        # Has uppercase
        assert any(c.isupper() for c in pwd), f"No uppercase: {pwd}"
        
        # Has lowercase
        assert any(c.islower() for c in pwd), f"No lowercase: {pwd}"
        
        # Has digit
        assert any(c.isdigit() for c in pwd), f"No digit: {pwd}"
    
    # All unique
    assert len(set(passwords)) == 10, "Passwords not unique"
    
    print(f"✓ Generated 10 valid unique passwords")


def test_slot_distribution_per_doctor():
    """Test that slots are evenly distributed across doctors."""
    from seed import ClinicSeeder, DOCTORS_DATA
    
    seeder = ClinicSeeder()
    slots = seeder.generate_slots()
    
    # Count slots per doctor
    doctor_counts = {}
    for slot in slots:
        doctor_id = slot["doctorId"]
        doctor_counts[doctor_id] = doctor_counts.get(doctor_id, 0) + 1
    
    # All doctors should have same number of slots
    counts = list(doctor_counts.values())
    assert len(set(counts)) == 1, f"Uneven distribution: {doctor_counts}"
    
    slots_per_doctor = counts[0]
    total_expected = slots_per_doctor * len(DOCTORS_DATA)
    
    assert len(slots) == total_expected
    
    print(f"✓ Each doctor has {slots_per_doctor} slots ({len(slots)} total)")


if __name__ == "__main__":
    # Run tests manually
    print("Running seed.py unit tests...\n")
    
    test_slot_generation_logic()
    test_no_weekend_slots()
    test_slot_time_range()
    test_doctors_data()
    test_patients_data()
    test_password_generation()
    test_slot_distribution_per_doctor()
    
    print("\n✅ All tests passed!")
