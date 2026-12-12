# IDEA: Clinic Front-Desk Agent

**Read order:** IDEA.md (why), PRD.md (what), TRD.md (how).

## One line
An AI agent that handles a clinic's routine front-desk work by chat: booking, rescheduling, cancelling, answering FAQs and recording reminders.

## Problem
Front-desk staff spend much of the day on repetitive requests. Patients wait for simple answers, and forgotten appointments leave empty slots.

## Solution
A patient types a request in plain language. The agent looks up real clinic data, proposes an action, and the patient confirms it with a button. Anything medical, urgent or unclear goes to a person.

## Example
> **Patient:** I need a skin doctor next week, after 4 pm.
> **Agent:** Dr. Test Rao (Dermatology) is free Tuesday at 4:30 pm or Thursday at 5:00 pm. Which works?
> **Patient:** Tuesday.
> **Agent:** Dermatology, Dr. Test Rao, Tuesday 4:30 pm. **[Confirm] [Cancel]**

## Why an agent, not a form
- Understands free-form requests such as "after work next week"
- Combines several steps: find doctor, check slots, propose, book
- Answers policy questions in the same conversation
- Knows when to hand over to staff

## Fixed constraints
1. **AWS services only.** No other cloud, AI provider or SaaS.
2. **Mock data only.** No real patients, and no real SMS or email.
3. **Admin tasks only.** No diagnosis, triage or treatment advice.

## Later ideas (not in this build)
- Post-visit follow-up agent
- Pre-visit intake summary
- Voice calls through Amazon Connect
- Real SMS reminders
