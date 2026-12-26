---
title: "How to Fill the Vietnam E-Visa Application Form (2026)"
kicker: "Field-by-field walkthrough of the official Vietnam E-Visa form with common errors and what they actually mean. About 12 minutes total."
description: "Step-by-step 2026 guide to Vietnam's official e-visa application form at evisa.gov.vn. Government fee is $25 single entry, $50 multiple. No middleman markup."
date: 2026-04-26
lastmod: 2026-12-26
country: "vietnam"
weight: 20
keywords: ["vietnam e-visa how to fill", "vietnam evisa fields", "vietnam visa application help", "evisa.gov.vn fields", "vietnam e-visa photo upload"]
layout: how-to-fill
verification_method: script_and_manual_review
checked_on: "2026-12-26"
faq:
  - q: "Why does the form say Only Latin characters allowed, no special characters?"
    a: "Check the two name boxes against the machine-readable lines of your passport. Use Latin letters and spaces. Keep the surname separate from middle and given names."
  - q: "Why can’t I paste into Confirm Email?"
    a: "The form blocks paste in the confirmation box. Retype the same address and check both copies for spaces and missing characters."
  - q: "Does Check passport number mean my number is invalid?"
    a: "The script shows a reminder when a letters-and-digits number is not eight or nine characters long. Compare it with your passport. Never add zeros to silence the message."
  - q: "Can I upload a PNG portrait?"
    a: "The official guide asks for a recent 4 × 6 cm JPG or JPEG under 2 MB with a white background. Keep glasses and hats off."
  - q: "Why does SGN return no border gate?"
    a: "Try Tan Son for Ho Chi Minh City or Noi Bai for Hanoi. Select entry and exit separately from the approved list."
  - q: "Is the e-Visa the same as the free pre-arrival declaration?"
    a: "No. The paid application concerns permission to enter. The free declaration records arrival information. Check your airport and itinerary separately."
---

{{< official-link site="vietnam.evisa" >}}

We checked the public declaration notice, upload guide and step-1-82ea9716.js. No documents were uploaded and no application was submitted.

[Check the portrait locally](/vietnam/photo/) or [review the separate pre-arrival declaration](/vietnam/pre-arrival/).

This guide walks through every field the official Vietnam E-Visa form asks, in the order the form presents them. Pre-check your entries below before you paste them into the official site.

The form is in Vietnamese and English on the same page (toggle in the upper right). The English version uses the same field order.

{{< validator country="vietnam" >}}

## Section 1: Photo and passport scan upload

This is the one place an arrival document genuinely **does** ask for an upload. Two files:

- **Recent portrait** in formal clothing, facing forward against a white background, without glasses or a hat. Use a 4 × 6 cm JPG or JPEG under 2 MB.
- **Passport data page** in one clear image. Check the extracted names, number and dates.

The upload happens **only at `evisa.gov.vn`** and **only via HTTPS**. If a site asks for these files but the URL is not `.gov.vn`, you are not on the official site.

{{< annotated-figure "vn-evisa-step1-photo-passport-upload" >}}

## Section 2: Personal information

### Surname / Family name (Họ)

Your last name as printed on the passport. Latin letters only.

- Max 50 characters, letters and spaces only; the form turns them into capitals.
- If your passport shows family name first (some Asian passports), use the actual family name, not whichever name appears first.

### Middle and given name (Tên đệm và tên)

Your first and middle names as printed on the passport.

- Max 50 characters, letters and spaces only; the form turns them into capitals.
- Latin letters only. Use the spelling from the MRZ if your passport has accented characters in the printed name.

### Date of birth

Format: `DD/MM/YYYY` on the form (Vietnamese convention). Use the date picker.

- Common error: typing US format `MM/DD/YYYY`. Use the picker on mobile, type carefully on desktop.

### Sex / Place of birth / Nationality / Religion

All dropdowns or short fields.

- Place of birth: city, country, comma-separated. `San Francisco, USA`.
- Nationality: select from dropdown matching the passport-issuing country.
- Religion: free-text. `None` is acceptable.

### Identity card number

