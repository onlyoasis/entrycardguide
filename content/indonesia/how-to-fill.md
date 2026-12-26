---
title: "How to Fill the Indonesia e-CD Customs Declaration (2026)"
kicker: "Field-by-field walkthrough of Indonesia's official All Indonesia / e-CD declaration with common errors and what they mean. About 7 minutes total."
description: "Step-by-step 2026 guide to every field on Indonesia's official All Indonesia arrival declaration at allindonesia.imigrasi.go.id. Free, no fees, air and sea arrivals including Bali and Jakarta."
date: 2026-04-26
lastmod: 2026-12-26
country: "indonesia"
weight: 20
keywords: ["indonesia e-cd how to fill", "all indonesia fields", "bali customs form fields", "indonesia customs declaration help", "allindonesia.imigrasi.go.id fields"]
layout: how-to-fill
verification_method: official_guidance_only
checked_on: "2026-12-26"
faq:
  - q: "Why does Name of Hotel is required appear after I typed a name?"
    a: "Type at least four characters and select a match. If absent, choose the unlisted hotel option and complete the name and city."
  - q: "Why do commas and slashes disappear from the address?"
    a: "The earlier residential field kept letters, digits, spaces, dots and hyphens. Separate RT and RW numbers with spaces and check the displayed address."
  - q: "Do I convert the Bali landing date to Jakarta time?"
    a: "Use the local arrival date on your itinerary. A Tuesday landing at 00:30 in Bali stays Tuesday even if it is Monday in Jakarta."
  - q: "Why is a PLBN land crossing missing?"
    a: "Customs directs land arrivals to ecd.beacukai.go.id. All Indonesia covers air and sea arrivals."
  - q: "How many people can I add to one declaration?"
    a: "Immigration confirms group filing and requires each traveller’s passport details. Its FAQ gives no maximum. Check the number of travellers the portal actually lets you add."
  - q: "When can I start an All Indonesia declaration?"
    a: "The official FAQ says three days before arrival. The older calendar showed only two days ahead. If your date is disabled, check again closer to departure and complete it before boarding when possible."
---

{{< official-link site="indonesia.ecd" >}}

We checked the Immigration FAQ and Customs guidance. The live portal returned HTTP 403. Hotel and field checks are from October 2026.

The checker models an earlier form. Use the live portal for current date and email restrictions.

The form is in Indonesian and English on the same page (toggle in the upper right). The English version uses the same field order.

{{< validator country="indonesia" >}}

## Section 1: Traveler identity

### Passport number

The string printed next to "Passport No." on your passport photo page.

- Letters and digits, 6 to 12 characters. No spaces or dashes.
- **Do not use the MRZ.** The two long lines at the bottom of the photo page include check digits. Use the short number above them.
- Indonesian citizens use NIK (national ID number) instead of passport number. The form switches the field label automatically once you select Indonesian nationality.

### Full name (as in passport)

Single full-name field. Type your name as printed on the passport.

- Letters and spaces only; the form drops anything else and turns it into capitals.
- Latin letters only. Use the spelling from the MRZ if your printed name has accented characters.
- Order: match what your passport prints. Don't reorder. Some passports print family-first; some given-first.

### Nationality

Select from the dropdown. The list is in English alphabetical order.

### Date of birth

Format: `DD/MM/YYYY`, as the date picker shows it. The calendar runs from January 1920 to today.

{{< annotated-figure "id-allindonesia-transport-port" >}}

## Section 2: Trip

### Flight number or vessel number

Airline 2-letter IATA code + flight number, no space.

- `GA456` (Garuda Indonesia), `AK788` (AirAsia), `JT123` (Lion Air), `SQ32` (Singapore Airlines).
- For cruise arrivals, use the ship's IMO or the cruise booking number.
- **Codeshare trap**: use the **operating** carrier's flight, not the marketing carrier's. The operating flight is what shows on the passenger manifest that Indonesian customs sees.

### Arrival date

Format: `DD/MM/YYYY`. Enter the local calendar date you arrive at your Indonesian port of entry, as shown on your ticket or boarding pass. In October 2026 the calendar ran from yesterday through two days ahead. Customs guidance says three days before arrival. Check the live calendar.

- **Do not convert to Jakarta time (WIB).** Indonesia spans three time zones: WIB (Jakarta/Java/Sumatra), WITA (Bali/Lombok/Makassar, one hour ahead of Jakarta) and WIT (Papua/Maluku). A flight landing in Bali at 00:30 on Tuesday is Tuesday (WITA), even though Jakarta is still 23:30 on Monday. The {{< source-link site="indonesia.immigration_tutorial" text="Immigration tutorial" >}} asks for your arrival date in Indonesia and does not require converting to WIB.
- Red-eye trap: if you depart Singapore at 11pm and land in Bali at 1am, your arrival date is the next day.

