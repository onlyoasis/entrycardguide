---
layout: how-to-fill
verification_method: script_and_manual_review
checked_on: "2026-12-26"
title: "How to Fill the China Arrival Card (2026): Upload, Dates and Entity Contact"
kicker: "Passport image uploads, date fields, the address in China and conditional inviter details in the ordinary filing flow."
description: "China Arrival Card filling guide: JPEG/PNG passport uploads, date format, address limits, when Entity Contact Information is required, and saving the receipt."
date: 2026-09-05
lastmod: 2026-12-26
country: "china"
weight: 20
keywords: ["how to fill china arrival card", "china arrival card date format", "china arrival card entity contact information", "china arrival card step by step", "china arrival card when to fill"]
faq:
  - q: "When should I fill in the China arrival card?"
    a: "The official notices reviewed do not specify an advance filing window. They allow filing before travel and completing the card at the port. Transit-policy durations are stay limits, not filing deadlines."
  - q: "What date format does the China arrival card use?"
    a: "Use the date controls on the official site. The entry-date control uses YYYY-MM-DD, for example 2026-09-15. Match your birth date to your travel document."
  - q: "What does \"Do you have any inviting entities or inviters in China?\" mean?"
    a: "It asks whether an organisation in China (the form's \"Inviting entity in China\") or a person in China (\"Inviter in China\") invited you. Choose No if nobody did; the inviter fields stay hidden. Choose Yes only if one did, then pick the type and enter the Entity Name or Inviter's Name and a contact number."
  - q: "What goes in Entity Contact Information?"
    a: "First answer whether you have an inviting entity or person in China. If yes, choose the invitation type and provide the relevant name and contact number. The contact is required in this branch; its input keeps digits only, up to 12 characters. A hotel booking does not by itself make the hotel your inviter."
  - q: "Why does my contact number lose spaces and brackets?"
    a: "The personal Contact Number input keeps + and digits and has a 30-character limit. The inviter's contact input is different: digits only, up to 12 characters. Check the value after pasting."
  - q: "Can I upload a PDF of my passport?"
    a: "No. The passport upload accepts JPEG or PNG. The image is compressed before a 102400-byte size check. PDF is accepted by a separate supporting-material upload, not the passport upload. Being below the size limit does not guarantee acceptance."
  - q: "How do I save the China arrival card QR code?"
    a: "Choose Download to Local before leaving the receipt page. Send to Email is another option. Keep an offline copy. We could not confirm that a kiosk can reprint a lost receipt."
  - q: "What if the passport image is still too large?"
    a: "Reduce the pixel dimensions locally and check that every character is readable. Upload a JPEG or PNG. The limit applies after the site compresses it."
---

{{< official-link site="china.arrivalcard" >}}

We checked the NIA entry instructions and public script app.b4c1e332.js against the mobile guide. No document was uploaded.

This guide selects eight items for the ordinary filing flow. It does not count every question or cover every conditional branch. The screen and its public script were checked on 2026-09-05; no personal information was submitted. Use the official form for validation.

Looking for the government site, the exemption list or the receipt instead? Those are on the [China Arrival Card overview](/china/arrival-card/). This page is about what to type in each field.

## When to fill it

The official notices reviewed do not specify an advance filing window. You can file before travel. If you cannot file online, the NIA notice says you can use equipment at the port or fill out a paper arrival card there.

Transit-policy durations describe permitted stays, not filing deadlines. They do not determine when to submit this card or whether you qualify for a particular transit policy.

## The ordinary filing screen's five steps

### 1. Uploading ID Document Page

Photograph your travel document's data page as the on-screen diagram instructs. The passport upload accepts **JPEG or PNG only**. Its format error is “Only JPG and PNG image formats are allowed”.

The system converts and compresses the image, then checks whether the result exceeds **102400 bytes**. The English size message says “File size cannot exceed 100kb”. This is a check after compression, not a requirement that the original image already be below that size. Keep the data page legible; neither a small image nor a small PDF guarantees success.

A separate **supporting-material upload** accepts JPEG, PNG and PDF. Its PDF path checks the original file against 102400 bytes. That does not enable PDFs in the passport control.

{{< annotated-figure "china-nia-step1-passport-upload" >}}

If the compressed file is still too large, use the [local passport photo tool](/china/photo/) to reduce the dimensions. Keep all four corners and legible text.

### 2. Basic Information Filling

Review the details read from the document image, including date of birth and passport number. Compare them with the document you will use for the trip. The system warns that these details came from photographing the document and should be changed with care.

### 3. Personal Information Filling

Complete the personal questions that appear for your situation. The ordinary component includes Contact Number and Email. Contact Number is required; Email is optional but checked for format if you fill it in.

