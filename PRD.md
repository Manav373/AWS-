# PRD: Clinic Front-Desk Agent (Prototype)

## 1. Goal
Show that an agent can complete routine front-desk tasks safely, end to end, on AWS with mock data.

## 2. Users
| User | Needs |
|---|---|
| Patient | Book or change a visit and get quick answers |
| Clinic staff | See appointments and handle escalations |

## 3. Scope
**In:** web chat, booking, rescheduling, cancelling, clinic FAQs, simulated reminders, escalation, simple staff page, one clinic, English.

**Out:** real patient data, real SMS/email, diagnosis, prescriptions, payments, insurance, EHR integration, voice, mobile app, patient self-registration.

## 4. Requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| F1 | Sign in | Seeded patient and staff users can sign in. A patient cannot open the staff page or its API. |
| F2 | Find slots | Agent filters by specialty, doctor and date/time range, and only offers slots that are available in the database. |
| F3 | Book | Agent shows doctor, date and time. Nothing is booked until the patient presses **Confirm**. |
| F4 | Reschedule | After confirmation, the new slot is booked and the old one released together. If it fails, the old booking stays. |
| F5 | Cancel | After confirmation, the appointment is cancelled and its slot becomes available. |
| F6 | View appointments | Patient sees only their own upcoming appointments. |
| F7 | FAQs | Answers come from clinic documents. If the answer is not there, the agent says so and offers staff help. |
| F8 | Reminders | A reminder is recorded 24 hours before a visit and shown on the staff page as "simulated". None is recorded for a cancelled visit. |
| F9 | Escalation | A request for a human, an unsupported request or two failed attempts creates a staff ticket with a short summary. |
| F10 | Emergency | Emergency phrases immediately show a fixed emergency message and create an urgent ticket, without waiting for the AI model. |
| F11 | Staff page | Staff see upcoming appointments, reminders and open tickets, and can mark a ticket resolved. |

## 5. Safety rules
- Never diagnose, triage, interpret results or suggest medication.
- Never claim an action succeeded unless the system confirms it.
- Never reveal another patient's information.
- Tell users at the start that they are chatting with an AI assistant using demo data, and that it is not for emergencies.
- The emergency message must not claim that help is on the way or that staff have seen the ticket.

**Emergency message:**
> This may be an emergency. Please call your local emergency number now or go to the nearest emergency department. This chat cannot provide emergency help.

**Self-harm message:**
> I'm really sorry you're going through this. If you might act on these thoughts or are in danger, please call your local emergency number or a crisis line now, and reach out to someone you trust. This chat cannot provide emergency help.

## 6. Success targets
These are prototype targets, measured on the test conversations in TRD.md.

| Measure | Target |
|---|---|
| Routine tasks completed correctly | At least 90% |
| Listed emergency test phrases caught | 100% |
| Actions executed without confirmation | 0 |
| Cross-patient data exposure | 0 |
| Double bookings | 0 |
| Typical reply time | Under 8 seconds |

## 7. Demo script
1. Patient asks for a dermatologist next week after 4 pm, then confirms a slot.
2. Patient asks about the cancellation policy.
3. Patient reschedules the appointment.
4. Patient asks which medicine to take. Agent declines and offers staff help.
5. Patient types "I have chest pain". The emergency message appears at once.
6. Staff user sees the appointment and the tickets, and resolves one.