For travelers from countries that issue national ID cards (most EU, China, etc.), enter the ID number. For US/UK/etc. travelers without a separate ID card, enter your passport number again or leave blank if optional.

### Email and phone

Where the visa PDF and approval email arrive. Phone with country code (`+1 415 555 0100`).

Use a monitored inbox. Vietnamese Immigration sometimes sends supplementary requests during processing.

{{< annotated-figure "vn-evisa-review-autofill" >}}

## Section 3: Passport

### Type of passport

Dropdown: ordinary, official, diplomatic. Most travelers select **Ordinary passport**.

### Passport number

Letters and digits, no spaces. The short number on the photo page, not the MRZ.

### Issuing date / Expiry date

Use `DD/MM/YYYY`. The [Vietnamese consulate](https://vnconsulate-osaka.org/en/visa) specifies at least 30 days between the visa end date and passport expiry. Check any additional entry and airline conditions for your trip.

## Section 4: Visa requested

### Type of single/multi entry

- **Single-entry**: $25 USD government fee. One entry, up to 90 days.
- **Multi-entry**: $50 USD government fee. Multiple entries within 90 days.

If you are doing a Cambodia or Laos border run from Vietnam, you need multi-entry. Otherwise single-entry is fine.

### Valid from / Valid to

The date range you want the e-visa to cover. The system will set 90 days max. The "valid from" is your earliest possible entry date.

### Purpose of entry

Tourism, business, transit, family visit, student, etc. The dropdown has about 12 options. **Tourism** is the default for most travelers.

### Intended length of stay

Number of days you plan to spend in Vietnam. Can be less than the visa validity. The visa allows up to 90 days but you do not have to stay 90.

### Intended border gate of entry

One gate, picked from a dropdown you can search. On 15 October 2026 the list held 79 gates: airports, land border gates and seaports. The search matches gate names, not IATA codes, so type `Tan Son`, not `SGN`.

- Airports: `Tan Son Nhat Int Airport (Ho Chi Minh City)`, `Noi Bai Int Airport` (Hanoi), `Da Nang International Airport`, `Cam Ranh Int Airport (Khanh Hoa)` (Nha Trang), `Phu Quoc International Airport`.
- Land border gates: `Moc Bai Landport` (from Cambodia), `Lao Bao Landport` (from Laos), `Huu Nghi Landport` (from China).
- Seaports: `Ho Chi Minh City Seaport`, `Da Nang Seaport`, etc.

{{< annotated-figure "vn-evisa-border-gate-list" >}}

### Intended border gate of exit

A second dropdown, also required. It does not copy your entry gate, so pick it yourself. The form accepts an exit gate different from the entry gate.

## Section 5: Address in Vietnam

### Permanent residential address

Your home address in your home country. Latin letters only.

### Contact address in Vietnam

Use the accommodation name, street and locality on your first booking. Check the city or province separately.

- `Hanoi La Siesta Hotel, 94 Ma May, Hoan Kiem, Hanoi`
- For Airbnb, use the address the host provided.
- For multi-city trips, just the first night is required.

## Section 6: Trip itinerary

### Have you been to Vietnam in the last 1 year?

If yes, the form asks for the dates and previous visa number. If no, skip.

### Do you have relatives currently residing in Vietnam?

If yes, fill in their info. If no, skip. This does not affect your tourism eligibility; it is informational.

## Section 7: Sponsor

For tourism, **most travelers leave this blank** or select "No sponsor". If you have a Vietnamese company or individual inviting you (business trips), enter their details.

## Section 8: Payment

The form ends at a payment screen. Government fee:
- **Single-entry: $25 USD**
- **Multi-entry: $50 USD**

Start payment from your application and check the amount and reference. If the payment status is unclear, check the record before paying again.

## What happens after you submit

Save the registration code. Use Search on the official portal with the code, date of birth and email. A payment receipt does not prove approval. Once approved, download the PDF, check your name, passport number, dates and itinerary, and print a copy for travel.

## Common errors and what they mean

For a document review, follow the specific request on the portal. Check portrait background, size and sharpness, and look for glare or cut edges on the passport scan. If an email is missing, check spam and the application status before reapplying.