The contact input keeps `+` and digits, up to 30 characters. Spaces, brackets and hyphens are removed during input. After pasting, check the visible value. Do not apply this rule to the inviter's contact field, which has a separate digits-only limit.

### 4. Travel Information Filling

**Select Date of Entry and City of Entry before opening the dependent lists.**

Enter your arrival details, destination and address in China. Departure questions and other follow-up questions depend on the choices shown. Set the entry date and city before the fields that depend on them. The form displays prompts if a required earlier selection is missing.

For the address, select the relevant administrative area and then enter the street address. The detailed-address input has a **100-byte** limit. Its street-address example is placeholder guidance; it is not evidence that the site detects and rejects every vague address.

The invitation question is separate from where you stay. See the invitation section below before entering a hotel's details.

### 5. Accompanying Person(s) Information

Follow the questions shown for accompanying travellers. This guide has not verified every group or family branch. Review the declaration and your details before submission. A receipt is a later output, not a sixth item in the ordinary screen's step list.

## Dates

Use the official site's date controls. The entry-date control stores a value in `YYYY-MM-DD` format, such as `2026-09-15`. Use the date you enter China, not automatically the date your flight departs. Check the itinerary when the journey crosses midnight.

For date of birth, use the date printed in your travel document. A correctly formatted date alone does not prove the date is valid for your trip.

## Entity Contact Information: first check whether you have an inviter {#entity-contact}

The form asks: **Do you have any inviting entities or inviters in China?** Answer according to your actual arrangement. If you have no inviter, do not turn a hotel booking into an invitation just to fill these fields. Your accommodation address belongs in Address in China.

When you answer yes, the invitation group appears:

- For an **inviting entity**, choose that type and enter the actual entity name. The name is required for this type and has a **200-byte** limit.
- For an **individual inviter**, choose that type and enter the person's name. The name is required for this type; its input has a **32-byte** limit.
- Enter that entity's or person's **contact number**. This is required within the invitation group. The input removes non-digits and allows up to **12 characters**. Use the contact supplied by your inviter and check it after pasting.

{{< annotated-figure "china-nia-step4-inviter-toggle" >}}

### The two cases, with the form's own labels {#inviter-cases}

The labels below are copied from the English interface of the official form. The values are **made up** to show the shape of an answer. Do not copy them.

| Your situation | “Do you have any inviting entities or inviters in China?” | Fields that appear | Fictional example |
| --- | --- | --- | --- |
| Nobody in China invited you: tourist, hotel or self-booked stay, transit | No | None. Entity Name, Inviter's Name and both contact fields stay hidden. | Nothing to enter. The hotel goes in Address in China. |
| A company, school, organiser or other organisation invited you | Yes, then **Inviting entity in China** | **Entity Name**; **Entity Contact Information** | Entity Name: `Example Trading (Shanghai) Co., Ltd.` Entity Contact Information: `02155550100` |
| A person invited you, such as a relative or friend | Yes, then **Inviter in China** | **Inviter's Name**; **Inviter's Contact Information** | Inviter's Name: `LI XIAOMING` Inviter's Contact Information: `01055550199` |

Three things trip people up:

- **Entity Contact Information is a phone number, not an address or an email.** The input drops everything except digits and stops at 12 characters, so `021-5555 0100` becomes `02155550100` and a `+86` prefix loses its plus sign.
- **Blank after Yes.** Once you answer Yes, the name and the contact number for the type you picked are both required.
- **Yes because of a hotel.** A booking is where you stay, and it belongs in Address in China. It is not an invitation.

Labels re-read from the form's public script on 10 November 2026 (the script file is the same one checked on 5 September). Nothing was submitted.

These name limits are bytes, not character counts. The placeholder “Please enter the entity name” is an instruction in the name input, not the specific required-field error.

## Receipt and corrections

The receipt screen provides **Download to Local** and **Send to Email**. Save a copy before closing it and keep it accessible while travelling. This guide has not submitted a declaration or tested delivery of a receipt email.

The official material reviewed does not establish a post-submission correction procedure. If a submitted detail is wrong, check the official system's instructions or seek guidance from the NIA. The option to fill a card at the port does not guarantee that an earlier incorrect submission will be corrected automatically.

{{< annotated-figure "china-nia-save-receipt" >}}

## Other official filing channels

The notices also name the NIA government service platform, the “NIA 12367” app, WeChat and Alipay mini-programs, and the arrival-card QR code. These are alternative channels named by the authorities; this guide has not tested that every channel has identical screens or receipts.

{{< official-link site="china.consulate_notice" >}}

The NIA's own notice confirms that filing is free and describes the port equipment and paper-card options.

{{< official-link site="china.nia_notice" >}}