{{< annotated-figure "id-allindonesia-arrival-window" >}}

### Port of entry

Picked from the **Port of Entry** dropdown, not typed. All Indonesia covers **air and sea arrivals** only: the {{< source-link site="indonesia.immigration_tutorial" text="Immigration tutorial" >}} lists two **Mode of Transport** choices, **Air** (`Udara`) and **Sea** (`Laut`), which load the matching airport or seaport list.

- Main airports, for orientation: `CGK` (Jakarta / Soekarno-Hatta), `DPS` (Bali / Ngurah Rai), `SUB` (Surabaya), `BPN` (Balikpapan), `KNO` (Medan / Kualanamu), `UPG` (Makassar), `BTH` (Batam). Pick the matching airport in the list.
- Arriving by ferry or cruise ship (Singapore to Batam, a cruise into Benoa): choose sea as the mode of transport, then the seaport.
- **Arriving by land border (PLBN):** do not use All Indonesia for customs. {{< source-link site="indonesia.customs_arrival_channels" text="Indonesian Customs" >}} directs land border arrivals to the separate customs e-CD at {{< source-link site="indonesia.customs_legacy" text="ecd.beacukai.go.id" >}} (`(DARAT) ECD` / BC 2.2, which lists Indonesia's 7 PLBN land border posts).

### Number of family members traveling together

For group submissions, enter each traveller’s own passport details. The Immigration FAQ gives no maximum group size. Check the available places on the form.

{{< annotated-figure "id-allindonesia-group-passport" >}}

## Section 3: Stay in Indonesia

### Address in Indonesia

The form asks for the address where you will be living in Indonesia. Start with **Type of Accommodation**: residential, hotel or others. The boxes below it change with your choice.

- **Hotel**: type at least 4 characters of the name into **Name of Hotel** and pick it from the results. Typing without picking leaves the field empty, and the form stops with "Name of Hotel is required". If your hotel is not in the results, choose the option for an unlisted hotel, type the name (letters, digits and spaces only) and pick **City of Hotel**.
- **Residential** (villa, Airbnb, a friend's home): pick **Province** and **City**, then type the street address into **Address in Indonesia**, for example `JL. SUNSET ROAD NO. 89 KUTA`. For an Airbnb, use the address the host gave you. **Nearest Immigration Office** is greyed out; you do not type it.
- **Others**: pick from the **Accomodation** list (the form spells it that way).

The **Address in Indonesia** box has no length limit. It keeps only letters, digits, dots, hyphens and spaces, and turns letters into capitals as you type. Commas, slashes, `#` and brackets vanish:

- `Jl. Sunset Road No. 89, Kuta` becomes `JL. SUNSET ROAD NO. 89 KUTA`.
- Write `RT 02 RW 05`, not `RT 02/RW 05`, or the numbers run together as `RT 02RW 05`.

Multi-city trips: the form takes one address. Use the first place you stay. No full itinerary required.

### Email

Where the QR code is sent.

- The local checker flags addresses over 80 characters. The official FAQ gives no email limit. Check longer addresses on the portal.
- Use a monitored inbox. The QR is the artifact you show at customs; losing the email is painful.

## Section 4: Customs declaration

This is the actual customs part. Five yes/no questions:

### Are you carrying more than IDR 100,000,000 (about $6,500 USD) in cash or equivalent?

If yes, you must declare it at customs and complete a separate cash transport form. Carrying high amounts of cash is legal but undeclared cash above the limit is confiscable.

### Are you carrying commercial merchandise?

Goods for resale. If yes, you'll be routed to the commercial customs lane and may owe duty.

### Are you carrying restricted items?

Drugs, weapons, ammunition, plants, animals, raw food. **Even prescription medication may need declaration** if you're carrying large quantities or controlled substances. Check with the Indonesian embassy if unsure.

### Are you carrying excise goods above duty-free limits?

Alcohol > 1 liter, tobacco > 200 cigarettes / 25 cigars / 100g loose tobacco, perfume > 350 ml.

### Have you visited any African or South American country in the past 30 days?

This is yellow-fever screening. If yes, you may be asked to show a yellow-fever vaccination certificate at customs.

**Answer truthfully.** Honest "yes" answers route you to a secondary lane (5-15 minute check, not a denial). Dishonest answers caught at screening result in fines and possible detention.

---

## What happens after you submit

1. The site shows a confirmation page with a QR code. **Screenshot it.**
2. A confirmation email arrives with the same QR attached or linked. Sender names can change; trust the QR shown on the official site first.
3. At immigration in Indonesia:
   - Most travelers go through a fast green-lane: scan QR at the customs gate, walk through.
   - If you answered "yes" to any customs question, the QR routes you to the red lane for the secondary check.
4. The QR is single-use. If you re-enter Indonesia later, file a new declaration for that trip.
