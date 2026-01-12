# SHOJOGI

## A Decentralized Credit Scoring & Micro-finance Ecosystem

---

## 1. Executive Summary

### 1.1 The Problem

In Bangladesh, approximately **50-60%** of the population belongs to the middle or lower-middle class.  With rising inflation outpacing income growth, families increasingly rely on **store due (Baki)** from local shops for daily necessities.

The current due system is entirely **relationship-based** — a customer can only access due from shopkeepers who know them personally. This creates a fundamental problem:

> **"Trust doesn't travel."**

A person with a perfect repayment history at their local grocery store has **zero credibility** at a pharmacy in a different neighborhood, or when they move to a new city.

### 1.2 Our Solution

**CrediTrust** digitizes transaction histories to generate a universal **Credit Score**. This score enables users to:

- ✅ Prove their trustworthiness to **any merchant**
- ✅ Access credit during **emergencies** in unfamiliar locations
- ✅ Qualify for **micro-loans** from banks without traditional banking history

### 1.3 Core Value Proposition

| Stakeholder | Current Problem | CrediTrust Solution |
|-------------|-----------------|---------------------|
| **Users** | Credit limited to known shops | Portable trust score works everywhere |
| **Merchants** | Risk of non-payment from strangers | Instant creditworthiness verification |
| **Banks** | Can't assess unbanked population | Alternative credit data for lending |

### 1.4 Key Differentiator

We are not just a **digital ledger** — we are a **reputation protocol**. By converting "honesty" into data, we empower the middle class to leverage their good behavior for financial freedom.

---

## 2. Problem Statement

### 2.1 Illustrative Scenarios

```
┌─────────────────────────────────────────────────────────────────┐
│                  THE TRUST LOCALIZATION PROBLEM                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  User has EXCELLENT payment history at Local Grocery            │
│                          ↓                                      │
│  User visits Pharmacy in different area                         │
│                          ↓                                      │
│  Pharmacy has ZERO knowledge of user's reliability              │
│                          ↓                                      │
│  Credit DENIED — even in emergency                              │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  RESULT: Trust is LOCKED to specific locations                  │
│          Good behavior has NO transferable value                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                  THE TRUST LOCALIZATION PROBLEM                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SCENARIO:                                                      │
│  ──────────                                                     │
│                                                                 │
│  👤 Rahim has been buying groceries on credit from his          │
│     local shop for 5 years.  He ALWAYS pays on time.             │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  🏥 Rahim's father has a medical emergency.                      │
│     He needs ৳3,000 worth of medicine from a pharmacy          │
│     near the hospital (different area).                         │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  ❌ The pharmacy doesn't know Rahim.                             │
│     They refuse to give credit.                                 │
│     Rahim only has ৳500 cash.                                   │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  💔 PROBLEM: Rahim's 5 years of perfect repayment history       │
│     is WORTHLESS outside his neighborhood.                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                  THE RELOCATION DILEMMA                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SCENARIO 2:                                                    │
│  ──────────                                                     │
│                                                                 │
│  👤 Karim moves to a new city for a job.                        │
│     In his previous town, he was a trusted customer             │
│     with a perfect payment record.                              │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  🏙️ He visits a local store in the new city.                    │
│     He needs groceries on due for a few days.                   │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  ❌ The shopkeeper refuses.                                      │
│     "I don't know you," he says.                                │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  💔 PROBLEM: Good payment history is not portable.              │
│     He is a stranger despite being a reliable payer.            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                  THE INVISIBLE BORROWER                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SCENARIO 3:                                                    │
│  ──────────                                                     │
│                                                                 │
│  👩‍🍳 Salma runs a small home-catering business.                │
│     She buys supplies on credit daily and pays weekly.          │
│     She has NEVER missed a payment in 3 years.                  │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  🏦 She applies for a small SME loan at a bank                  │
│     to expand her kitchen.                                      │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  ❌ The bank rejects her application.                           │
│     "You have no credit score or banking history."              │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  💔 PROBLEM: Informal creditworthiness is invisible             │
│     to formal financial institutions.                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                  THE LIVELIHOOD TRAP                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SCENARIO 4:                                                    │
│  ──────────                                                     │
│                                                                 │
│  🛺 Kalam is a rickshaw puller. His battery just died.          │
│     He needs a new one urgently to continue working.            │
│     Battery price: ৳8,000 (HIGH VALUE)                          │
│     He earns daily but doesn't have the full amount upfront.    │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  🔋 He asks the battery shop for credit (due).                  │
│     "I will pay you back from my daily earnings," he promises.  │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  ❌ The shopkeeper refuses.                                      │
│     The price is too high to risk on a verbal promise.          │
│     (Shop can only give due for small amounts like ৳500-2,000)  │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  💔 PROBLEM: Without verified history, he cannot access         │
│     high-value credit, causing him to lose his income source.   │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  ✅ SHOJOGI SOLUTION (Two-Tier Credit System):                  │
│  ─────────────────────────────────────────────                  │
│                                                                 │
│  💰 SMALL AMOUNT (৳500 - ৳3,000):                               │
│     → Shop gives due directly                                   │
│     → User pays back to shop                                    │
│                                                                 │
│  💰💰 LARGE AMOUNT (৳3,000+):                                   │
│     → Bank provides micro-loan                                  │
│     → 🔒 FRAUD PREVENTION: Bank pays DIRECTLY to shop           │
│     → Money NEVER touches user's hands                          │
│     → User repays bank in installments                          │
│                                                                 │
│  Kalam's Case (৳8,000 battery):                                 │
│  1. Kalam has Credit Score 695 (GOOD) from grocery payments     │
│  2. Bank approves micro-loan: ৳8,000                            │
│  3. Bank pays battery shop directly                             │
│  4. Kalam gets battery immediately                              │
│  5. Kalam repays bank ৳300/day from daily earnings              │
│                                                                 │
│  💡 RESULT: Kalam works, bank is protected, shop gets paid      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                  THE MERCHANT'S RISK                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SCENARIO 5:                                                    │
│  ──────────                                                     │
│                                                                 │
│  🏪 Jamal is a kind-hearted shopkeeper.                         │
│     He trusts customers who promise to pay back in 1-2 days.    │
│     He gives "due" easily without checking their history.       │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  📉 Many customers don't return or delay payment indefinitely.  │
│     Jamal loses track of who owes what.                         │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  💸 His shop runs out of cash (capital stuck in dues).          │
│     He cannot restock goods and faces bankruptcy.               │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  💔 PROBLEM: Unverified lending and lack of digital tracking    │
│     puts the merchant's business at severe risk.                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Key Pain Points

| # | Pain Point | Description | Affected Population |
|---|------------|-------------|---------------------|
| 1 | **Stagnant Income vs. Inflation** | Target demographic struggles with cash flow for daily essentials | 60% of population |
| 2 | **Merchant Risk** | Shopkeepers hesitate to extend credit to unknown customers | 5M+ small shops |
| 3 | **Emergency Inaccessibility** | During emergencies in unfamiliar areas, users can't access credit | Everyone |
| 4 | **No Financial Records** | Cash-based workers (rickshaw pullers, day laborers) are invisible to banks | 40M+ workers |
| 5 | **Geographic Lock-in** | Moving to new area means rebuilding trust from zero | Urban migrants |
| 6 | **Paper-Based Ledgers** | Shops use paper "khata" — easily lost, no analytics, no verification | 95% of shops |
| 7 | **Predatory Alternatives** | Rejection forces users to loan sharks (Mahajan) with 10-20% monthly interest | Low-income families |
| 8 | **Social Dignity** | Asking for credit verbally is embarrassing; public rejection is humiliating | Middle class |
| 9 | **Capital Stagnation** | Merchants' working capital gets stuck in unrecovered dues, preventing restocking | Small retailers |

### 2.3 Market Size

```
┌─────────────────────────────────────────────────────────────────┐
│                      MARKET OPPORTUNITY                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Bangladesh Population:           170 Million                   │
│  Middle/Lower-Middle Class:       ~100 Million (60%)            │
│  Adults relying on Baki:          ~50 Million                   │
│  Local Shops (Potential):         ~5 Million                    │
│  Estimated Annual Baki Volume:    ৳50,000+ Crore                │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  Unbanked/Underbanked Adults:     ~60 Million                   │
│  MFI Market Size:                 ৳1,50,000 Crore               │
│  Potential Digital Lending TAM:   ৳10,000+ Crore                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Our Solution

### 3.1 Platform Overview

SHOJOGI is a web and mobile platform that creates a **trust bridge** between three key stakeholders:

```
                         ┌─────────────────┐
                         │     SHOJOGI     │
                         │    PLATFORM     │
                         │                 │
                         │  ┌───────────┐  │
                         │  │  Credit   │  │
                         │  │  Scoring  │  │
                         │  │  Engine   │  │
                         │  └───────────┘  │
                         └────────┬────────┘
                                  │
            ┌─────────────────────┼─────────────────────┐
            │                     │                     │
            ▼                     ▼                     ▼
     ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
     │  CUSTOMERS  │       │  MERCHANTS  │       │    BANKS    │
     │   (Users)   │◄─────►│   (Shops)   │◄─────►│  (Lenders)  │
     │             │       │             │       │             │
     │ • Get Score │       │ • Verify    │       │ • Access    │
     │ • Use Credit│       │ • Issue     │       │   Data      │
     │ • Get Loans │       │   Credit    │       │ • Lend      │
     └─────────────┘       └─────────────┘       └─────────────┘
```

---

### 3.2 User Registration Process

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER REGISTRATION FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    PAGE 1: BASIC INFO                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📝 First Name *          [________________]            │   │
│  │  📝 Last Name *           [________________]            │   │
│  │  👤 Username *            [________________]            │   │
│  │  📧 Email *               [________________]            │   │
│  │  � Password *            [________________]            │   │
│  │  🔐 Confirm Password *    [________________]            │   │
│  │  �📱 Phone Number *        [________________]            │   │
│  │  📅 Date of Birth *       [__/__/____]                  │   │
│  │                                                         │   │
│  │                              [NEXT →]                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
|
|
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  PAGE 2: PERSONAL DETAILS                │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                                                         │   │
│  │  ──── PRESENT ADDRESS ─────────────────────────────     │   │
│  │                                                         │   │
│  │  🏠 Division *            [▼ Select Division    ]       │   │
│  │                           (Dhaka, Chittagong, etc.)     │   │
│  │                                                         │   │
│  │  🏠 District *            [▼ Select District    ]       │   │
│  │                           (Loads based on Division)     │   │
│  │                                                         │   │
│  │  🏠 Thana/Upazila *       [▼ Select Thana       ]       │   │
│  │                           (Loads based on District)     │   │
│  │                                                         │   │
│  │  🏠 Post Office *         [▼ Select Post Office ]       │   │
│  │                           (Loads based on Thana)        │   │
│  │                                                         │   │
│  │  🏠 Detailed Address *    [________________________]    │   │
│  │                           (House/Road/Village/Area)     │   │
│  │                                                         │   │
│  │  ──── PERMANENT ADDRESS ───────────────────────────     │   │
│  │                                                         │   │
│  │  ☐ Same as Present Address                              │   │
│  │                                                         │   │
│  │  🏡 Division *            [▼ Select Division    ]       │   │
│  │                                                         │   │
│  │  🏡 District *            [▼ Select District    ]       │   │
│  │                                                         │   │
│  │  🏡 Thana/Upazila *       [▼ Select Thana       ]       │   │
│  │                                                         │   │
│  │  🏡 Post Office *         [▼ Select Post Office ]       │   │
│  │                                                         │   │
│  │  🏡 Detailed Address *    [________________________]    │   │
│  │                           (House/Road/Village/Area)     │   │
│  │                                                         │   │
│  │             [← BACK]           [NEXT →]                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
|
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  PAGE 3: NID VERIFICATION                │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🆔 NID Number *          [________________]            │   │
│  │                                                         │   │
│  │  📷 NID Front Image *     [UPLOAD IMAGE]                │   │
│  │     ┌─────────────────┐                                 │   │
│  │     │   NID FRONT     │                                 │   │
│  │     │   [Preview]     │                                 │   │
│  │     └─────────────────┘                                 │   │
│  │                                                         │   │
│  │  📷 NID Back Image *      [UPLOAD IMAGE]                │   │
│  │     ┌─────────────────┐                                 │   │
│  │     │   NID BACK      │                                 │   │
│  │     │   [Preview]     │                                 │   │
│  │     └─────────────────┘                                 │   │
│  │                                                         │   │
│  │             [← BACK]           [SUBMIT]                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  EMAIL VERIFICATION                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📨 Verification email sent to: user@email.com          │   │
│  │                                                         │   │
│  │  Please check your inbox and click the verification     │   │
│  │  link to complete your registration.                    │   │
│  │                                                         │   │
│  │  [RESEND EMAIL]                                         │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ✅ REGISTRATION COMPLETE                │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Welcome to SHOJOGI!                                 │   │
│  │                                                         │   │
│  │  Your account has been created successfully.            │   │
│  │  Starting Credit Score: 300 (New User)                  │   │
│  │                                                         │   │
│  │  [GO TO DASHBOARD]                                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**User Registration Form Fields:**

| Page | Field | Type | Required | Validation |
| --- | --- | --- | --- | --- |
| **Page 1** | First Name | Text | ✅ | Min 2 characters |
| | Last Name | Text | ✅ | Min 2 characters |
| | Username | Text | ✅ | Unique, 4-20 chars, alphanumeric |
| | Email | Email | ✅ | Valid email format, unique |
| | Password | Password | ✅ | Min 8 chars, 1 uppercase, 1 number, 1 special |
| | Confirm Password | Password | ✅ | Must match password |
| | Phone Number | Text | ✅ | 11 digits, starts with 01 |
| | Date of Birth | Date | ✅ | Must be 18+ years old |
| **Page 2** | Division | Dropdown | ✅ | Must select from list |
| | District | Dropdown | ✅ | Must select from list (based on Division) |
| | Thana/Upazila | Dropdown | ✅ | Must select from list (based on District) |
| | Post Office | Dropdown | ✅ | Must select from list (based on Thana) |
| | Detailed Address | Text | ✅ | Min 10 characters |
| | Permanent Division | Dropdown | ✅ | Must select from list |
| | Permanent District | Dropdown | ✅ | Must select from list |
| | Permanent Thana | Dropdown | ✅ | Must select from list |
| | Permanent Post Office | Dropdown | ✅ | Must select from list |
| | Permanent Detailed Address | Text | ✅ | Min 10 characters |
| **Page 3** | NID Number | Text | ✅ | 10 or 17 digits |
| | NID Front Image | Image | ✅ | JPG/PNG, max 5MB |
| | NID Back Image | Image | ✅ | JPG/PNG, max 5MB |

---

### 3.2.1 User Login Process

```
┌─────────────────────────────────────────────────────────────────┐
│                       USER LOGIN FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   STEP 1: CREDENTIALS                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                    🔐 USER LOGIN                        │   │
│  │                                                         │   │
│  │  👤 Email or Username *   [________________]            │   │
│  │                                                         │   │
│  │  🔑 Password *            [________________]            │   │
│  │                                                         │   │
│  │  ☐ Remember me                                          │   │
│  │                                                         │   │
│  │                        [LOGIN]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  Forgot Password?  |  Don't have an account? Register   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If credentials valid)                       │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              STEP 2: EMAIL VERIFICATION (2FA)            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📧 Two-Step Verification                               │   │
│  │                                                         │   │
│  │  A 6-digit verification code has been sent to:          │   │
│  │  r***m@email.com                                        │   │
│  │                                                         │   │
│  │  🔢 Enter Code *          [__ __ __ __ __ __]           │   │
│  │                                                         │   │
│  │  Code expires in: 05:00                                 │   │
│  │                                                         │   │
│  │                       [VERIFY]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  Didn't receive code?  [RESEND CODE]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If code verified)                           │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   ✅ LOGIN SUCCESSFUL                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Welcome back, [Username]!                           │   │
│  │                                                         │   │
│  │  Redirecting to dashboard...                            │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**User Login Fields:**

| Step | Field | Type | Required | Validation |
|------|-------|------|----------|------------|
| **Step 1** | Email or Username | Text | ✅ | Must exist in database |
| | Password | Password | ✅ | Must match stored hash |
| | Remember Me | Checkbox | ❌ | Extends session to 30 days |
| **Step 2** | Verification Code | Number | ✅ | 6 digits, expires in 5 mins |

**Login Security Rules:**

- ❌ 5 failed attempts → Account locked for 15 minutes
- ❌ 10 failed attempts → Account locked for 1 hour
- ❌ 20 failed attempts → Account requires admin unlock
- ✅ 2FA code valid for 5 minutes only
- ✅ New code invalidates previous codes

---

### 3.3 Shop Registration Process

```
┌─────────────────────────────────────────────────────────────────┐
│                    SHOP REGISTRATION FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ⚠️ PREREQUISITE: Owner must have a verified USER account       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  PAGE 1: SHOP INFORMATION                │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🏪 Shop Name *           [________________]            │   │
│  │  📧 Shop Email *          [________________]            │   │
│  │  � Shop Password *       [________________]            │   │
│  │  🔐 Confirm Password *    [________________]            │   │
│  │  �📱 Shop Phone *          [________________]            │   │
│  │  🏷️ Shop Type *           [▼ Select Category]           │   │
│  │     ├─ Grocery                                          │   │
│  │     ├─ Pharmacy                                         │   │
│  │     ├─ Electronics                                      │   │
│  │     ├─ Hardware                                         │   │
│  │     ├─ Clothing                                         │   │
│  │     ├─ Vegetables                                       │   │
│  │     └─ Other                                            │   │
│  │  📍 Shop Address *        [________________]            │   │
│  │                                                         │   │
│  │                              [NEXT →]                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                PAGE 2: OWNER & DOCUMENTS                 │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  👤 Owner Username *      [________________]            │   │
│  │     (Must be existing verified user)                    │   │
│  │                                                         │   │
│  │  🔢 TIN Number *          [________________]            │   │
│  │                                                         │   │
│  │  📄 Trade License No. *   [________________]            │   │
│  │                                                         │   │
│  │  📷 TIN Certificate *     [UPLOAD IMAGE]                │   │
│  │     ┌─────────────────┐                                 │   │
│  │     │ TIN CERTIFICATE │                                 │   │
│  │     │   [Preview]     │                                 │   │
│  │     └─────────────────┘                                 │   │
│  │                                                         │   │
│  │  📷 Trade License *       [UPLOAD IMAGE]                │   │
│  │     ┌─────────────────┐                                 │   │
│  │     │ TRADE LICENSE   │                                 │   │
│  │     │   [Preview]     │                                 │   │
│  │     └─────────────────┘                                 │   │
│  │                                                         │   │
│  │             [← BACK]           [SUBMIT]                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  EMAIL VERIFICATION                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📨 Verification email sent to: shop@email.com          │   │
│  │                                                         │   │
│  │  Please verify your shop email to proceed.              │   │
│  │                                                         │   │
│  │  [RESEND EMAIL]                                         │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ⏳ PENDING APPROVAL                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📋 Your shop registration request has been submitted!  │   │
│  │                                                         │   │
│  │  Status: 🟡 PENDING ADMIN REVIEW                        │   │
│  │                                                         │   │
│  │  Our team will verify your documents and approve        │   │
│  │  your shop within 24-48 hours.                          │   │
│  │                                                         │   │
│  │  You will receive an email notification once approved.  │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                     (Admin Reviews Request)                     │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ✅ SHOP APPROVED                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Congratulations! Your shop has been approved!       │   │
│  │                                                         │   │
│  │  Shop Name: [Your Shop Name]                            │   │
│  │  Shop ID: SHJ-2024-XXXXX                                │   │
│  │  Plan: 🟢 FREE                                          │   │
│  │                                                         │   │
│  │  You can now:                                           │   │
│  │  • Add customers and record dues                        │   │
│  │  • Verify customer credit scores                        │   │
│  │  • Manage your digital khata                            │   │
│  │                                                         │   │
│  │  [GO TO SHOP DASHBOARD]                                 │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Shop Registration Form Fields:**

| Page | Field | Type | Required | Validation |
|------|-------|------|----------|------------|
| **Page 1** | Shop Name | Text | ✅ | Min 3 characters, unique |
| | Shop Email | Email | ✅ | Valid email format, unique |
| | Shop Password | Password | ✅ | Min 8 chars, 1 uppercase, 1 number, 1 special |
| | Confirm Password | Password | ✅ | Must match password |
| | Shop Phone | Text | ✅ | 11 digits, starts with 01 |
| | Shop Type | Dropdown | ✅ | Must select from list |
| | Shop Address | Text | ✅ | Min 10 characters |
| **Page 2** | Owner Username | Text | ✅ | Must exist & be verified |
| | TIN Number | Text | ✅ | 12 digits |
| | Trade License No. | Text | ✅ | Valid format |
| | TIN Certificate Image | Image | ✅ | JPG/PNG, max 5MB |
| | Trade License Image | Image | ✅ | JPG/PNG, max 5MB |

**Shop Registration Status Flow:**

```
┌─────────────────────────────────────────────────────────────────┐
│                  SHOP STATUS WORKFLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   [SUBMITTED] ──► [EMAIL VERIFIED] ──► [PENDING APPROVAL]       │
│                                              │                  │
│                          ┌───────────────────┼───────────────┐  │
│                          │                   │               │  │
│                          ▼                   ▼               ▼  │
│                    [APPROVED ✅]      [REJECTED ❌]    [MORE INFO]│
│                          │                   │               │  │
│                          ▼                   ▼               ▼  │
│                    [ACTIVE SHOP]      [NOTIFY USER]    [RE-SUBMIT]│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

Status Definitions:
• SUBMITTED      - Form submitted, awaiting email verification
• EMAIL VERIFIED - Email confirmed, awaiting admin review
• PENDING        - Under admin review (24-48 hours)
• APPROVED       - Shop is active and can operate
• REJECTED       - Documents invalid, user notified with reason
• MORE INFO      - Additional documents requested
```

---

### 3.4 Bank Registration (Admin Only)

```
┌─────────────────────────────────────────────────────────────────┐
│                BANK REGISTRATION (ADMIN DASHBOARD)              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ⚠️ ONLY PLATFORM ADMIN CAN CREATE BANK ACCOUNTS                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ADMIN DASHBOARD: ADD NEW BANK               │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🏦 BANK BASIC INFORMATION                              │   │
│  │  ─────────────────────────                              │   │
│  │  🏛️ Bank Name *           [________________]            │   │
│  │  🔤 Bank Short Code *     [________________]            │   │
│  │  📧 Bank Email *          [________________]            │   │
│  │  🔐 Password *            [________________]            │   │
│  │  🔐 Confirm Password *    [________________]            │   │
│  │  📱 Bank Phone *          [________________]            │   │
│  │  📱 Hotline Number        [________________]            │   │
│  │  🌐 Website URL           [________________]            │   │
│  │                                                         │   │
│  │  📍 BANK ADDRESS                                        │   │
│  │  ─────────────────                                      │   │
│  │  🏢 Head Office Address * [________________]            │   │
│  │  📍 City *                [________________]            │   │
│  │  📮 Postal Code *         [________________]            │   │
│  │                                                         │   │
│  │  📋 REGISTRATION DETAILS                                │   │
│  │  ───────────────────────                                │   │
│  │  🔢 Bank License No. *    [________________]            │   │
│  │  📅 License Issue Date *  [__/__/____]                  │   │
│  │  📅 License Expiry Date * [__/__/____]                  │   │
│  │  🏛️ Regulatory Authority *[Bangladesh Bank]            │   │
│  │  🔢 SWIFT Code            [________________]            │   │
│  │  🔢 Routing Number *      [________________]            │   │
│  │                                                         │   │
│  │  👤 PRIMARY CONTACT PERSON                              │   │
│  │  ─────────────────────────                              │   │
│  │  👤 Contact Name *        [________________]            │   │
│  │  📧 Contact Email *       [________________]            │   │
│  │  📱 Contact Phone *       [________________]            │   │
│  │  💼 Designation *         [________________]            │   │
│  │                                                         │   │
│  │  📷 DOCUMENTS                                           │   │
│  │  ───────────────                                        │   │
│  │  📄 Bank License Copy *   [UPLOAD PDF/IMAGE]            │   │
│  │  📄 Agreement Document *  [UPLOAD PDF]                  │   │
│  │  🖼️ Bank Logo *           [UPLOAD IMAGE]                │   │
│  │                                                         │   │
│  │  💰 LOAN SETTINGS                                       │   │
│  │  ────────────────                                       │   │
│  │  💵 Min Loan Amount *     [৳________________]           │   │
│  │  💵 Max Loan Amount *     [৳________________]           │   │
│  │  📊 Interest Rate (%) *   [________________]            │   │
│  │  📅 Max Loan Tenure *     [____ months]                 │   │
│  │  📈 Min Credit Score *    [________________]            │   │
│  │                                                         │   │
│  │              [CANCEL]        [CREATE BANK]              │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ✅ BANK ACCOUNT CREATED                 │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Bank account has been created successfully!         │   │
│  │                                                         │   │
│  │  Bank Name: [Bank Name]                                 │   │
│  │  Bank ID: BNK-2024-XXXXX                                │   │
│  │  Status: ✅ ACTIVE                                      │   │
│  │                                                         │   │
│  │  Login credentials sent to: bank@email.com              │   │
│  │                                                         │   │
│  │  [VIEW BANK DETAILS]   [ADD ANOTHER BANK]               │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Bank Registration Form Fields:**

| Section | Field | Type | Required | Validation |
|---------|-------|------|----------|------------|
| **Basic Info** | Bank Name | Text | ✅ | Min 3 characters, unique |
| | Bank Short Code | Text | ✅ | 3-10 chars, uppercase |
| | Bank Email | Email | ✅ | Valid email format, unique |
| | Password | Password | ✅ | Min 8 chars, 1 uppercase, 1 number, 1 special |
| | Confirm Password | Password | ✅ | Must match password |
| | Bank Phone | Text | ✅ | Valid phone number |
| | Hotline Number | Text | ❌ | Valid phone number |
| | Website URL | URL | ❌ | Valid URL format |
| **Address** | Head Office Address | Text | ✅ | Min 10 characters |
| | City | Text | ✅ | Min 2 characters |
| | Postal Code | Text | ✅ | Valid postal code |
| **Registration** | Bank License No. | Text | ✅ | Valid license format |
| | License Issue Date | Date | ✅ | Must be past date |
| | License Expiry Date | Date | ✅ | Must be future date |
| | Regulatory Authority | Text | ✅ | Default: Bangladesh Bank |
| | SWIFT Code | Text | ❌ | 8 or 11 characters |
| | Routing Number | Text | ✅ | 9 digits |
| **Contact** | Contact Name | Text | ✅ | Min 3 characters |
| | Contact Email | Email | ✅ | Valid email format |
| | Contact Phone | Text | ✅ | Valid phone number |
| | Designation | Text | ✅ | Min 2 characters |
| **Documents** | Bank License Copy | PDF/Image | ✅ | PDF/JPG/PNG, max 10MB |
| | Agreement Document | PDF | ✅ | PDF only, max 10MB |
| | Bank Logo | Image | ✅ | JPG/PNG, max 2MB |
| **Loan Settings** | Min Loan Amount | Number | ✅ | Min ৳1,000 |
| | Max Loan Amount | Number | ✅ | Max ৳50,00,000 |
| | Interest Rate | Decimal | ✅ | 0-30% |
| | Max Loan Tenure | Number | ✅ | 1-60 months |
| | Min Credit Score | Number | ✅ | 300-850 |

**Bank Account Status:**

| Status | Description |
|--------|-------------|
| 🟢 **ACTIVE** | Bank can view users and disburse loans |
| 🟡 **SUSPENDED** | Temporarily disabled by admin |
| 🔴 **INACTIVE** | Bank account deactivated |

---

### 3.4.1 Shop Login Process

```
┌─────────────────────────────────────────────────────────────────┐
│                       SHOP LOGIN FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   STEP 1: CREDENTIALS                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                    🏪 SHOP LOGIN                         │   │
│  │                                                         │   │
│  │  📧 Shop Email *          [________________]            │   │
│  │                                                         │   │
│  │  🔑 Password *            [________________]            │   │
│  │                                                         │   │
│  │  ☐ Remember me                                          │   │
│  │                                                         │   │
│  │                        [LOGIN]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  Forgot Password?  |  Register your shop                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If credentials valid)                       │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              STEP 2: EMAIL VERIFICATION (2FA)            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📧 Two-Step Verification                               │   │
│  │                                                         │   │
│  │  A 6-digit verification code has been sent to:          │   │
│  │  sh***p@email.com                                       │   │
│  │                                                         │   │
│  │  🔢 Enter Code *          [__ __ __ __ __ __]           │   │
│  │                                                         │   │
│  │  Code expires in: 05:00                                 │   │
│  │                                                         │   │
│  │                       [VERIFY]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  Didn't receive code?  [RESEND CODE]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If code verified)                           │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   ✅ LOGIN SUCCESSFUL                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Welcome back, [Shop Name]!                          │   │
│  │                                                         │   │
│  │  Plan: 🟢 FREE / 🟠 PROFESSIONAL / 🔴 ENTERPRISE        │   │
│  │                                                         │   │
│  │  Redirecting to shop dashboard...                       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Shop Login Fields:**

| Step | Field | Type | Required | Validation |
|------|-------|------|----------|------------|
| **Step 1** | Shop Email | Email | ✅ | Must exist & be approved |
| | Password | Password | ✅ | Must match stored hash |
| | Remember Me | Checkbox | ❌ | Extends session to 30 days |
| **Step 2** | Verification Code | Number | ✅ | 6 digits, expires in 5 mins |

**Shop Login Security:**

- ❌ Shop must be in **APPROVED** status to login
- ❌ PENDING or REJECTED shops cannot login
- ✅ 2FA required for every login
- ✅ Session expires after 8 hours of inactivity

---

### 3.4.2 Bank Login Process

```
┌─────────────────────────────────────────────────────────────────┐
│                       BANK LOGIN FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   STEP 1: CREDENTIALS                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                    🏦 BANK LOGIN                         │   │
│  │                                                         │   │
│  │  📧 Bank Email *          [________________]            │   │
│  │                                                         │   │
│  │  🔑 Password *            [________________]            │   │
│  │                                                         │   │
│  │                        [LOGIN]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  Forgot Password? Contact SHOJOGI Admin                 │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If credentials valid)                       │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              STEP 2: EMAIL VERIFICATION (2FA)            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📧 Two-Step Verification                               │   │
│  │                                                         │   │
│  │  A 6-digit verification code has been sent to:          │   │
│  │  ba***k@bank.com                                        │   │
│  │                                                         │   │
│  │  🔢 Enter Code *          [__ __ __ __ __ __]           │   │
│  │                                                         │   │
│  │  Code expires in: 03:00                                 │   │
│  │                                                         │   │
│  │                       [VERIFY]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  Didn't receive code?  [RESEND CODE]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If code verified)                           │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   ✅ LOGIN SUCCESSFUL                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Welcome back, [Bank Name]!                          │   │
│  │                                                         │   │
│  │  Status: ✅ ACTIVE                                      │   │
│  │  Pending Loan Requests: XX                              │   │
│  │                                                         │   │
│  │  Redirecting to bank dashboard...                       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Bank Login Fields:**

| Step | Field | Type | Required | Validation |
|------|-------|------|----------|------------|
| **Step 1** | Bank Email | Email | ✅ | Must exist & be active |
| | Password | Password | ✅ | Must match stored hash |
| **Step 2** | Verification Code | Number | ✅ | 6 digits, expires in 3 mins |

**Bank Login Security (Enhanced):**

- ❌ Bank must be in **ACTIVE** status to login
- ❌ SUSPENDED or INACTIVE banks cannot login
- ✅ 2FA code expires faster (3 mins vs 5 mins)
- ✅ Session expires after 4 hours of inactivity
- ✅ All login attempts logged for audit
- ✅ IP address recorded for security

---

### 3.5 Login Comparison Summary

| Feature | 👤 User | 🏪 Shop | 🏦 Bank |
|---------|---------|---------|---------|
| **Login ID** | Email or Username | Shop Email only | Bank Email only |
| **Password** | ✅ Required | ✅ Required | ✅ Required |
| **2FA Email** | ✅ Required | ✅ Required | ✅ Required |
| **2FA Code Expiry** | 5 minutes | 5 minutes | 3 minutes |
| **Remember Me** | ✅ Available | ✅ Available | ❌ Not allowed |
| **Session Timeout** | 24 hours | 8 hours | 4 hours |
| **Max Failed Attempts** | 5 | 5 | 3 |
| **Lockout Duration** | 15 mins | 15 mins | 30 mins |
| **Forgot Password** | Self-service | Self-service | Contact Admin |

---

### 3.6 Admin Registration & Login

```
┌─────────────────────────────────────────────────────────────────┐
│                    ADMIN ACCOUNT MANAGEMENT                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ⚠️ ADMIN ACCOUNTS ARE PRE-CREATED BY SYSTEM OWNER              │
│     (No self-registration available)                            │
│                                                                 │
│  Admin Types:                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  👑 SUPER ADMIN    │  Full system access, creates admins │   │
│  │  👔 ADMIN          │  Manage shops, banks, disputes       │   │
│  │  👁️ MODERATOR      │  View-only + approve shops           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.6.1 Admin Login Process

```
┌─────────────────────────────────────────────────────────────────┐
│                       ADMIN LOGIN FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   STEP 1: CREDENTIALS                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                    🔐 ADMIN LOGIN                        │   │
│  │                                                         │   │
│  │  👤 Admin Username *      [________________]            │   │
│  │                                                         │   │
│  │  🔑 Password *            [________________]            │   │
│  │                                                         │   │
│  │                        [LOGIN]                          │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  ⚠️ Forgot Password? Contact Super Admin                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If credentials valid)                       │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              STEP 2: EMAIL VERIFICATION (2FA)            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  📧 Two-Step Verification                               │   │
│  │                                                         │   │
│  │  A 6-digit verification code has been sent to:          │   │
│  │  ad***n@shojogi.com                                     │   │
│  │                                                         │   │
│  │  🔢 Enter Code *          [__ __ __ __ __ __]           │   │
│  │                                                         │   │
│  │  Code expires in: 02:00                                 │   │
│  │                                                         │   │
│  │                       [VERIFY]                          │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              ↓                                  │
│                    (If code verified)                           │
│                              ↓                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   ✅ LOGIN SUCCESSFUL                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Welcome, Admin [Name]!                              │   │
│  │                                                         │   │
│  │  Role: 👑 SUPER ADMIN / 👔 ADMIN / 👁️ MODERATOR         │   │
│  │  Last Login: 2024-01-15 10:30 AM                        │   │
│  │  IP: 192.168.x.x                                        │   │
│  │                                                         │   │
│  │  Redirecting to admin dashboard...                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Admin Login Fields:**

| Step | Field | Type | Required | Validation |
|------|-------|------|----------|------------|
| **Step 1** | Admin Username | Text | ✅ | Must exist in admin table |
| | Password | Password | ✅ | Must match stored hash |
| **Step 2** | Verification Code | Number | ✅ | 6 digits, expires in 2 mins |

**Admin Login Security (Strictest):**

- ✅ 2FA code expires in **2 minutes** (strictest)
- ✅ Session expires after **2 hours** of inactivity
- ✅ **3 failed attempts** → 1 hour lockout
- ✅ All login attempts logged with IP address
- ✅ Login only from **whitelisted IP addresses** (optional)
- ❌ No "Remember Me" option
- ❌ No self-service password reset

---

### 3.7 Admin Dashboard & Capabilities

```
┌─────────────────────────────────────────────────────────────────┐
│                      ADMIN DASHBOARD                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  📊 OVERVIEW                           Welcome, Admin!   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │   │
│  │  │  👤 5.2K │ │  🏪 320  │ │  🏦 12   │ │  ⚠️ 45   │   │   │
│  │  │  USERS   │ │  SHOPS   │ │  BANKS   │ │ PENDING  │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │   │
│  │                                                         │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │   │
│  │  │ ৳2.3M   │ │ ৳1.8M   │ │  🚨 8    │ │  📈 92%  │   │   │
│  │  │ TOTAL    │ │ REPAID   │ │ DISPUTES │ │ REPAY    │   │   │
│  │  │ CREDIT   │ │          │ │          │ │ RATE     │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  📋 NAVIGATION MENU                                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  👤 User Management          🏪 Shop Management          │   │
│  │  🏦 Bank Management          📊 Reports & Analytics      │   │
│  │  ⚠️ Pending Approvals        🚨 Dispute Resolution       │   │
│  │  💰 Revenue & Billing        ⚙️ System Settings          │   │
│  │  📝 Audit Logs               👑 Admin Management         │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.7.1 Admin Capabilities by Role

| Module | 👑 Super Admin | 👔 Admin | 👁️ Moderator |
|--------|----------------|----------|---------------|
| **User Management** | | | |
| View all users | ✅ | ✅ | ✅ |
| Edit user details | ✅ | ✅ | ❌ |
| Suspend/Ban user | ✅ | ✅ | ❌ |
| Delete user | ✅ | ❌ | ❌ |
| Reset user password | ✅ | ✅ | ❌ |
| **Shop Management** | | | |
| View all shops | ✅ | ✅ | ✅ |
| Approve/Reject shops | ✅ | ✅ | ✅ |
| Edit shop details | ✅ | ✅ | ❌ |
| Suspend shop | ✅ | ✅ | ❌ |
| Change shop plan | ✅ | ✅ | ❌ |
| Delete shop | ✅ | ❌ | ❌ |
| **Bank Management** | | | |
| View all banks | ✅ | ✅ | ✅ |
| Create bank account | ✅ | ❌ | ❌ |
| Edit bank details | ✅ | ✅ | ❌ |
| Suspend/Activate bank | ✅ | ❌ | ❌ |
| Delete bank | ✅ | ❌ | ❌ |
| **Dispute Resolution** | | | |
| View disputes | ✅ | ✅ | ✅ |
| Resolve disputes | ✅ | ✅ | ❌ |
| Issue refunds | ✅ | ✅ | ❌ |
| **Reports & Analytics** | | | |
| View dashboard | ✅ | ✅ | ✅ |
| Export reports | ✅ | ✅ | ❌ |
| View revenue | ✅ | ✅ | ❌ |
| **System Settings** | | | |
| View settings | ✅ | ✅ | ❌ |
| Modify settings | ✅ | ❌ | ❌ |
| View audit logs | ✅ | ✅ | ❌ |
| **Admin Management** | | | |
| Create new admin | ✅ | ❌ | ❌ |
| Edit admin roles | ✅ | ❌ | ❌ |
| Delete admin | ✅ | ❌ | ❌ |

---

#### 3.7.2 Shop Approval Workflow (Admin)

```
┌─────────────────────────────────────────────────────────────────┐
│                   SHOP APPROVAL WORKFLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  📋 PENDING SHOP APPROVALS                    [45 NEW]   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🏪 Rahim General Store                                 │   │
│  │  ────────────────────────────────────                   │   │
│  │  📍 Mirpur-10, Dhaka                                    │   │
│  │  📧 rahim.store@email.com                               │   │
│  │  📱 01712345678                                         │   │
│  │  📅 Applied: 2024-01-14                                 │   │
│  │                                                         │   │
│  │  📎 Attachments:                                        │   │
│  │  [View Trade License] [View NID] [View Shop Photo]      │   │
│  │                                                         │   │
│  │  [✅ APPROVE]  [❌ REJECT]  [📝 REQUEST MORE INFO]       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ❌ REJECTION REASON (if rejecting)                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Reason: [Select Reason ▼]                              │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ○ Invalid Trade License                         │   │   │
│  │  │ ○ NID does not match                            │   │   │
│  │  │ ○ Incomplete documents                          │   │   │
│  │  │ ○ Suspicious activity detected                  │   │   │
│  │  │ ○ Duplicate registration                        │   │   │
│  │  │ ○ Other (specify below)                         │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Additional Comments:                                   │   │
│  │  [____________________________________]                 │   │
│  │                                                         │   │
│  │                    [SUBMIT REJECTION]                   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 3.7.3 Dispute Resolution (Admin)

```
┌─────────────────────────────────────────────────────────────────┐
│                     DISPUTE MANAGEMENT                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  🚨 DISPUTE #1234                         Status: OPEN   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Type: Payment Not Recorded                             │   │
│  │  Filed By: 👤 User (Karim Ahmed)                        │   │
│  │  Against: 🏪 Shop (Rahman Grocery)                      │   │
│  │  Amount: ৳1,500                                         │   │
│  │  Date: 2024-01-10                                       │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  📝 User's Statement:                                   │   │
│  │  "I paid ৳1,500 on Jan 10 but shop didn't mark it       │   │
│  │   as paid. I have mobile banking receipt."              │   │
│  │                                                         │   │
│  │  📎 [View Receipt Image]                                │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  🏪 Shop's Response:                                    │   │
│  │  "We didn't receive any payment. Customer is lying."    │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  📊 Transaction History:                                │   │
│  │  [View All Transactions Between User & Shop]            │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │                                                         │   │
│  │  Admin Decision:                                        │   │
│  │  ○ Favor User (Mark as Paid, warn shop)                 │   │
│  │  ○ Favor Shop (Reject user's claim)                     │   │
│  │  ○ Partial Resolution (specify below)                   │   │
│  │  ○ Need More Information                                │   │
│  │                                                         │   │
│  │  Resolution Notes:                                      │   │
│  │  [____________________________________]                 │   │
│  │                                                         │   │
│  │  [RESOLVE DISPUTE]                                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Dispute Types:**

| # | Dispute Type | Filed By | Description |
|---|--------------|----------|-------------|
| 1 | Payment Not Recorded | User | User claims paid but shop didn't mark |
| 2 | Wrong Amount | User/Shop | Incorrect amount entered |
| 3 | Fake Transaction | User | Transaction user never made |
| 4 | Non-Payment | Shop | User claims paid but shop says not received |
| 5 | Quality Issue | User | Product was defective |
| 6 | Account Compromise | User/Shop | Unauthorized activity on account |

---

#### 3.7.4 Admin Audit Logs

```
┌─────────────────────────────────────────────────────────────────┐
│                        AUDIT LOGS                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Filter: [All Actions ▼] [All Admins ▼] [Date Range 📅]        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Timestamp           │ Admin    │ Action     │ Details   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ 2024-01-15 14:32   │ admin01  │ APPROVE    │ Shop #456 │   │
│  │ 2024-01-15 14:28   │ admin02  │ SUSPEND    │ User #789 │   │
│  │ 2024-01-15 14:15   │ superadm │ CREATE     │ Bank #13  │   │
│  │ 2024-01-15 13:50   │ admin01  │ RESOLVE    │ Dispute   │   │
│  │ 2024-01-15 13:30   │ admin02  │ REJECT     │ Shop #457 │   │
│  │ 2024-01-15 12:00   │ superadm │ LOGIN      │ IP: x.x.x │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [EXPORT CSV]  [EXPORT PDF]                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Logged Actions:**

- All admin logins/logouts
- User account changes (suspend, ban, delete)
- Shop approvals/rejections
- Bank account creation/modification
- Dispute resolutions
- System setting changes
- Report exports

---

#### 3.7.5 Admin Database Schema

```sql
-- Admin Table
CREATE TABLE admins (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('SUPER_ADMIN', 'ADMIN', 'MODERATOR') NOT NULL,
    phone VARCHAR(15),
    status ENUM('ACTIVE', 'SUSPENDED', 'INACTIVE') DEFAULT 'ACTIVE',
    last_login DATETIME,
    last_login_ip VARCHAR(45),
    failed_login_attempts INT DEFAULT 0,
    lockout_until DATETIME NULL,
    created_by INT REFERENCES admins(admin_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Admin Audit Log Table
CREATE TABLE admin_audit_logs (
    log_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT REFERENCES admins(admin_id),
    action_type ENUM('LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 
                     'APPROVE', 'REJECT', 'SUSPEND', 'RESOLVE', 'EXPORT') NOT NULL,
    target_type ENUM('USER', 'SHOP', 'BANK', 'DISPUTE', 'ADMIN', 'SETTING') NOT NULL,
    target_id INT,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger: Log all admin actions
DELIMITER //
CREATE TRIGGER log_admin_action
AFTER INSERT ON admin_audit_logs
FOR EACH ROW
BEGIN
    -- Send notification if critical action
    IF NEW.action_type IN ('DELETE', 'SUSPEND') THEN
        INSERT INTO admin_notifications (admin_id, message, created_at)
        VALUES (1, CONCAT('Critical action: ', NEW.action_type, ' on ', 
                NEW.target_type, ' #', NEW.target_id), NOW());
    END IF;
END //
DELIMITER ;
```

---

### 3.8 How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                      HOW SHOJOGI WORKS                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  STEP 1: DIGITIZE                                               │
│  ─────────────────                                              │
│  Shop records credit transactions in app                        │
│  (Replaces paper khata)                                         │
│                                                                 │
│  → SOLVES: Jamal's tracking problem (Scenario 5)                │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  STEP 2: SCORE                                                  │
│  ─────────────                                                  │
│  Platform analyzes repayment patterns                           │
│  Generates dynamic Credit Score (300-850)                       │
│                                                                 │
│  → SOLVES: Kalam's verbal promise issue (Scenario 4)            │
│    (Bank pays shop directly — fraud prevention)                 │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  STEP 3: VERIFY                                                 │
│  ─────────────                                                  │
│  Any partner merchant scans user's QR code                      │
│  Sees creditworthiness instantly                                │
│                                                                 │
│  → SOLVES: Rahim's emergency denial (Scenario 1)                │
│  → SOLVES: Karim's relocation problem (Scenario 2)              │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  STEP 4: EXTEND                                                 │
│  ──────────────                                                 │
│  Merchant confidently issues credit to verified user            │
│  User accesses credit anywhere in the network                   │
│                                                                 │
│  📊 TWO-TIER CREDIT SYSTEM:                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  SMALL AMOUNT (৳500-৳3,000)  │  LARGE AMOUNT (৳3,000+)  │   │
│  │  ─────────────────────────── │  ────────────────────────│   │
│  │  Shop gives due directly     │  Bank provides loan      │   │
│  │  User → pays → Shop          │  Bank → pays → Shop      │   │
│  │                              │  User → repays → Bank    │   │
│  │  (Traditional Baki,          │  (Fraud prevention:      │   │
│  │   but digitized)             │   money never to user)   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│                          ↓                                      │
│                                                                 │
│  STEP 5: GROW                                                   │
│  ───────────                                                    │
│  Banks use SHOJOGI data for micro-lending                       │
│  Users graduate from store credit to formal loans               │
│                                                                 │
│  → SOLVES: Salma's bank rejection (Scenario 3)                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 The Trust Portability Model

```
┌─────────────────────────────────────────────────────────────────┐
│                   TRUST PORTABILITY MODEL                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   LOCAL      │    │   SHOJOGI    │    │    ANY       │      │
│  │   SHOP       │───►│   PLATFORM   │───►│   PARTNER    │      │
│  │              │    │              │    │   MERCHANT   │      │
│  │ (Builds      │    │ (Stores &    │    │              │      │
│  │  Trust)      │    │  Scores)     │    │ (Verifies)   │      │
│  └──────────────┘    └──────────────┘    └──────────────┘      │
│                                                                 │
│  User Actions:        Platform Actions:   Merchant Actions:     │
│  ✓ Pay on time        ✓ Record txn        ✓ Scan QR            │
│  ✓ Build history      ✓ Calculate score   ✓ See score          │
│  ✓ Be reliable        ✓ Update in real    ✓ Check limit        │
│                         time              ✓ Extend credit      │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  RESULT: User's reputation travels with them                    │
│          Trust is now a PORTABLE ASSET                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.4 How SHOJOGI Solves Each Problem

| Scenario | Problem | SHOJOGI Solution |
|----------|---------|------------------|
| **Rahim (Medical Emergency)** | 5 years of trust worthless at new pharmacy | QR code shows verified score → Credit approved |
| **Karim (Relocation)** | Stranger in new city despite good history | Portable trust score travels with him |
| **Salma (Invisible Borrower)** | Bank rejects her — no formal credit history | SHOJOGI data serves as alternative credit report |
| **Kalam (Livelihood Trap)** | Battery shop won't trust verbal promise | Large amount (৳8,000) → Bank pays shop directly, Kalam repays bank |
| **Jamal (Merchant's Risk)** | Loses track of dues, faces bankruptcy | Digital khata + customer score verification |

---

## 4. Feature Specifications

### 4.0 Subscription Tier Legend

```
┌─────────────────────────────────────────────────────────────────┐
│              💎 SUBSCRIPTION MODEL                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                         │   │
│  │   💚 USERS ARE 100% FREE - ALWAYS! 💚                   │   │
│  │                                                         │   │
│  │   SHOJOGI is FREE for all users. No hidden charges.     │   │
│  │   All 99 user features are available at no cost.        │   │
│  │                                                         │   │
│  │   Why? Because users are building credit history -      │   │
│  │   they should never pay for financial inclusion!        │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════════ │
│                                                                 │
│  REVENUE MODEL: Shops pay subscription for business tools       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  TIER MARKERS (FOR SHOP FEATURES ONLY)                   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🆓 FREE        - Basic shop features (50 customers)    │   │
│  │  🔷 PRO         - Professional tier (500 customers)     │   │
│  │  🔶 ENTERPRISE  - Enterprise tier (Unlimited)           │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            🏪 SHOP SUBSCRIPTION PLANS                    │   │
│  ├──────────────────┬──────────────────┬───────────────────┤   │
│  │    🆓 FREE       │    🔷 PRO        │   🔶 ENTERPRISE   │   │
│  │    ৳0/month      │    ৳499/month    │   ৳1,499/month    │   │
│  ├──────────────────┼──────────────────┼───────────────────┤   │
│  │ ✅ 50 Customers  │ ✅ 500 Customers │ ✅ Unlimited      │   │
│  │ ✅ Basic Verify  │ ✅ Full History  │ ✅ Advanced Verify│   │
│  │ ✅ Manual Entry  │ ✅ Bulk Entry    │ ✅ API Access     │   │
│  │ ✅ Basic Reports │ ✅ Detailed Rpts │ ✅ Custom Reports │   │
│  │ ❌ Export        │ ✅ Export PDF    │ ✅ Export All     │   │
│  │ ❌ Multi-Staff   │ ✅ 3 Staff Acc.  │ ✅ Unlimited Staff│   │
│  │ ✅ Email Support │ ✅ Chat Support  │ ✅ Dedicated Mgr. │   │
│  │ ❌ Analytics     │ ✅ Basic Analyt. │ ✅ Adv. Analytics │   │
│  │ ❌ SMS Reminders │ ✅ Bulk SMS      │ ✅ Auto Reminders │   │
│  └──────────────────┴──────────────────┴───────────────────┘   │
│                                                                 │
│  WHY SHOPS PAY:                                                 │
│  • Shops EARN MONEY by giving credit to customers               │
│  • SHOJOGI helps shops reduce risk & manage dues                │
│  • Higher tiers = More customers = More business                │
│  • It's a business tool investment, not a fee                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.1 User (Customer) Feature List

```
┌─────────────────────────────────────────────────────────────────┐
│                    👤 USER MODULE OVERVIEW                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  The User is the PRIMARY beneficiary of SHOJOGI platform.       │
│  Users can build credit history, access dues from shops,        │
│  and qualify for micro-loans from partner banks.                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    USER CAPABILITIES                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  📱 Account Management     │  💳 Credit & Transactions   │   │
│  │  📊 Credit Score           │  🏦 Bank Loans              │   │
│  │  🔔 Notifications          │  📍 Shop Discovery          │   │
│  │  🔒 Security & Privacy     │  📞 Support & Help          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.1 Account Management Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-ACC-001** | User Registration | Register with phone, email, NID verification | 🔴 High |
| **U-ACC-002** | Profile Management | View and edit personal information | 🔴 High |
| **U-ACC-003** | Profile Photo | Upload and update profile picture | 🟡 Medium |
| **U-ACC-004** | Change Password | Update account password with validation | 🔴 High |
| **U-ACC-005** | Change Email | Update email with verification | 🟡 Medium |
| **U-ACC-006** | Change Phone | Update phone with OTP verification | 🟡 Medium |
| **U-ACC-007** | Account Deactivation | Temporarily deactivate account | 🟢 Low |
| **U-ACC-008** | Account Deletion | Permanently delete account (GDPR compliance) | 🟡 Medium |
| **U-ACC-009** | Login History | View all login sessions with device info | 🟡 Medium |
| **U-ACC-010** | Session Management | View active sessions, logout from devices | 🟡 Medium |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  U-ACC-002: PROFILE MANAGEMENT                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    👤 MY PROFILE                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │      ┌───────┐                                          │   │
│  │      │  📷   │  [Change Photo]                          │   │
│  │      └───────┘                                          │   │
│  │                                                         │   │
│  │  ──── PERSONAL INFORMATION ────────────────────────     │   │
│  │                                                         │   │
│  │  Full Name:        Karim Ahmed           [Edit ✏️]      │   │
│  │  Username:         @karim_ahmed          [Edit ✏️]      │   │
│  │  Date of Birth:    15 March 1990         [🔒 Locked]    │   │
│  │  Gender:           Male                  [🔒 Locked]    │   │
│  │  NID Number:       199012XXXXX           [🔒 Verified]  │   │
│  │                                                         │   │
│  │  ──── CONTACT INFORMATION ─────────────────────────     │   │
│  │                                                         │   │
│  │  Email:            kar***@email.com      [Change 📧]    │   │
│  │  Phone:            017XXXXXX89           [Change 📱]    │   │
│  │  Address:          Mirpur-10, Dhaka      [Edit ✏️]      │   │
│  │                                                         │   │
│  │  ──── ACCOUNT STATUS ──────────────────────────────     │   │
│  │                                                         │   │
│  │  Account Created:  15 Jan 2023                          │   │
│  │  Verification:     ✅ NID Verified                      │   │
│  │  Account Status:   🟢 Active                            │   │
│  │                                                         │   │
│  │                      [SAVE CHANGES]                     │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  BUSINESS RULES:                                                │
│  • NID, DOB, Gender cannot be changed after verification        │
│  • Email/Phone change requires OTP verification                 │
│  • Username can be changed once every 30 days                   │
│  • All changes logged in audit trail                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.2 Credit Score Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-SCR-001** | View Credit Score | Display current credit score (300-850) | 🔴 High |
| **U-SCR-002** | Score Breakdown | Show factors affecting score | 🔴 High |
| **U-SCR-003** | Score History | Graph showing score changes over time | 🟡 Medium |
| **U-SCR-004** | Score Simulation | "What if" calculator for score impact | 🟢 Low |
| **U-SCR-005** | Credit Limit Display | Show maximum borrowing capacity | 🔴 High |
| **U-SCR-006** | Score Badges | Visual trust badges based on score tier | 🟡 Medium |
| **U-SCR-007** | Score Sharing | Share score via QR code | 🔴 High |
| **U-SCR-008** | Score Alerts | Notifications when score changes | 🟡 Medium |
| **U-SCR-009** | Improvement Tips | Personalized tips to improve score | 🟡 Medium |
| **U-SCR-010** | Score Comparison | Anonymous comparison with similar users | 🟢 Low |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  U-SCR-001 & U-SCR-002: CREDIT SCORE DASHBOARD                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 📊 MY CREDIT SCORE                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │              ┌─────────────────────┐                    │   │
│  │              │                     │                    │   │
│  │              │        720          │                    │   │
│  │              │       ━━━━━         │                    │   │
│  │              │     🟢 GOOD         │                    │   │
│  │              │                     │                    │   │
│  │              └─────────────────────┘                    │   │
│  │                                                         │   │
│  │   300 ────────────────|────────────────── 850           │   │
│  │   Poor    Fair    Good    V.Good    Excellent           │   │
│  │                                                         │   │
│  │  ──── SCORE BREAKDOWN ─────────────────────────────     │   │
│  │                                                         │   │
│  │  Payment History (25%)      ████████████████░░░░ 85%    │   │
│  │  Account Age (15%)          ██████████████░░░░░░ 70%    │   │
│  │  Transaction Volume (15%)   ████████████░░░░░░░░ 60%    │   │
│  │  Merchant Diversity (10%)   ██████████████████░░ 90%    │   │
│  │  Repayment Speed (15%)      ████████████████████ 95%    │   │
│  │  Credit Utilization (10%)   ██████████████░░░░░░ 72%    │   │
│  │  Consistency Index (10%)    ████████████████░░░░ 80%    │   │
│  │                                                         │   │
│  │  ──── YOUR CREDIT LIMITS ──────────────────────────     │   │
│  │                                                         │   │
│  │  🏪 Shop Credit Limit:      ৳5,000                      │   │
│  │  🏦 Bank Loan Eligible:     ৳25,000                     │   │
│  │  📊 Current Outstanding:    ৳1,200                      │   │
│  │  ✅ Available Credit:       ৳3,800                      │   │
│  │                                                         │   │
│  │  [📈 View History]  [📤 Share Score]  [💡 Improve Tips] │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  SCORE TIERS:                                                   │
│  • 300-499: 🔴 Poor      (Credit Denied)                        │
│  • 500-599: 🟠 Fair      (Limited Credit: ৳500-1,000)           │
│  • 600-699: 🟡 Good      (Standard Credit: ৳1,000-3,000)        │
│  • 700-799: 🟢 Very Good (Enhanced Credit: ৳3,000-10,000)       │
│  • 800-850: 🔵 Excellent (Premium Credit: ৳10,000+)             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-SCR-007: QR CODE SCORE SHARING                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  📤 SHARE MY SCORE                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │              ┌─────────────────────┐                    │   │
│  │              │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │                    │   │
│  │              │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │                    │   │
│  │              │ ▓▓▓  QR CODE  ▓▓▓ │                    │   │
│  │              │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │                    │   │
│  │              │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │                    │   │
│  │              └─────────────────────┘                    │   │
│  │                                                         │   │
│  │  Karim Ahmed                                            │   │
│  │  Score: 720 (🟢 GOOD)                                   │   │
│  │  Valid Until: 29 Dec 2024 23:59                         │   │
│  │                                                         │   │
│  │  ⚙️ QR Settings:                                        │   │
│  │  ☑️ Show Credit Score                                   │   │
│  │  ☑️ Show Credit Limit                                   │   │
│  │  ☐ Show Transaction History (Optional)                  │   │
│  │  ☐ Show Payment Statistics (Optional)                   │   │
│  │                                                         │   │
│  │  QR Expires In: [1 Hour ▼]                              │   │
│  │                                                         │   │
│  │  [🔄 Regenerate]  [📥 Download]  [📤 Share]             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  SECURITY:                                                      │
│  • QR code expires after selected duration (1hr/24hr/7days)     │
│  • Each scan is logged with shop details                        │
│  • User can revoke QR anytime                                   │
│  • Sensitive data (NID, phone) never exposed                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.3 Transaction & Due Management Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-TXN-001** | View Active Dues | List all current unpaid dues | 🔴 High |
| **U-TXN-002** | Transaction History | Complete history of all transactions | 🔴 High |
| **U-TXN-003** | Transaction Details | View individual transaction details | 🔴 High |
| **U-TXN-004** | Approve Transaction | Confirm shop-initiated transaction (2FA) | 🔴 High |
| **U-TXN-005** | Reject Transaction | Reject unauthorized transactions | 🔴 High |
| **U-TXN-006** | Auto Payment Confirmation | Payment auto-confirmed when shop marks paid (user cannot mark) | 🔴 High |
| **U-TXN-007** | Due Reminders | View upcoming payment deadlines | 🟡 Medium |
| **U-TXN-008** | Payment Schedule | Set custom payment schedules | 🟡 Medium |
| **U-TXN-009** | Transaction Search | Search/filter transactions | 🟡 Medium |
| **U-TXN-010** | Export Statement | Download transaction statement (PDF/CSV) | 🟢 Low |
| **U-TXN-011** | Dispute Transaction | Raise dispute on incorrect transaction | 🔴 High |
| **U-TXN-012** | Receipt View | View digital receipt for each transaction | 🟡 Medium |
| **U-TXN-013** | Weekly Report | View weekly transaction summary & statistics | 🟡 Medium |
| **U-TXN-014** | Monthly Report | View monthly transaction summary & statistics | 🟡 Medium |
| **U-TXN-015** | Yearly Report | View yearly transaction summary & statistics | 🟡 Medium |
| **U-TXN-016** | Credit Earned Per Transaction | View credit score points earned from each transaction | 🔴 High |
| **U-TXN-017** | Receive Shop Review | View reviews given by shops after transactions | 🟡 Medium |
| **U-TXN-018** | Give Shop Review | Write review for shop after transaction is paid | 🟡 Medium |
| **U-TXN-019** | Pay via SSLCommerz | Pay dues online using SSLCommerz payment gateway | 🔴 High |
| **U-TXN-020** | Multiple Payment Methods | Pay using bKash, Nagad, Rocket, Cards, Net Banking | 🔴 High |
| **U-TXN-021** | Payment Receipt | Get digital receipt after online payment | 🔴 High |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  U-TXN-001: ACTIVE DUES DASHBOARD                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    💳 MY ACTIVE DUES                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Total Outstanding: ৳3,450                              │   │
│  │  Credit Available:  ৳1,550 / ৳5,000                     │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 69%                   │   │
│  │                                                         │   │
│  │  ──── ACTIVE DUES (3) ─────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 Rahman Grocery                               │   │   │
│  │  │ Amount: ৳1,200    Due: 5 Jan 2025 (7 days)      │   │   │
│  │  │ Status: 🟢 On Track                             │   │   │
│  │  │ [View Details]  [💬 Chat Shop]                  │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 City Pharmacy                                │   │   │
│  │  │ Amount: ৳750     Due: 2 Jan 2025 (4 days)       │   │   │
│  │  │ Status: 🟡 Due Soon                             │   │   │
│  │  │ [View Details]  [💬 Chat Shop]                  │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 Kamal Electronics                            │   │   │
│  │  │ Amount: ৳1,500   Due: 28 Dec 2024 (OVERDUE!)    │   │   │
│  │  │ Status: 🔴 Overdue (2 days)                     │   │   │
│  │  │ [View Details]  [💬 Chat Shop]                  │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Sort By: [Due Date ▼]  Filter: [All Shops ▼]          │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  DUE STATUS INDICATORS:                                         │
│  • 🟢 On Track: More than 7 days until due date                 │
│  • 🟡 Due Soon: 1-7 days until due date                         │
│  • 🔴 Overdue: Past due date (negative score impact)            │
│                                                                 │
│  ⚠️ IMPORTANT: User CANNOT mark dues as paid.                   │
│  Payment is AUTO-CONFIRMED when shop marks it as paid.          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-TXN-004: TRANSACTION APPROVAL (2-WAY VERIFICATION)           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ⚠️ PENDING APPROVAL                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🏪 Rahman Grocery wants to record a transaction        │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │                                                 │   │   │
│  │  │  Transaction Type:  📦 Credit (Baki)            │   │   │
│  │  │  Amount:            ৳850                        │   │   │
│  │  │  Items:             "Groceries - Rice, Oil"     │   │   │
│  │  │  Date:              29 Dec 2024, 10:30 AM       │   │   │
│  │  │  Due Date:          14 Jan 2025 (15 days)       │   │   │
│  │  │  Shop Location:     Mirpur-10, Dhaka            │   │   │
│  │  │                                                 │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ⏰ Approve within: 23:45:30                            │   │
│  │                                                         │   │
│  │  ☐ I confirm I received goods worth ৳850               │   │
│  │                                                         │   │
│  │  [✅ APPROVE]              [❌ REJECT]                   │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  ⚠️ Wrong amount?  [📝 Request Correction]              │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  BUSINESS RULES:                                                │
│  • User has 24 hours to approve/reject                          │
│  • If no action, transaction auto-rejects                       │
│  • Rejected transactions don't affect credit score              │
│  • User can request amount correction before approving          │
│  • All approvals require checkbox confirmation                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-TXN-011: DISPUTE TRANSACTION                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 🚨 RAISE A DISPUTE                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Transaction ID: TXN-2024-00456                         │   │
│  │  Shop: Rahman Grocery                                   │   │
│  │  Amount: ৳1,200                                         │   │
│  │                                                         │   │
│  │  Dispute Type: [Select Reason ▼]                        │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ○ I already paid this amount                    │   │   │
│  │  │ ○ Wrong amount charged                          │   │   │
│  │  │ ○ I never made this transaction                 │   │   │
│  │  │ ○ Duplicate transaction                         │   │   │
│  │  │ ○ Product quality issue                         │   │   │
│  │  │ ○ Other                                         │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Describe the issue: *                                  │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ I paid ৳1,200 via bKash on 25 Dec but shop     │   │   │
│  │  │ hasn't marked it as paid...                     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  📎 Attach Evidence:                                    │   │
│  │  [+ Upload Receipt/Screenshot] (Max 5 files, 5MB each)  │   │
│  │                                                         │   │
│  │  ☐ I confirm this information is accurate               │   │
│  │                                                         │   │
│  │                    [SUBMIT DISPUTE]                     │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  DISPUTE PROCESS:                                               │
│  1. User submits dispute → Status: PENDING                      │
│  2. Shop notified, has 48hrs to respond                         │
│  3. If shop agrees → Auto-resolved                              │
│  4. If shop disagrees → Admin reviews (24-48hrs)                │
│  5. Admin decision is final                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-TXN-018 & U-SHP-007: GIVE SHOP REVIEW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ⭐ REVIEW THIS SHOP                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Transaction: TXN-2024-00789                            │   │
│  │  Shop: Rahman Grocery                                   │   │
│  │  Amount: ৳1,200                                         │   │
│  │  Status: ✅ PAID (28 Dec 2024)                          │   │
│  │                                                         │   │
│  │  ──── YOUR RATING ─────────────────────────────────     │   │
│  │                                                         │   │
│  │  Overall Experience: *                                  │   │
│  │  ☆ ☆ ☆ ☆ ☆  →  ⭐⭐⭐⭐⭐ (Tap to rate)                  │   │
│  │                                                         │   │
│  │  Rate Individual Aspects:                               │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Product Quality:        ⭐⭐⭐⭐⭐                │   │   │
│  │  │ Price Fairness:         ⭐⭐⭐⭐☆                │   │   │
│  │  │ Shop Behavior:          ⭐⭐⭐⭐⭐                │   │   │
│  │  │ Credit Terms:           ⭐⭐⭐⭐☆                │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Write Your Review: *                                   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Great shop! The owner is very friendly and      │   │   │
│  │  │ gives fair credit terms. Products are fresh...  │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │  (Min 20 characters, Max 500 characters)                │   │
│  │                                                         │   │
│  │  📷 Add Photos (Optional):                              │   │
│  │  [+ Add Photo] (Max 3 photos)                           │   │
│  │                                                         │   │
│  │  🏷️ Quick Tags (Optional):                              │   │
│  │  [#FriendlyStaff] [#GoodPrices] [#FreshProducts]        │   │
│  │  [#FlexibleCredit] [#QuickService] [#CleanShop]         │   │
│  │                                                         │   │
│  │  ☐ I confirm this is my honest experience               │   │
│  │                                                         │   │
│  │                    [SUBMIT REVIEW]                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  REVIEW RULES:                                                  │
│  • User can ONLY review after transaction is PAID               │
│  • One review per transaction (can edit within 7 days)          │
│  • Review is visible to all users browsing the shop             │
│  • Shop owner can respond to reviews                            │
│  • Abusive reviews can be reported and removed by admin         │
│  • Reviews help other users choose trustworthy shops            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                  MUTUAL REVIEW SYSTEM                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  After a transaction is PAID:                                   │
│                                                                 │
│       ┌──────────┐                    ┌──────────┐              │
│       │   USER   │                    │   SHOP   │              │
│       └────┬─────┘                    └────┬─────┘              │
│            │                               │                    │
│            │    Reviews Shop               │                    │
│            │──────────────────────────────►│                    │
│            │    (Quality, Service, etc.)   │                    │
│            │                               │                    │
│            │    Reviews User               │                    │
│            │◄──────────────────────────────│                    │
│            │    (Payment behavior, etc.)   │                    │
│            │                               │                    │
│       ┌────▼─────┐                    ┌────▼─────┐              │
│       │ Shop's   │                    │ User's   │              │
│       │ Profile  │                    │ Profile  │              │
│       │ Rating ⭐│                    │ Rating ⭐│              │
│       └──────────┘                    └──────────┘              │
│                                                                 │
│  BENEFITS:                                                      │
│  ✅ Users can find trustworthy shops                            │
│  ✅ Shops can identify reliable customers                       │
│  ✅ Builds transparency in the ecosystem                        │
│  ✅ Encourages good behavior from both parties                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-TXN-019/020: PAY VIA SSLCOMMERZ                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   💳 PAY YOUR DUE                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Shop: Rahman Grocery                                   │   │
│  │  Due Amount: ৳1,200                                     │   │
│  │  Due Date: 5 Jan 2025                                   │   │
│  │                                                         │   │
│  │  ──── SELECT PAYMENT METHOD ───────────────────────     │   │
│  │                                                         │   │
│  │  📱 MOBILE BANKING                                      │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  ○ 🔴 bKash                                     │   │   │
│  │  │  ○ 🟠 Nagad                                     │   │   │
│  │  │  ○ 🟣 Rocket                                    │   │   │
│  │  │  ○ 🔵 Upay                                      │   │   │
│  │  │  ○ 🟢 mCash                                     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  💳 CARDS                                               │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  ○ VISA                                         │   │   │
│  │  │  ○ MasterCard                                   │   │   │
│  │  │  ○ American Express                             │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  🏦 NET BANKING                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  ○ BRAC Bank                                    │   │   │
│  │  │  ○ Dutch-Bangla Bank                            │   │   │
│  │  │  ○ City Bank                                    │   │   │
│  │  │  ○ [View All Banks ▼]                           │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── PAYMENT SUMMARY ─────────────────────────────     │   │
│  │                                                         │   │
│  │  Due Amount:           ৳1,200.00                        │   │
│  │  Processing Fee:       ৳0.00 (FREE)                     │   │
│  │  ─────────────────────────────────                      │   │
│  │  Total Payable:        ৳1,200.00                        │   │
│  │                                                         │   │
│  │  ☐ I agree to the payment terms                         │   │
│  │                                                         │   │
│  │                   [💳 PAY NOW]                           │   │
│  │                                                         │   │
│  │  🔒 Secured by SSLCommerz                               │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│                   SSLCOMMERZ PAYMENT FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐ │
│   │  USER    │    │ SHOJOGI  │    │SSLCOMMERZ│    │  SHOP    │ │
│   └────┬─────┘    └────┬─────┘    └────┬─────┘    └────┬─────┘ │
│        │               │               │               │        │
│   1.   │ Click Pay     │               │               │        │
│        │──────────────►│               │               │        │
│        │               │               │               │        │
│   2.   │               │ Init Payment  │               │        │
│        │               │──────────────►│               │        │
│        │               │               │               │        │
│   3.   │      Redirect to SSLCommerz   │               │        │
│        │◄──────────────────────────────│               │        │
│        │               │               │               │        │
│   4.   │ Complete Payment (bKash/Card) │               │        │
│        │──────────────────────────────►│               │        │
│        │               │               │               │        │
│   5.   │               │  IPN Callback │               │        │
│        │               │◄──────────────│               │        │
│        │               │               │               │        │
│   6.   │               │ Mark as Paid  │               │        │
│        │               │───────────────────────────────►│       │
│        │               │               │               │        │
│   7.   │ Payment Success + Receipt     │               │        │
│        │◄──────────────│               │               │        │
│        │               │               │               │        │
│   └──────────┘    └──────────┘    └──────────┘    └──────────┘ │
│                                                                 │
│  FEATURES:                                                      │
│  ✅ Auto-mark as PAID when payment successful                   │
│  ✅ Instant notification to shop                                │
│  ✅ Digital receipt generated automatically                     │
│  ✅ Credit score updated immediately                            │
│  ✅ No processing fee for users                                 │
│                                                                 │
│  SUPPORTED METHODS (SSLCommerz):                                │
│  • bKash, Nagad, Rocket, Upay, mCash, SureCash, etc.            │
│  • VISA, MasterCard, AMEX debit/credit cards                    │
│  • 30+ Bank Net Banking                                         │
│  • EMI options available for large amounts                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-TXN-021: PAYMENT RECEIPT                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ✅ PAYMENT SUCCESSFUL                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                     ┌───────┐                           │   │
│  │                     │  ✓✓✓  │                           │   │
│  │                     └───────┘                           │   │
│  │                                                         │   │
│  │  ──── RECEIPT ─────────────────────────────────────     │   │
│  │                                                         │   │
│  │  Transaction ID:    TXN-2024-00789                      │   │
│  │  Payment ID:        SSL-PAY-20241229-001234             │   │
│  │  Date & Time:       29 Dec 2024, 10:45 AM               │   │
│  │                                                         │   │
│  │  Paid To:           Rahman Grocery                      │   │
│  │  Amount Paid:       ৳1,200.00                           │   │
│  │  Payment Method:    bKash (*****6789)                   │   │
│  │                                                         │   │
│  │  Status:            ✅ SUCCESS                          │   │
│  │                                                         │   │
│  │  ──── CREDIT IMPACT ───────────────────────────────     │   │
│  │                                                         │   │
│  │  ⭐ Points Earned:   +6 points                          │   │
│  │  📈 New Score:       720 (+6)                           │   │
│  │  ⚡ Early Payment:   Yes (2 days early!)                │   │
│  │                                                         │   │
│  │  [📥 Download PDF]  [📤 Share]  [🏠 Go Home]            │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.4 Shop Discovery & Interaction Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-SHP-001** | Browse Partner Shops | View list of SHOJOGI partner shops | 🔴 High |
| **U-SHP-002** | Shop Search | Search shops by name, category, location | 🔴 High |
| **U-SHP-003** | Shop Map View | View nearby shops on map | 🟡 Medium |
| **U-SHP-004** | Shop Details | View shop profile, ratings, categories | 🔴 High |
| **U-SHP-005** | Shop Categories | Filter shops by category (Grocery, Pharmacy, etc.) | 🟡 Medium |
| **U-SHP-006** | Favorite Shops | Save shops to favorites list | 🟡 Medium |
| **U-SHP-007** | Give Shop Review | Write review for shop after paid transaction | 🔴 High |
| **U-SHP-008** | View Shop Reviews | Read other users' reviews of shops | 🟡 Medium |
| **U-SHP-009** | Shop Contact | Contact shop via in-app messaging | 🟡 Medium |
| **U-SHP-010** | Shop Credit Policy | View shop's credit terms and limits | 🔴 High |
| **U-SHP-011** | Request Credit | Send credit request to new shop | 🟡 Medium |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  U-SHP-001 & U-SHP-002: SHOP DISCOVERY                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   🏪 FIND SHOPS                          │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🔍 [Search shops...                    ] [🗺️ Map]      │   │
│  │                                                         │   │
│  │  📍 Near: Mirpur-10, Dhaka  [Change Location]           │   │
│  │                                                         │   │
│  │  ──── CATEGORIES ──────────────────────────────────     │   │
│  │  [🛒 All] [🥬 Grocery] [💊 Pharmacy] [👕 Clothing]       │   │
│  │  [📱 Electronics] [🍽️ Restaurant] [⛽ Fuel] [More ▼]     │   │
│  │                                                         │   │
│  │  ──── NEARBY SHOPS (24) ───────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 Rahman Grocery           ⭐ 4.8 (234)        │   │   │
│  │  │ 📍 0.3 km away              🏷️ Grocery          │   │   │
│  │  │ 💳 Credit Available: ৳2,000-5,000              │   │   │
│  │  │ ✅ Accepts your score (720)                    │   │   │
│  │  │ [View Shop]  [♡ Save]                          │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 City Pharmacy            ⭐ 4.5 (189)        │   │   │
│  │  │ 📍 0.5 km away              🏷️ Pharmacy         │   │   │
│  │  │ 💳 Credit Available: ৳500-3,000                │   │   │
│  │  │ ✅ Accepts your score (720)                    │   │   │
│  │  │ [View Shop]  [♡ Save]                          │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 Elite Electronics        ⭐ 4.2 (67)         │   │   │
│  │  │ 📍 1.2 km away              🏷️ Electronics      │   │   │
│  │  │ 💳 Min Score Required: 750                     │   │   │
│  │  │ ⚠️ Score too low (Need 750, you have 720)      │   │   │
│  │  │ [View Shop]  [♡ Save]                          │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Sort: [Distance ▼]  [Rating] [Credit Limit]           │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.5 Bank Loan Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-BNK-001** | View Loan Eligibility | Check if eligible for bank loans | 🔴 High |
| **U-BNK-002** | Browse Loan Offers | View available loan products | 🔴 High |
| **U-BNK-003** | Loan Calculator | Calculate EMI and interest | 🟡 Medium |
| **U-BNK-004** | Apply for Loan | Submit loan application | 🔴 High |
| **U-BNK-005** | Track Application | View loan application status | 🔴 High |
| **U-BNK-006** | View Active Loans | List all active bank loans | 🔴 High |
| **U-BNK-007** | Loan Repayment Schedule | View EMI schedule | 🔴 High |
| **U-BNK-008** | Make Loan Payment | Pay loan EMI | 🔴 High |
| **U-BNK-009** | Loan History | View past loans and status | 🟡 Medium |
| **U-BNK-010** | Pre-Approved Offers | View pre-approved loan offers | 🟡 Medium |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  U-BNK-002 & U-BNK-004: LOAN MARKETPLACE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  🏦 LOAN OFFERS                          │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Your Score: 720 (🟢 Good)                              │   │
│  │  Eligible Amount: Up to ৳25,000                         │   │
│  │                                                         │   │
│  │  ──── AVAILABLE OFFERS (4) ────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏦 BRAC Bank                    ⭐ PRE-APPROVED  │   │   │
│  │  │ ──────────────────────────────────────────────  │   │   │
│  │  │ Loan Amount:    ৳5,000 - ৳20,000                │   │   │
│  │  │ Interest Rate:  12% per annum                   │   │   │
│  │  │ Tenure:         3 - 12 months                   │   │   │
│  │  │ Processing Fee: 1%                              │   │   │
│  │  │                                                 │   │   │
│  │  │ [📊 Calculate EMI]  [✅ APPLY NOW]              │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏦 City Bank                                    │   │   │
│  │  │ ──────────────────────────────────────────────  │   │   │
│  │  │ Loan Amount:    ৳10,000 - ৳50,000               │   │   │
│  │  │ Interest Rate:  14% per annum                   │   │   │
│  │  │ Tenure:         6 - 24 months                   │   │   │
│  │  │ Min Score:      700 ✅                          │   │   │
│  │  │                                                 │   │   │
│  │  │ [📊 Calculate EMI]  [APPLY]                     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  LOAN FLOW (Large Amount via Bank):                             │
│  1. User applies → Bank reviews (based on SHOJOGI score)        │
│  2. If approved → Bank pays DIRECTLY to shop                    │
│  3. User repays bank in EMIs                                    │
│  4. This prevents fraud (user never gets cash)                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  U-BNK-006 & U-BNK-007: ACTIVE LOAN MANAGEMENT                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  💰 MY ACTIVE LOANS                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏦 BRAC Bank - Loan #LN-2024-001                │   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  Original Amount:    ৳15,000                    │   │   │
│  │  │  Amount Paid:        ৳5,250                     │   │   │
│  │  │  Remaining:          ৳9,750                     │   │   │
│  │  │  ━━━━━━━━━━━━━━━━━━━ 35% paid                   │   │   │
│  │  │                                                 │   │   │
│  │  │  Disbursed To:       Kamal Electronics (Shop)   │   │   │
│  │  │  Purpose:            Mobile Phone Purchase      │   │   │
│  │  │                                                 │   │   │
│  │  │  ──── NEXT EMI ────────────────────────────     │   │   │
│  │  │  Amount:  ৳1,350                                │   │   │
│  │  │  Due:     5 Jan 2025 (7 days)                   │   │   │
│  │  │  Status:  🟢 On Track                           │   │   │
│  │  │                                                 │   │   │
│  │  │  [📅 View Schedule]  [💳 PAY NOW]  [📞 Contact] │   │   │
│  │  │                                                 │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── EMI SCHEDULE ────────────────────────────────     │   │
│  │                                                         │   │
│  │  │ # │ Due Date    │ Amount  │ Status     │            │   │
│  │  │───│─────────────│─────────│────────────│            │   │
│  │  │ 1 │ 05 Oct 2024 │ ৳1,350  │ ✅ Paid    │            │   │
│  │  │ 2 │ 05 Nov 2024 │ ৳1,350  │ ✅ Paid    │            │   │
│  │  │ 3 │ 05 Dec 2024 │ ৳1,350  │ ✅ Paid    │            │   │
│  │  │ 4 │ 05 Jan 2025 │ ৳1,350  │ 🟡 Upcoming│            │   │
│  │  │ 5 │ 05 Feb 2025 │ ৳1,350  │ ⬜ Pending │            │   │
│  │  │...│ ...         │ ...     │ ...        │            │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.6 Notification Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-NTF-001** | Push Notifications | Receive real-time push notifications | 🔴 High |
| **U-NTF-002** | SMS Notifications | Receive SMS for critical alerts | 🔴 High |
| **U-NTF-003** | Email Notifications | Receive email summaries | 🟡 Medium |
| **U-NTF-004** | In-App Notifications | View all notifications in app | 🔴 High |
| **U-NTF-005** | Notification Settings | Customize notification preferences | 🟡 Medium |
| **U-NTF-006** | Payment Reminders | Get reminded before due dates | 🔴 High |
| **U-NTF-007** | Score Change Alerts | Notified when score changes | 🟡 Medium |
| **U-NTF-008** | New Offer Alerts | Notified of new loan offers | 🟢 Low |
| **U-NTF-009** | Transaction Alerts | Instant alert for every transaction | 🔴 High |
| **U-NTF-010** | Security Alerts | Alert for login from new device | 🔴 High |

**Notification Types:**

```
┌─────────────────────────────────────────────────────────────────┐
│                    🔔 NOTIFICATION CENTER                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [All] [Transactions] [Payments] [Loans] [Security] [Offers]   │
│                                                                 │
│  ──── TODAY ──────────────────────────────────────────────     │
│                                                                 │
│  🔴 NEW  │ ⚠️ Transaction Pending Approval                     │
│  10:30   │ Rahman Grocery wants to record ৳850.                │
│          │ Approve within 24 hours.          [APPROVE NOW →]   │
│                                                                 │
│  🔴 NEW  │ 💳 Payment Reminder                                 │
│  09:00   │ Your payment of ৳1,500 to City Pharmacy is          │
│          │ due in 3 days (2 Jan 2025).       [PAY NOW →]       │
│                                                                 │
│  ──── YESTERDAY ──────────────────────────────────────────     │
│                                                                 │
│  ✓ READ │ 📈 Score Updated                                     │
│  18:45   │ Your credit score increased from 715 to 720!        │
│          │ Keep up the good work!            [VIEW SCORE →]    │
│                                                                 │
│  ✓ READ │ ✅ Payment Confirmed                                 │
│  14:20   │ Your payment of ৳800 to Rahman Grocery has          │
│          │ been confirmed by the shop.       [VIEW RECEIPT →]  │
│                                                                 │
│  ──── THIS WEEK ──────────────────────────────────────────     │
│                                                                 │
│  ✓ READ │ 🏦 New Loan Offer                                    │
│  Mon     │ BRAC Bank pre-approved you for ৳20,000!             │
│          │ Interest rate: 12% p.a.           [VIEW OFFER →]    │
│                                                                 │
│  ✓ READ │ 🔒 Security Alert                                    │
│  Mon     │ New login from Samsung Galaxy A52.                  │
│          │ Location: Dhaka, BD               [REVIEW →]        │
│                                                                 │
│                    [Mark All as Read]                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.7 Security & Privacy Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-SEC-001** | Two-Factor Authentication | Enable/disable 2FA | 🔴 High |
| **U-SEC-002** | Biometric Login | Fingerprint/Face ID login | 🟡 Medium |
| **U-SEC-003** | PIN Lock | Set 4/6 digit app PIN | 🟡 Medium |
| **U-SEC-004** | Trusted Devices | Manage trusted devices | 🟡 Medium |
| **U-SEC-005** | Login Alerts | Get notified on new logins | 🔴 High |
| **U-SEC-006** | Data Privacy Settings | Control data sharing | 🟡 Medium |
| **U-SEC-007** | Download My Data | Export all personal data | 🟢 Low |
| **U-SEC-008** | QR Privacy Controls | Control what QR reveals | 🔴 High |
| **U-SEC-009** | Block Shops | Block specific shops | 🟢 Low |
| **U-SEC-010** | Activity Log | View all account activity | 🟡 Medium |

---

#### 4.1.8 Communication & Chat Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-CHT-001** | Chat with Shop | Real-time messaging with shop owners | 🔴 High |
| **U-CHT-002** | Chat with Bank Agent | Communicate with bank representatives | 🔴 High |
| **U-CHT-003** | Chat with Admin Support | Get help from SHOJOGI support team | 🔴 High |
| **U-CHT-004** | Chat History | View all past conversations | 🟡 Medium |
| **U-CHT-005** | Send Attachments | Share images/documents in chat | 🟡 Medium |
| **U-CHT-006** | Chat Notifications | Get notified of new messages | 🔴 High |
| **U-CHT-007** | Block/Report User | Block or report inappropriate behavior | 🟡 Medium |
| **U-CHT-008** | Voice Notes | Send voice messages | 🟢 Low |

**Detailed Chat Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  U-CHT-001/002/003: MESSAGING CENTER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    💬 MESSAGES                           │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  [🏪 Shops] [🏦 Banks] [👤 Admin Support]               │   │
│  │                                                         │   │
│  │  ──── RECENT CONVERSATIONS ────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 Rahman Grocery              🔴 2 new         │   │   │
│  │  │ "Your payment has been confirmed..."            │   │   │
│  │  │ Today, 10:30 AM                                 │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏦 BRAC Bank Agent              ✓ Read          │   │   │
│  │  │ "Your loan application has been..."             │   │   │
│  │  │ Yesterday, 3:45 PM                              │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 SHOJOGI Support              ✓ Read          │   │   │
│  │  │ "Your dispute has been resolved..."             │   │   │
│  │  │ Mon, 11:20 AM                                   │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              CHAT: Rahman Grocery                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🏪 Shop: I've received your payment of ৳1,200.         │   │
│  │       It's marked as paid now.          10:28 AM        │   │
│  │                                                         │   │
│  │       👤 You: Thank you! Can I get due for              │   │
│  │            ৳500 tomorrow?               10:30 AM ✓✓     │   │
│  │                                                         │   │
│  │  🏪 Shop: Sure, your score is good. Come               │   │
│  │       anytime.                          10:31 AM        │   │
│  │                                                         │   │
│  │  ─────────────────────────────────────────────────────  │   │
│  │  [📎 Attach]  [Type a message...          ]  [📤 Send]  │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  CHAT RULES:                                                    │
│  • Shop chat: Available during shop hours                       │
│  • Bank chat: Business hours (9 AM - 5 PM)                      │
│  • Admin support: 24/7 available                                │
│  • Response time SLA: Shops 2hrs, Banks 24hrs, Admin 1hr        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.1.9 Support & Help Features

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **U-HLP-001** | FAQ/Help Center | Browse frequently asked questions | 🟡 Medium |
| **U-HLP-002** | Phone Support | Call support hotline | 🟡 Medium |
| **U-HLP-003** | Email Support | Submit support ticket via email | 🟡 Medium |
| **U-HLP-004** | Report a Problem | Report bugs or issues | 🟡 Medium |
| **U-HLP-005** | Tutorials | Interactive app tutorials | 🟢 Low |
| **U-HLP-006** | Feedback | Submit feature suggestions | 🟢 Low |
| **U-HLP-007** | Terms & Policies | View terms, privacy policy | 🔴 High |
| **U-HLP-008** | Language Settings | Change app language (BN/EN) | 🟡 Medium |
| **U-HLP-009** | App Version Info | View current app version | 🟢 Low |

---

### 4.2 User Feature Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                  👤 USER FEATURE SUMMARY                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  MODULE              │ FEATURES │ HIGH │ MED │ LOW      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  Account Management  │    10    │  4   │  5  │  1       │   │
│  │  Credit Score        │    10    │  3   │  5  │  2       │   │
│  │  Transactions        │    21    │  11  │  9  │  1       │   │
│  │  Shop Discovery      │    11    │  5   │  6  │  0       │   │
│  │  Bank Loans          │    10    │  6   │  4  │  0       │   │
│  │  Notifications       │    10    │  6   │  3  │  1       │   │
│  │  Security            │    10    │  3   │  5  │  2       │   │
│  │  Communication       │    8     │  4   │  3  │  1       │   │
│  │  Support & Help      │    9     │  1   │  5  │  3       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  TOTAL               │    99    │  43  │  45 │  11      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════════ │
│                                                                 │
│  PRIORITY DISTRIBUTION:                                         │
│  🔴 High Priority:   43 features (43%) - Must have for MVP      │
│  🟡 Medium Priority: 45 features (46%) - Phase 2 release        │
│  🟢 Low Priority:    11 features (11%) - Future enhancements    │
│                                                                 │
│  ══════════════════════════════════════════════════════════════ │
│                                                                 │
│  💚 ALL USER FEATURES ARE 100% FREE! 💚                         │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                         │   │
│  │  SHOJOGI believes in FINANCIAL INCLUSION.               │   │
│  │  Users should NEVER pay to build their credit history.  │   │
│  │                                                         │   │
│  │  ✅ Unlimited Credit Score Access                       │   │
│  │  ✅ Unlimited Transaction History                       │   │
│  │  ✅ Unlimited Shop Discovery                            │   │
│  │  ✅ Unlimited Bank Loan Applications                    │   │
│  │  ✅ All Reports (Weekly/Monthly/Yearly)                 │   │
│  │  ✅ All Notifications (Push, SMS, Email)                │   │
│  │  ✅ All Security Features (2FA, Biometric, etc.)        │   │
│  │  ✅ All Chat Features (Shop, Bank, Admin)               │   │
│  │  ✅ Full Support Access                                 │   │
│  │                                                         │   │
│  │  Revenue comes from SHOPS, not Users!                   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.3 Shop (Merchant) Feature List

```
┌─────────────────────────────────────────────────────────────────┐
│                    🏪 SHOP MODULE OVERVIEW                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  The Shop (Merchant) is the CREDIT PROVIDER in the SHOJOGI      │
│  ecosystem. Shops can verify customers, manage dues, record     │
│  transactions, and grow their business with trusted customers.  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    SHOP CAPABILITIES                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  📱 Account Management     │  💳 Due/Credit Management   │   │
│  │  👥 Customer Management    │  📊 Reports & Analytics     │   │
│  │  🔍 Customer Verification  │  💰 Payments & Settlements  │   │
│  │  ⭐ Reviews & Ratings      │  🔔 Notifications           │   │
│  │  💬 Communication          │  📦 Inventory (Optional)    │   │
│  │  🔒 Security & Privacy     │  📞 Support & Help          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.1 Shop Account Management Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-ACC-001** | Shop Registration | Register shop with trade license, NID | 🔴 High | 🆓 Free |
| **S-ACC-002** | Shop Profile Management | View and edit shop information | 🔴 High | 🆓 Free |
| **S-ACC-003** | Shop Logo/Photos | Upload shop logo and photos | 🟡 Medium | 🆓 Free |
| **S-ACC-004** | Business Hours | Set shop operating hours | 🟡 Medium | 🆓 Free |
| **S-ACC-005** | Shop Categories | Select business categories | 🔴 High | 🆓 Free |
| **S-ACC-006** | Change Password | Update account password | 🔴 High | 🆓 Free |
| **S-ACC-007** | Change Email/Phone | Update contact information | 🟡 Medium | 🆓 Free |
| **S-ACC-008** | Bank Account Details | Add bank account for settlements | 🔴 High | 🆓 Free |
| **S-ACC-009** | Subscription Management | View/upgrade subscription plan | 🔴 High | 🆓 Free |
| **S-ACC-010** | Shop Deactivation | Temporarily deactivate shop | 🟢 Low | 🆓 Free |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-ACC-002: SHOP PROFILE MANAGEMENT                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    🏪 MY SHOP PROFILE                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │      ┌───────┐                                          │   │
│  │      │ LOGO  │  [Change Logo]                           │   │
│  │      └───────┘                                          │   │
│  │                                                         │   │
│  │  ──── BUSINESS INFORMATION ────────────────────────     │   │
│  │                                                         │   │
│  │  Shop Name:         Rahman Grocery          [Edit ✏️]   │   │
│  │  Trade License:     TL-2024-123456          [🔒 Locked] │   │
│  │  Category:          Grocery, Daily Needs    [Edit ✏️]   │   │
│  │  Description:       Quality groceries...    [Edit ✏️]   │   │
│  │                                                         │   │
│  │  ──── LOCATION & CONTACT ──────────────────────────     │   │
│  │                                                         │   │
│  │  Address:           Shop 12, Mirpur-10      [Edit ✏️]   │   │
│  │  Area:              Mirpur, Dhaka           [Edit ✏️]   │   │
│  │  Phone:             017XXXXXXXX             [Change 📱] │   │
│  │  Email:             rahman@shop.com         [Change 📧] │   │
│  │                                                         │   │
│  │  ──── BUSINESS HOURS ──────────────────────────────     │   │
│  │                                                         │   │
│  │  Mon-Sat:           8:00 AM - 10:00 PM      [Edit ✏️]   │   │
│  │  Sunday:            9:00 AM - 8:00 PM       [Edit ✏️]   │   │
│  │                                                         │   │
│  │  ──── CREDIT SETTINGS ─────────────────────────────     │   │
│  │                                                         │   │
│  │  Min Credit Score:  600                     [Edit ✏️]   │   │
│  │  Max Credit Limit:  ৳5,000                  [Edit ✏️]   │   │
│  │  Default Due Days:  15 days                 [Edit ✏️]   │   │
│  │                                                         │   │
│  │  ──── ACCOUNT STATUS ──────────────────────────────     │   │
│  │                                                         │   │
│  │  Registration:      15 Jan 2023                         │   │
│  │  Verification:      ✅ Approved                         │   │
│  │  Subscription:      🟠 PROFESSIONAL                     │   │
│  │  Status:            🟢 Active                           │   │
│  │                                                         │   │
│  │                      [SAVE CHANGES]                     │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.2 Customer Verification Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-VER-001** | Scan User QR Code | Scan customer's QR to view credit score | 🔴 High | 🆓 Free |
| **S-VER-002** | View Customer Score | See customer's credit score and tier | 🔴 High | 🆓 Free |
| **S-VER-003** | View Credit History | See customer's past transactions (anonymized) | 🔴 High | 🔷 Pro |
| **S-VER-004** | Check Credit Limit | See how much credit customer can get | 🔴 High | 🆓 Free |
| **S-VER-005** | View Customer Reviews | See reviews from other shops | 🟡 Medium | 🔷 Pro |
| **S-VER-006** | Manual Score Check | Enter user ID to check score (if no QR) | 🟡 Medium | 🆓 Free |
| **S-VER-007** | Recent Verification History | View list of recently verified customers | 🟢 Low | 🔷 Pro |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-VER-001 & S-VER-002: SCAN & VERIFY CUSTOMER                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   🔍 VERIFY CUSTOMER                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │              ┌─────────────────────┐                    │   │
│  │              │                     │                    │   │
│  │              │    📷 SCAN QR       │                    │   │
│  │              │                     │                    │   │
│  │              │   Point camera at   │                    │   │
│  │              │   customer's QR     │                    │   │
│  │              │                     │                    │   │
│  │              └─────────────────────┘                    │   │
│  │                                                         │   │
│  │  ─────────── OR ENTER MANUALLY ────────────────────     │   │
│  │                                                         │   │
│  │  User ID/Phone: [____________________] [🔍 Search]      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ✅ CUSTOMER VERIFIED                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  👤 Karim Ahmed                                         │   │
│  │  📱 017XXXXXX89 (Verified)                              │   │
│  │                                                         │   │
│  │  ──── CREDIT SCORE ────────────────────────────────     │   │
│  │                                                         │   │
│  │              ┌─────────────────────┐                    │   │
│  │              │        720          │                    │   │
│  │              │     🟢 GOOD         │                    │   │
│  │              └─────────────────────┘                    │   │
│  │                                                         │   │
│  │  ──── CREDIT RECOMMENDATION ───────────────────────     │   │
│  │                                                         │   │
│  │  ✅ Recommended Credit Limit:  ৳3,000 - ৳5,000          │   │
│  │  ⏱️ Suggested Due Period:      15-30 days               │   │
│  │  📊 Risk Level:                LOW                      │   │
│  │                                                         │   │
│  │  ──── PAYMENT HISTORY (Last 6 months) ─────────────     │   │
│  │                                                         │   │
│  │  Total Transactions:    24                              │   │
│  │  On-Time Payments:      23 (96%)                        │   │
│  │  Late Payments:         1 (4%)                          │   │
│  │  Average Repay Time:    12 days                         │   │
│  │                                                         │   │
│  │  ──── REVIEWS FROM OTHER SHOPS ────────────────────     │   │
│  │                                                         │   │
│  │  ⭐ 4.8/5.0 (from 8 shops)                              │   │
│  │  "Reliable payer" "Always on time" "Trustworthy"        │   │
│  │                                                         │   │
│  │  [✅ GIVE CREDIT]  [❌ DECLINE]  [💬 Chat with User]    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  VERIFICATION NOTES:                                            │
│  • QR code expires after set time (user controls)               │
│  • Shop sees score but NOT user's personal details              │
│  • Transaction history is anonymized (no shop names)            │
│  • Each verification is logged for audit                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.3 Due/Credit Management Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-DUE-001** | Create New Due (Baki) | Record a new credit transaction | 🔴 High | 🆓 Free |
| **S-DUE-002** | View All Active Dues | List all unpaid customer dues | 🔴 High | 🆓 Free |
| **S-DUE-003** | View Due Details | See details of specific due | 🔴 High | 🆓 Free |
| **S-DUE-004** | Mark Due as Paid | Confirm customer has paid | 🔴 High | 🆓 Free |
| **S-DUE-005** | Partial Payment | Record partial payment from customer | 🔴 High | 🆓 Free |
| **S-DUE-006** | Edit Due Amount | Modify due amount (with user consent) | 🟡 Medium | 🆓 Free |
| **S-DUE-007** | Cancel/Delete Due | Cancel incorrect due entry | 🟡 Medium | 🆓 Free |
| **S-DUE-008** | Extend Due Date | Extend payment deadline | 🟡 Medium | 🆓 Free |
| **S-DUE-009** | Send Payment Reminder | Manually send reminder to customer | 🔴 High | 🆓 Free |
| **S-DUE-010** | Due Search & Filter | Search dues by customer, date, status | 🟡 Medium | 🔷 Pro |
| **S-DUE-011** | Overdue Management | View and manage overdue payments | 🔴 High | 🆓 Free |
| **S-DUE-012** | Bulk Payment Entry | Mark multiple dues as paid at once | 🟢 Low | 🔷 Pro |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-DUE-001: CREATE NEW DUE (BAKI)                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ➕ NEW CREDIT ENTRY                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ──── CUSTOMER ────────────────────────────────────     │   │
│  │                                                         │   │
│  │  Select Customer: *                                     │   │
│  │  [🔍 Search or Scan QR ▼]                               │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Karim Ahmed                                  │   │   │
│  │  │ Score: 720 🟢 | Limit: ৳5,000 | Used: ৳1,200    │   │   │
│  │  │ Available: ৳3,800                               │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── TRANSACTION DETAILS ─────────────────────────     │   │
│  │                                                         │   │
│  │  Amount: *                ৳ [________]                  │   │
│  │                           (Max: ৳3,800)                 │   │
│  │                                                         │   │
│  │  Description:             [Groceries - Rice, Oil___]    │   │
│  │  (Optional)                                             │   │
│  │                                                         │   │
│  │  Due Date: *              [📅 15 Jan 2025 ▼]            │   │
│  │                           (15 days from now)            │   │
│  │                                                         │   │
│  │  ──── CONFIRMATION ────────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  Amount:        ৳850                            │   │   │
│  │  │  Customer:      Karim Ahmed                     │   │   │
│  │  │  Due Date:      15 Jan 2025                     │   │   │
│  │  │  Status:        Pending User Approval           │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ⚠️ Customer will receive notification to approve       │   │
│  │     this transaction within 24 hours.                   │   │
│  │                                                         │   │
│  │  ☐ I confirm this transaction is accurate               │   │
│  │                                                         │   │
│  │                   [CREATE DUE]                          │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  BUSINESS RULES:                                                │
│  • Cannot exceed customer's available credit limit              │
│  • Customer must approve within 24 hours                        │
│  • If not approved, transaction is auto-cancelled               │
│  • Due date minimum 7 days, maximum 60 days                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  S-DUE-002: VIEW ALL ACTIVE DUES                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   📋 MY DUES (KHATA)                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  💰 Total Outstanding: ৳45,600                          │   │
│  │  👥 Active Customers:  28                               │   │
│  │  ⚠️ Overdue:          3                                 │   │
│  │                                                         │   │
│  │  🔍 [Search customer...] [Filter ▼] [Sort: Due Date ▼]  │   │
│  │                                                         │   │
│  │  [All] [⏳ Pending] [✅ Approved] [🔴 Overdue]          │   │
│  │                                                         │   │
│  │  ──── ACTIVE DUES ─────────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Karim Ahmed              ৳1,200              │   │   │
│  │  │ Due: 5 Jan 2025 (7 days)    🟢 On Track         │   │   │
│  │  │ [View] [📱 Remind] [✅ Mark Paid]               │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Rahim Khan               ৳2,500              │   │   │
│  │  │ Due: 2 Jan 2025 (4 days)    🟡 Due Soon         │   │   │
│  │  │ [View] [📱 Remind] [✅ Mark Paid]               │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Salma Begum              ৳800                │   │   │
│  │  │ Due: 26 Dec 2024 (3 OVERDUE) 🔴 Overdue         │   │   │
│  │  │ [View] [📱 Remind] [✅ Mark Paid] [⚠️ Report]   │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Jamal Uddin              ৳500                │   │   │
│  │  │ Status: ⏳ PENDING APPROVAL                     │   │   │
│  │  │ [View] [Cancel]                                 │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │              [Load More...]                             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  S-DUE-004: MARK DUE AS PAID                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ✅ MARK PAYMENT RECEIVED                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Customer: Karim Ahmed                                  │   │
│  │  Due Amount: ৳1,200                                     │   │
│  │  Due Date: 5 Jan 2025                                   │   │
│  │                                                         │   │
│  │  ──── PAYMENT DETAILS ─────────────────────────────     │   │
│  │                                                         │   │
│  │  Payment Type: *                                        │   │
│  │  ○ Full Payment (৳1,200)                                │   │
│  │  ○ Partial Payment                                      │   │
│  │                                                         │   │
│  │  Amount Received: *       ৳ [1,200____]                 │   │
│  │                                                         │   │
│  │  Payment Method: *        [Select ▼]                    │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ○ 💵 Cash                                       │   │   │
│  │  │ ○ 📱 bKash                                      │   │   │
│  │  │ ○ 📱 Nagad                                      │   │   │
│  │  │ ○ 🏦 Bank Transfer                              │   │   │
│  │  │ ○ 💳 SSLCommerz (Auto-marked)                   │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Reference (Optional):    [TrxID: ABC123____]           │   │
│  │                                                         │   │
│  │  ☐ I confirm I have received this payment               │   │
│  │                                                         │   │
│  │                  [✅ CONFIRM PAYMENT]                    │   │
│  │                                                         │   │
│  │  ⚠️ This will:                                          │   │
│  │  • Mark the due as PAID                                 │   │
│  │  • Update customer's credit score (+points)             │   │
│  │  • Notify customer of payment confirmation              │   │
│  │  • Free up customer's credit limit                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  IMPORTANT:                                                     │
│  • Only SHOP can mark dues as paid (not user)                   │
│  • SSLCommerz payments are auto-marked                          │
│  • False marking is fraud - account will be suspended           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.4 Customer Management Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-CUS-001** | View All Customers | List all customers who have transacted | 🔴 High | 🆓 Free |
| **S-CUS-002** | Customer Profile | View individual customer details | 🔴 High | 🆓 Free |
| **S-CUS-003** | Customer Transaction History | See all transactions with a customer | 🔴 High | 🆓 Free |
| **S-CUS-004** | Set Customer Credit Limit | Set personalized limit for customer | 🟡 Medium | 🔷 Pro |
| **S-CUS-005** | Block Customer | Block customer from getting credit | 🟡 Medium | 🆓 Free |
| **S-CUS-006** | Favorite Customers | Mark frequent/trusted customers | 🟢 Low | 🆓 Free |
| **S-CUS-007** | Customer Notes | Add private notes about customers | 🟢 Low | 🔷 Pro |
| **S-CUS-008** | Give Customer Review | Review customer after payment | 🔴 High | 🆓 Free |
| **S-CUS-009** | Customer Search | Search customers by name/phone | 🟡 Medium | 🆓 Free |
| **S-CUS-010** | Customer Statistics | View customer payment statistics | 🟡 Medium | 🔷 Pro |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-CUS-001 & S-CUS-002: CUSTOMER MANAGEMENT                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   👥 MY CUSTOMERS                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Total Customers: 156                                   │   │
│  │  Active (has dues): 28                                  │   │
│  │  Trusted (5+ txns): 45                                  │   │
│  │                                                         │   │
│  │  🔍 [Search customer...]  [Filter: All ▼]               │   │
│  │                                                         │   │
│  │  ──── CUSTOMER LIST ───────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Karim Ahmed              ⭐ Favorite         │   │   │
│  │  │ Score: 720 🟢 | Txns: 24 | Outstanding: ৳1,200  │   │   │
│  │  │ Last Transaction: 29 Dec 2024                   │   │   │
│  │  │ [View Profile] [💬 Chat] [➕ New Due]           │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Rahim Khan                                   │   │   │
│  │  │ Score: 680 🟡 | Txns: 12 | Outstanding: ৳2,500  │   │   │
│  │  │ Last Transaction: 27 Dec 2024                   │   │   │
│  │  │ [View Profile] [💬 Chat] [➕ New Due]           │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Salma Begum              ⚠️ Overdue          │   │   │
│  │  │ Score: 550 🟠 | Txns: 5 | Outstanding: ৳800     │   │   │
│  │  │ Last Transaction: 20 Dec 2024                   │   │   │
│  │  │ [View Profile] [💬 Chat] [📱 Remind]            │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  S-CUS-008: GIVE CUSTOMER REVIEW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ⭐ REVIEW THIS CUSTOMER                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Transaction: TXN-2024-00789                            │   │
│  │  Customer: Karim Ahmed                                  │   │
│  │  Amount: ৳1,200                                         │   │
│  │  Paid On: 28 Dec 2024 (2 days early!)                   │   │
│  │                                                         │   │
│  │  ──── YOUR RATING ─────────────────────────────────     │   │
│  │                                                         │   │
│  │  Overall Experience: *                                  │   │
│  │  ☆ ☆ ☆ ☆ ☆  →  ⭐⭐⭐⭐⭐ (Tap to rate)                  │   │
│  │                                                         │   │
│  │  Rate Individual Aspects:                               │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Payment Timeliness:     ⭐⭐⭐⭐⭐                │   │   │
│  │  │ Communication:          ⭐⭐⭐⭐☆                │   │   │
│  │  │ Reliability:            ⭐⭐⭐⭐⭐                │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Write Your Review: *                                   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Excellent customer! Always pays on time. Paid   │   │   │
│  │  │ even before the due date. Highly recommended... │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  🏷️ Quick Tags:                                         │   │
│  │  [#ReliablePayer] [#Punctual] [#Trustworthy]            │   │
│  │  [#GoodCommunication] [#EarlyPayer] [#Recommended]      │   │
│  │                                                         │   │
│  │                    [SUBMIT REVIEW]                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  REVIEW RULES:                                                  │
│  • Shop can ONLY review after transaction is PAID               │
│  • Reviews visible to OTHER SHOPS (builds customer reputation)  │
│  • User can see their reviews in profile                        │
│  • Unfair reviews can be disputed by user                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.5 Reports & Analytics Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-RPT-001** | Dashboard Overview | View key metrics at a glance | 🔴 High | 🆓 Free |
| **S-RPT-002** | Daily Report | View daily transactions and payments | 🔴 High | 🆓 Free |
| **S-RPT-003** | Weekly Report | Weekly summary with trends | 🟡 Medium | 🔷 Pro |
| **S-RPT-004** | Monthly Report | Monthly business analytics | 🟡 Medium | 🔷 Pro |
| **S-RPT-005** | Yearly Report | Annual business summary | 🟡 Medium | 🔶 Enterprise |
| **S-RPT-006** | Customer Analytics | Insights about customer behavior | 🟡 Medium | 🔶 Enterprise |
| **S-RPT-007** | Overdue Report | Report of all overdue payments | 🔴 High | 🆓 Free |
| **S-RPT-008** | Payment Collection Report | Track payment collections | 🔴 High | 🆓 Free |
| **S-RPT-009** | Export Reports | Download reports in PDF/Excel | 🟡 Medium | 🔷 Pro |
| **S-RPT-010** | Trending Products | View most popular credit items | 🟢 Low | 🔶 Enterprise |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-RPT-001: SHOP DASHBOARD                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              📊 SHOP DASHBOARD                           │   │
│  │              Rahman Grocery                              │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │   │
│  │  │ ৳45.6K  │ │ ৳12.3K  │ │  28      │ │  3       │   │   │
│  │  │ Total    │ │ Collected│ │ Active   │ │ Overdue  │   │   │
│  │  │ Outstand │ │ Today    │ │ Customers│ │ ⚠️       │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │   │
│  │                                                         │   │
│  │  ──── TODAY'S ACTIVITY ────────────────────────────     │   │
│  │                                                         │   │
│  │  New Dues Created:     5      (৳3,200)                  │   │
│  │  Payments Received:    8      (৳12,300)                 │   │
│  │  Pending Approvals:    2                                │   │
│  │  SSLCommerz Payments:  3      (৳4,500)                  │   │
│  │                                                         │   │
│  │  ──── COLLECTION TREND (Last 7 Days) ──────────────     │   │
│  │                                                         │   │
│  │  ৳15K │         ▄▄                                      │   │
│  │  ৳10K │     ▄▄  ██  ▄▄      ▄▄                          │   │
│  │  ৳5K  │ ▄▄  ██  ██  ██  ▄▄  ██  ▄▄                      │   │
│  │       │ ██  ██  ██  ██  ██  ██  ██                      │   │
│  │       └─────────────────────────────                    │   │
│  │         Mon Tue Wed Thu Fri Sat Sun                     │   │
│  │                                                         │   │
│  │  ──── QUICK ACTIONS ───────────────────────────────     │   │
│  │                                                         │   │
│  │  [➕ New Due] [🔍 Verify Customer] [📱 Send Reminders]  │   │
│  │  [📊 View Reports] [💬 Messages (3)]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  S-RPT-002/003/004: DETAILED REPORTS                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              📊 MONTHLY REPORT                           │   │
│  │              December 2024                               │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  [📅 Daily] [📅 Weekly] [📅 Monthly] [📅 Yearly]        │   │
│  │                                                         │   │
│  │  ──── SUMMARY ─────────────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  Total Credit Given:       ৳1,25,600            │   │   │
│  │  │  Total Collected:          ৳1,18,400            │   │   │
│  │  │  Collection Rate:          94.3% ✅             │   │   │
│  │  │  Outstanding (End):        ৳45,600              │   │   │
│  │  │  New Customers:            12                   │   │   │
│  │  │  Total Transactions:       156                  │   │   │
│  │  │  Average Transaction:      ৳805                 │   │   │
│  │  │  On-Time Payments:         142 (91%)            │   │   │
│  │  │  Late Payments:            14 (9%)              │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── PAYMENT METHOD BREAKDOWN ────────────────────     │   │
│  │                                                         │   │
│  │  💵 Cash:              ৳72,400 (61%)  ████████████░░░   │   │
│  │  📱 bKash:             ৳28,000 (24%)  █████░░░░░░░░░░   │   │
│  │  📱 Nagad:             ৳10,000 (8%)   ██░░░░░░░░░░░░░   │   │
│  │  💳 SSLCommerz:        ৳8,000  (7%)   █░░░░░░░░░░░░░░   │   │
│  │                                                         │   │
│  │  ──── TOP CUSTOMERS ───────────────────────────────     │   │
│  │                                                         │   │
│  │  │ # │ Customer       │ Txns │ Amount  │ Paid   │       │   │
│  │  │───│────────────────│──────│─────────│────────│       │   │
│  │  │ 1 │ Karim Ahmed    │ 12   │ ৳15,600 │ 100%   │       │   │
│  │  │ 2 │ Rahim Khan     │ 8    │ ৳12,400 │ 95%    │       │   │
│  │  │ 3 │ Fatema Akter   │ 7    │ ৳9,800  │ 100%   │       │   │
│  │                                                         │   │
│  │  [📥 Download PDF] [📥 Download Excel]                  │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.6 Communication Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-COM-001** | Chat with Customers | Real-time messaging with customers | 🔴 High | 🆓 Free |
| **S-COM-002** | Chat with Bank Agents | Communicate about loan disbursements | 🟡 Medium | 🆓 Free |
| **S-COM-003** | Chat with Admin Support | Get help from SHOJOGI support | 🔴 High | 🆓 Free |
| **S-COM-004** | Bulk SMS Reminders | Send reminders to multiple customers | 🟡 Medium | 🔷 Pro |
| **S-COM-005** | Automated Reminders | Set up auto-reminders before due date | 🔴 High | 🔷 Pro |
| **S-COM-006** | Chat History | View past conversations | 🟡 Medium | 🆓 Free |
| **S-COM-007** | Message Templates | Use pre-written message templates | 🟢 Low | 🔷 Pro |
| **S-COM-008** | Block Customer Chat | Block inappropriate customers | 🟢 Low | 🆓 Free |

---

#### 4.3.7 Payment & Settlement Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-PAY-001** | Receive SSLCommerz Payments | Accept online payments from customers | 🔴 High | 🆓 Free |
| **S-PAY-002** | View Payment History | See all received payments | 🔴 High | 🆓 Free |
| **S-PAY-003** | Bank Settlement | Settle funds to bank account | 🔴 High | 🆓 Free |
| **S-PAY-004** | Settlement History | View past settlements | 🟡 Medium | 🆓 Free |
| **S-PAY-005** | Payment Notifications | Get notified of incoming payments | 🔴 High | 🆓 Free |
| **S-PAY-006** | Refund Request | Request refund for disputed payments | 🟡 Medium | 🔷 Pro |
| **S-PAY-007** | Bank Loan Disbursement | Receive bank loan payments for large dues | 🔴 High | 🆓 Free |
| **S-PAY-008** | Payment Receipt | Generate receipt for cash payments | 🟡 Medium | 🆓 Free |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-PAY-001 & S-PAY-007: RECEIVING PAYMENTS                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              💰 PAYMENT RECEIVED                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │                     ┌───────┐                           │   │
│  │                     │  ✓✓✓  │                           │   │
│  │                     └───────┘                           │   │
│  │                                                         │   │
│  │  ──── SSLCOMMERZ PAYMENT ──────────────────────────     │   │
│  │                                                         │   │
│  │  From:              Karim Ahmed                         │   │
│  │  Amount:            ৳1,200                              │   │
│  │  Payment Method:    bKash                               │   │
│  │  Transaction ID:    SSL-PAY-20241229-001234             │   │
│  │  Date & Time:       29 Dec 2024, 10:45 AM               │   │
│  │                                                         │   │
│  │  Status:            ✅ AUTO-CONFIRMED                   │   │
│  │  Due Status:        ✅ Marked as PAID                   │   │
│  │                                                         │   │
│  │  ──── SETTLEMENT INFO ─────────────────────────────     │   │
│  │                                                         │   │
│  │  Amount to Settle:  ৳1,176 (after 2% fee)               │   │
│  │  Settlement Date:   Next business day                   │   │
│  │  Bank Account:      ****1234 (BRAC Bank)                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              🏦 BANK LOAN DISBURSEMENT                   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ⚠️ LARGE AMOUNT - BANK PAYMENT                         │   │
│  │                                                         │   │
│  │  Customer:          Kalam Miah                          │   │
│  │  Item:              Mobile Phone (Samsung A52)          │   │
│  │  Price:             ৳25,000                             │   │
│  │                                                         │   │
│  │  ──── PAYMENT FROM BANK (NOT USER) ────────────────     │   │
│  │                                                         │   │
│  │  Bank:              BRAC Bank                           │   │
│  │  Loan ID:           LN-2024-00567                       │   │
│  │  Amount:            ৳25,000                             │   │
│  │  Status:            ✅ RECEIVED                         │   │
│  │                                                         │   │
│  │  📝 Note: Customer will repay the bank in EMIs.         │   │
│  │     You have received full payment immediately.          │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  TWO-TIER PAYMENT MODEL:                                        │
│  • Small amounts (≤৳3,000): User pays shop directly             │
│  • Large amounts (>৳3,000): Bank pays shop, user repays bank    │
│  • This protects shop from default on large amounts             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.8 Product & Inventory Management Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-PRD-001** | Add New Product | Add product with name, price, image | 🔴 High | 🆓 Free |
| **S-PRD-002** | Edit Product | Modify product details | 🔴 High | 🆓 Free |
| **S-PRD-003** | Delete Product | Remove product from catalog | 🔴 High | 🆓 Free |
| **S-PRD-004** | View All Products | Browse product catalog | 🔴 High | 🆓 Free |
| **S-PRD-005** | Product Search | Search products by name, SKU, barcode | 🔴 High | 🆓 Free |
| **S-PRD-006** | Product Categories | Organize products into categories | 🟡 Medium | 🆓 Free |
| **S-PRD-007** | Upload Product Image | Add photo of product | 🔴 High | 🆓 Free |
| **S-PRD-008** | Multiple Product Images | Add multiple images per product | 🟡 Medium | 🔷 Pro |
| **S-PRD-009** | Generate Barcode | Auto-generate barcode for product | 🔴 High | 🆓 Free |
| **S-PRD-010** | Custom Barcode | Enter existing barcode manually | 🔴 High | 🆓 Free |
| **S-PRD-011** | Print Barcode Labels | Print barcode stickers for products | 🟡 Medium | 🔷 Pro |
| **S-PRD-012** | Scan Barcode to Add | Scan existing barcode when adding product | 🔴 High | 🆓 Free |
| **S-PRD-013** | Bulk Product Import | Import products from Excel/CSV | 🟡 Medium | 🔷 Pro |
| **S-PRD-014** | Bulk Barcode Print | Print multiple barcodes at once | 🟡 Medium | 🔷 Pro |
| **S-PRD-015** | Product Variants | Add size/color variants (same barcode) | 🟡 Medium | 🔷 Pro |
| **S-PRD-016** | Set Product Price | Set selling price | 🔴 High | 🆓 Free |
| **S-PRD-017** | Cost Price Tracking | Track purchase/cost price | 🟡 Medium | 🔷 Pro |
| **S-PRD-018** | Stock Quantity | Track product stock levels | 🟡 Medium | 🔷 Pro |
| **S-PRD-019** | Low Stock Alert | Get notified when stock is low | 🟡 Medium | 🔷 Pro |
| **S-PRD-020** | Stock Adjustment | Manually adjust stock quantity | 🟡 Medium | 🔷 Pro |
| **S-PRD-021** | Product Units | Set unit of measure (kg, pcs, liter) | 🟡 Medium | 🆓 Free |
| **S-PRD-022** | Quick Add Product | Fast product entry at POS | 🔴 High | 🆓 Free |
| **S-PRD-023** | Favorite Products | Mark frequently sold items | 🟢 Low | 🆓 Free |
| **S-PRD-024** | Product History | View product sales history | 🟢 Low | 🔷 Pro |
| **S-PRD-025** | Duplicate Product | Clone existing product | 🟢 Low | 🔷 Pro |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-PRD: PRODUCT & INVENTORY MANAGEMENT                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           📦 PRODUCT MANAGEMENT                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Total Products: 245                                    │   │
│  │  Categories: 12                                         │   │
│  │  Low Stock: 8 ⚠️                                        │   │
│  │                                                         │   │
│  │  🔍 [Search product...] [Category ▼] [Sort ▼]           │   │
│  │                                                         │   │
│  │  [➕ Add Product] [📥 Import] [🏷️ Barcode Manager]       │   │
│  │                                                         │   │
│  │  ──── PRODUCT LIST ────────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ [📷]  Rice (Miniket) 5kg                        │   │   │
│  │  │       SKU: PRD-001  │  Barcode: 8801234567890   │   │   │
│  │  │       Price: ৳350   │  Stock: 45 pcs 🟢         │   │   │
│  │  │       Category: Groceries                       │   │   │
│  │  │       [✏️ Edit] [🏷️ Print Label] [🗑️ Delete]    │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ [📷]  Soybean Oil 1L                            │   │   │
│  │  │       SKU: PRD-002  │  Barcode: 8801234567891   │   │   │
│  │  │       Price: ৳220   │  Stock: 5 pcs ⚠️ LOW      │   │   │
│  │  │       Category: Cooking Oil                     │   │   │
│  │  │       [✏️ Edit] [🏷️ Print Label] [🗑️ Delete]    │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ [📷]  Sugar (Loose) 1kg                         │   │   │
│  │  │       SKU: PRD-003  │  Barcode: 8801234567892   │   │   │
│  │  │       Price: ৳130   │  Stock: 120 kg 🟢         │   │   │
│  │  │       Category: Groceries │ Unit: kg            │   │   │
│  │  │       [✏️ Edit] [🏷️ Print Label] [🗑️ Delete]    │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  S-PRD-001: ADD NEW PRODUCT                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ➕ ADD NEW PRODUCT                          │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ──── PRODUCT IMAGE ───────────────────────────────     │   │
│  │                                                         │   │
│  │       ┌─────────────────┐                               │   │
│  │       │                 │                               │   │
│  │       │   📷 ADD IMAGE  │   [📷 Camera] [🖼️ Gallery]    │   │
│  │       │                 │                               │   │
│  │       └─────────────────┘                               │   │
│  │                                                         │   │
│  │  ──── BASIC INFORMATION ───────────────────────────     │   │
│  │                                                         │   │
│  │  Product Name: *        [Rice (Miniket) 5kg_____]       │   │
│  │                                                         │   │
│  │  Category: *            [Groceries ▼]                   │   │
│  │                         [+ Add New Category]            │   │
│  │                                                         │   │
│  │  Description:           [Premium quality rice...__]     │   │
│  │  (Optional)                                             │   │
│  │                                                         │   │
│  │  Unit of Measure:       [Pieces ▼]                      │   │
│  │                         (pcs/kg/liter/dozen/pack)       │   │
│  │                                                         │   │
│  │  ──── PRICING ─────────────────────────────────────     │   │
│  │                                                         │   │
│  │  Selling Price: *       ৳ [350_______]                  │   │
│  │                                                         │   │
│  │  Cost Price:            ৳ [310_______] (Pro)            │   │
│  │  (Optional)             Profit: ৳40 (12.9%)             │   │
│  │                                                         │   │
│  │  ──── BARCODE ─────────────────────────────────────     │   │
│  │                                                         │   │
│  │  Barcode Option: *                                      │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ● Auto-Generate Barcode                         │   │   │
│  │  │   System will create: 880-SHOP-PRD-001          │   │   │
│  │  │                                                 │   │   │
│  │  │ ○ Scan Existing Barcode                         │   │   │
│  │  │   [📷 SCAN BARCODE]                             │   │   │
│  │  │                                                 │   │   │
│  │  │ ○ Enter Barcode Manually                        │   │   │
│  │  │   [_______________________]                     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── INVENTORY (Pro Feature) ─────────────────────     │   │
│  │                                                         │   │
│  │  Track Stock:           ☑️ Yes                          │   │
│  │  Current Stock:         [50________] pcs                │   │
│  │  Low Stock Alert:       [10________] pcs                │   │
│  │                                                         │   │
│  │                    [💾 SAVE PRODUCT]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  S-PRD-009/010/011: BARCODE MANAGER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              🏷️ BARCODE MANAGER                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  [Generate New] [Scan Barcode] [Print Labels] [Import]  │   │
│  │                                                         │   │
│  │  ──── BARCODE GENERATION ──────────────────────────     │   │
│  │                                                         │   │
│  │  Barcode Type:          [CODE-128 ▼]                    │   │
│  │                         (CODE-128/EAN-13/UPC-A/QR)      │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │                                                 │   │   │
│  │  │  ║║█║║█║║║█║█║█║║█║║█║║█║║║█║█║║█║║█║          │   │   │
│  │  │                                                 │   │   │
│  │  │            8801234567890                        │   │   │
│  │  │                                                 │   │   │
│  │  │  Product: Rice (Miniket) 5kg                    │   │   │
│  │  │  Price: ৳350                                    │   │   │
│  │  │  Shop: Rahman Grocery                           │   │   │
│  │  │                                                 │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── PRINT OPTIONS ───────────────────────────────     │   │
│  │                                                         │   │
│  │  Label Size:            [50mm x 30mm ▼]                 │   │
│  │  Quantity:              [10_________]                   │   │
│  │                                                         │   │
│  │  Include on Label:                                      │   │
│  │  ☑️ Barcode Number                                      │   │
│  │  ☑️ Product Name                                        │   │
│  │  ☑️ Price                                               │   │
│  │  ☐ Shop Name                                            │   │
│  │                                                         │   │
│  │  [🖨️ Print Labels] [📥 Download PDF]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              📷 SCAN EXISTING BARCODE                   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │              ┌─────────────────────┐                    │   │
│  │              │                     │                    │   │
│  │              │    📷 CAMERA        │                    │   │
│  │              │                     │                    │   │
│  │              │  Point at barcode   │                    │   │
│  │              │                     │                    │   │
│  │              └─────────────────────┘                    │   │
│  │                                                         │   │
│  │  ✅ BARCODE DETECTED: 8901234567893                     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ⚠️ This barcode is not in your product catalog. │   │   │
│  │  │                                                 │   │   │
│  │  │ [➕ Add as New Product]  [🔗 Link to Existing]  │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  S-PRD-013: BULK PRODUCT IMPORT (Pro Feature)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              📥 BULK IMPORT PRODUCTS                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Step 1: Download Template                              │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ [📥 Download Excel Template]                    │   │   │
│  │  │ [📥 Download CSV Template]                      │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Step 2: Fill in your products                          │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Required Columns:                               │   │   │
│  │  │ • product_name (required)                       │   │   │
│  │  │ • price (required)                              │   │   │
│  │  │ • category                                      │   │   │
│  │  │ • barcode (optional - auto-generated if blank)  │   │   │
│  │  │ • stock_quantity                                │   │   │
│  │  │ • unit (pcs/kg/liter)                           │   │   │
│  │  │ • cost_price                                    │   │   │
│  │  │ • description                                   │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Step 3: Upload File                                    │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │                                                 │   │   │
│  │  │    📄 Drag & drop your file here                │   │   │
│  │  │       or [Browse Files]                         │   │   │
│  │  │                                                 │   │   │
│  │  │    Supported: .xlsx, .csv (Max 500 products)    │   │   │
│  │  │                                                 │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ──── IMPORT PREVIEW ──────────────────────────────     │   │
│  │                                                         │   │
│  │  ✅ 48 products ready to import                         │   │
│  │  ⚠️ 2 products have warnings (missing category)         │   │
│  │  ❌ 0 products have errors                              │   │
│  │                                                         │   │
│  │  [👁️ Preview All] [✏️ Fix Warnings] [📥 IMPORT NOW]     │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  S-PRD-018/019/020: INVENTORY & STOCK MANAGEMENT (Pro)          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              📊 INVENTORY DASHBOARD                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │   │
│  │  │   245    │ │ ৳1.2L   │ │    8     │ │    3     │   │   │
│  │  │ Total    │ │ Stock   │ │ Low Stock│ │ Out of   │   │   │
│  │  │ Products │ │ Value   │ │ ⚠️       │ │ Stock 🔴 │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │   │
│  │                                                         │   │
│  │  ──── LOW STOCK ALERTS ────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ⚠️ Soybean Oil 1L       Stock: 5   Min: 10      │   │   │
│  │  │ ⚠️ Sugar (Loose)        Stock: 8kg Min: 20kg    │   │   │
│  │  │ ⚠️ Flour (Atta) 2kg     Stock: 3   Min: 15      │   │   │
│  │  │ 🔴 Salt 1kg             Stock: 0   OUT OF STOCK │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  [📦 Adjust Stock] [📥 Stock In] [📤 Stock Out]         │   │
│  │                                                         │   │
│  │  ──── STOCK ADJUSTMENT ────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  Product:        [Soybean Oil 1L ▼]             │   │   │
│  │  │  Current Stock:  5 pcs                          │   │   │
│  │  │                                                 │   │   │
│  │  │  Adjustment:     ● Add Stock  ○ Remove Stock    │   │   │
│  │  │  Quantity:       [+20_______]                   │   │   │
│  │  │  New Stock:      25 pcs                         │   │   │
│  │  │                                                 │   │   │
│  │  │  Reason:         [New purchase from supplier__] │   │   │
│  │  │                                                 │   │   │
│  │  │             [✅ CONFIRM ADJUSTMENT]              │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**PRODUCT MANAGEMENT FLOW:**

```
┌─────────────────────────────────────────────────────────────────┐
│  📦 PRODUCT MANAGEMENT WORKFLOW                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ADD NEW PRODUCT                         │   │
│  └───────────────────────┬─────────────────────────────────┘   │
│                          │                                      │
│          ┌───────────────┼───────────────┐                     │
│          │               │               │                      │
│          ▼               ▼               ▼                      │
│    ┌──────────┐    ┌──────────┐    ┌──────────┐                │
│    │ 📷 ADD   │    │ ✏️ ENTER │    │ 💰 SET   │                │
│    │ IMAGE    │    │ DETAILS  │    │ PRICE    │                │
│    └────┬─────┘    └────┬─────┘    └────┬─────┘                │
│         │               │               │                       │
│         └───────────────┼───────────────┘                       │
│                         │                                       │
│                         ▼                                       │
│              ┌─────────────────────┐                           │
│              │  🏷️ BARCODE SETUP   │                           │
│              └──────────┬──────────┘                           │
│                         │                                       │
│         ┌───────────────┼───────────────┐                      │
│         │               │               │                       │
│         ▼               ▼               ▼                       │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐                 │
│   │ AUTO     │    │ 📷 SCAN  │    │ ✏️ ENTER │                 │
│   │ GENERATE │    │ EXISTING │    │ MANUALLY │                 │
│   └────┬─────┘    └────┬─────┘    └────┬─────┘                 │
│        │               │               │                        │
│        └───────────────┼───────────────┘                        │
│                        │                                        │
│                        ▼                                        │
│             ┌─────────────────────┐                            │
│             │   💾 SAVE PRODUCT   │                            │
│             └──────────┬──────────┘                            │
│                        │                                        │
│                        ▼                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ✅ PRODUCT READY FOR POS                    │   │
│  │                                                         │   │
│  │  • Scan barcode at POS to add to cart instantly         │   │
│  │  • Search by name to find product                       │   │
│  │  • Stock auto-deducted on sale (Pro)                    │   │
│  │  • Low stock alerts sent automatically (Pro)            │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**BARCODE INTEGRATION WITH POS:**

```
┌─────────────────────────────────────────────────────────────────┐
│  🏷️ BARCODE → POS INTEGRATION                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  AT POS TERMINAL:                                               │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           🛒 POS - SCAN TO ADD                          │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🔍 [Search product...] [📷 SCAN BARCODE]               │   │
│  │                                                         │   │
│  │  ──── SCAN BARCODE ────────────────────────────────     │   │
│  │                                                         │   │
│  │              ┌─────────────────────┐                    │   │
│  │              │                     │                    │   │
│  │              │    📷 SCANNING...   │                    │   │
│  │              │                     │                    │   │
│  │              │  🔴 Barcode area    │                    │   │
│  │              │                     │                    │   │
│  │              └─────────────────────┘                    │   │
│  │                                                         │   │
│  │  ✅ SCANNED: 8801234567890                              │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ✅ PRODUCT FOUND                                │   │   │
│  │  │                                                 │   │   │
│  │  │ [📷] Rice (Miniket) 5kg                         │   │   │
│  │  │ Price: ৳350  │  Stock: 45 pcs                   │   │   │
│  │  │                                                 │   │   │
│  │  │ Quantity: [-] [1] [+]                           │   │   │
│  │  │                                                 │   │   │
│  │  │           [➕ ADD TO CART]                       │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  🔊 *BEEP* Product added!                               │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  SCAN SCENARIOS:                                                │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ ✅ Product Found     → Auto-add to cart (Qty: 1)        │   │
│  │ ⚠️ Product Not Found → Prompt to add new product        │   │
│  │ ⚠️ Out of Stock      → Warning + Option to continue     │   │
│  │ 🔄 Already in Cart   → Increase quantity by 1           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.9 POS (Point of Sale) Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-POS-001** | Open POS Terminal | Launch point of sale interface | 🔴 High | 🆓 Free |
| **S-POS-002** | Add Product to Cart | Scan/search & add items to cart | 🔴 High | 🆓 Free |
| **S-POS-003** | Remove from Cart | Remove items from cart | 🔴 High | 🆓 Free |
| **S-POS-004** | Edit Cart Quantity | Increase/decrease item quantity | 🔴 High | 🆓 Free |
| **S-POS-005** | Clear Cart | Remove all items from cart | 🟡 Medium | 🆓 Free |
| **S-POS-006** | Apply Discount | Apply percentage or fixed discount | 🟡 Medium | 🔷 Pro |
| **S-POS-007** | Apply Coupon Code | Apply promotional coupon | 🟡 Medium | 🔷 Pro |
| **S-POS-008** | Select Customer | Link sale to existing customer | 🔴 High | 🆓 Free |
| **S-POS-009** | Add New Customer | Quick add new customer at checkout | 🔴 High | 🆓 Free |
| **S-POS-010** | View Cart Summary | See total, discounts, tax breakdown | 🔴 High | 🆓 Free |
| **S-POS-011** | Cash Payment | Complete purchase with cash | 🔴 High | 🆓 Free |
| **S-POS-012** | SSL Payment | Pay via SSLCommerz (bKash/Nagad/Card) | 🔴 High | 🆓 Free |
| **S-POS-013** | Due Payment (Baki) | Complete purchase as credit/due | 🔴 High | 🆓 Free |
| **S-POS-014** | Split Payment | Pay partially cash, partially due | 🟡 Medium | 🔷 Pro |
| **S-POS-015** | Send Due Request | Send due confirmation request to user | 🔴 High | 🆓 Free |
| **S-POS-016** | User Due Confirmation | Wait for user to accept due request | 🔴 High | 🆓 Free |
| **S-POS-017** | Print Receipt | Print thermal receipt after sale | 🟡 Medium | 🔷 Pro |
| **S-POS-018** | Digital Receipt | Send receipt via SMS/notification | 🔴 High | 🆓 Free |
| **S-POS-019** | View Sale History | See all POS transactions | 🔴 High | 🆓 Free |
| **S-POS-020** | Void Transaction | Cancel/void recent transaction | 🟡 Medium | 🔷 Pro |
| **S-POS-021** | Daily POS Summary | View daily sales summary | 🔴 High | 🆓 Free |
| **S-POS-022** | Hold Transaction | Save cart for later completion | 🟡 Medium | 🔷 Pro |
| **S-POS-023** | Retrieve Held Sale | Resume a held/paused sale | 🟡 Medium | 🔷 Pro |
| **S-POS-024** | Barcode Scanner | Scan product barcode to add to cart | 🟡 Medium | 🔷 Pro |
| **S-POS-025** | Quick Products | Shortcut buttons for frequent items | 🟢 Low | 🔷 Pro |

**Detailed Feature Specifications:**

```
┌─────────────────────────────────────────────────────────────────┐
│  S-POS: POINT OF SALE (POS) SYSTEM                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           🛒 POS TERMINAL                               │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  👤 Customer: [Select Customer ▼] or [+ Add New]        │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Karim Ahmed | Score: 720🟢 | Credit: ৳5,000     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  🔍 [Search or scan product...] [📷 Scan Barcode]       │   │
│  │                                                         │   │
│  │  ──── CART ITEMS ──────────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ # │ Product         │ Price  │ Qty │ Total     │   │   │
│  │  │───│─────────────────│────────│─────│───────────│   │   │
│  │  │ 1 │ Rice (5kg)      │ ৳350   │  2  │ ৳700   [🗑️]│   │   │
│  │  │ 2 │ Cooking Oil (1L)│ ৳220   │  1  │ ৳220   [🗑️]│   │   │
│  │  │ 3 │ Sugar (1kg)     │ ৳130   │  2  │ ৳260   [🗑️]│   │   │
│  │  │ 4 │ Dal (1kg)       │ ৳180   │  1  │ ৳180   [🗑️]│   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  [🏷️ Apply Discount] [🎟️ Coupon Code] [🗑️ Clear Cart]   │   │
│  │                                                         │   │
│  │  ──── ORDER SUMMARY ───────────────────────────────     │   │
│  │                                                         │   │
│  │  Subtotal:                              ৳1,360          │   │
│  │  Discount (10%):                        - ৳136          │   │
│  │  ─────────────────────────────────────────────────      │   │
│  │  TOTAL:                                 ৳1,224          │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              💳 SELECT PAYMENT METHOD                   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │   │
│  │  │  💵     │  │  📱     │  │  📋     │  │  ➗     │    │   │
│  │  │  CASH   │  │  SSL    │  │  DUE    │  │  SPLIT  │    │   │
│  │  │         │  │ (Online)│  │ (Baki)  │  │ PAYMENT │    │   │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  💵 CASH PAYMENT FLOW                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 💵 CASH PAYMENT                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Total Amount:              ৳1,224                      │   │
│  │                                                         │   │
│  │  Cash Received:   ৳ [1,500_____]                        │   │
│  │                                                         │   │
│  │  ───────────────────────────────────────────────        │   │
│  │  Change Due:                ৳276                        │   │
│  │  ───────────────────────────────────────────────        │   │
│  │                                                         │   │
│  │  Quick Amount: [৳1,200] [৳1,300] [৳1,500] [৳2,000]      │   │
│  │                                                         │   │
│  │            [✅ COMPLETE CASH PAYMENT]                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ✅ RESULT:                                                     │
│  • Transaction marked as PAID                                   │
│  • Receipt generated (print/digital)                            │
│  • Inventory updated (if integrated)                            │
│  • Daily sales total updated                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📱 SSL (ONLINE) PAYMENT FLOW                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │             📱 ONLINE PAYMENT (SSL)                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Total Amount:              ৳1,224                      │   │
│  │                                                         │   │
│  │  Select Payment Method:                                 │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ○ 📱 bKash                                      │   │   │
│  │  │ ○ 📱 Nagad                                      │   │   │
│  │  │ ○ 📱 Rocket                                     │   │   │
│  │  │ ○ 💳 Credit/Debit Card                          │   │   │
│  │  │ ○ 🏦 Net Banking                                │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │            [📲 GENERATE QR CODE]                        │   │
│  │                                                         │   │
│  │  OR Send Payment Link to Customer:                      │   │
│  │            [📤 SEND PAYMENT LINK]                       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │               📲 SCAN TO PAY                            │   │
│  │  ┌───────────────────────┐                              │   │
│  │  │                       │                              │   │
│  │  │     [QR CODE]         │   Amount: ৳1,224            │   │
│  │  │                       │   Ref: INV-2024-001234       │   │
│  │  │                       │                              │   │
│  │  └───────────────────────┘                              │   │
│  │                                                         │   │
│  │  ⏳ Waiting for payment...                              │   │
│  │  [════════════░░░░░░░░░░] 2:45 remaining                │   │
│  │                                                         │   │
│  │  [Cancel] [Refresh Status]                              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ✅ ON SUCCESS:                                                 │
│  • Auto-marked as PAID                                          │
│  • SSLCommerz TrxID recorded                                    │
│  • Digital receipt sent to customer                             │
│  • Shop notified instantly                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📋 DUE (BAKI) PAYMENT FLOW - THE CORE SHOJOGI FEATURE          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │             📋 DUE PAYMENT (BAKI)                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Customer: Karim Ahmed                                  │   │
│  │  Credit Score: 720 🟢 GOOD                              │   │
│  │  Available Credit: ৳5,000                               │   │
│  │                                                         │   │
│  │  Total Amount:              ৳1,224                      │   │
│  │                                                         │   │
│  │  ✅ Eligible for Due (within credit limit)              │   │
│  │                                                         │   │
│  │  Due Date: *                                            │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ○ 7 Days   (7 Jan 2025)                         │   │   │
│  │  │ ○ 15 Days  (15 Jan 2025)                        │   │   │
│  │  │ ● 30 Days  (30 Jan 2025) - Recommended          │   │   │
│  │  │ ○ Custom Date [__/__/____]                      │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Note (Optional): [Groceries for January_____]          │   │
│  │                                                         │   │
│  │           [📤 SEND DUE REQUEST TO CUSTOMER]             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ⚠️ IMPORTANT: This sends request to customer's app.            │
│  Customer MUST approve before due is created.                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📱 USER RECEIVES DUE REQUEST (User App)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            📥 NEW DUE REQUEST                           │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🏪 From: Rahman General Store                          │   │
│  │  📍 Location: Mirpur-10, Dhaka                          │   │
│  │  ⭐ Rating: 4.5/5 (125 reviews)                         │   │
│  │                                                         │   │
│  │  ──── PURCHASE DETAILS ────────────────────────────     │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Rice (5kg)           × 2         ৳700           │   │   │
│  │  │ Cooking Oil (1L)     × 1         ৳220           │   │   │
│  │  │ Sugar (1kg)          × 2         ৳260           │   │   │
│  │  │ Dal (1kg)            × 1         ৳180           │   │   │
│  │  │─────────────────────────────────────────────────│   │   │
│  │  │ Subtotal                         ৳1,360         │   │   │
│  │  │ Discount (10%)                  -৳136           │   │   │
│  │  │─────────────────────────────────────────────────│   │   │
│  │  │ TOTAL DUE                        ৳1,224         │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  📅 Due Date: 30 January 2025                           │   │
│  │  📝 Note: Groceries for January                         │   │
│  │                                                         │   │
│  │  ⚠️ By accepting, you agree to pay ৳1,224 by            │   │
│  │  30 Jan 2025. Late payment affects credit score.        │   │
│  │                                                         │   │
│  │  Your Credit Status:                                    │   │
│  │  • Current Score: 720 🟢                                │   │
│  │  • Available Credit: ৳5,000                             │   │
│  │  • After This: ৳3,776 remaining                         │   │
│  │                                                         │   │
│  │     [❌ REJECT]              [✅ ACCEPT DUE]             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ✅ USER ACCEPTS → SHOP RECEIVES CONFIRMATION                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           ✅ DUE REQUEST ACCEPTED!                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🎉 Customer: Karim Ahmed has ACCEPTED the due request  │   │
│  │                                                         │   │
│  │  Amount: ৳1,224                                         │   │
│  │  Due Date: 30 January 2025                              │   │
│  │  Transaction ID: TXN-2024-123456                        │   │
│  │                                                         │   │
│  │  ✅ Due created in system                               │   │
│  │  ✅ Customer's credit limit updated                     │   │
│  │  ✅ Reminder schedule set                               │   │
│  │                                                         │   │
│  │          [🧾 Print Receipt] [📤 Send Receipt]           │   │
│  │                                                         │   │
│  │              [➕ NEW SALE] [🏠 Dashboard]                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ❌ IF USER REJECTS:                                            │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           ❌ DUE REQUEST REJECTED                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Customer: Karim Ahmed has REJECTED the due request     │   │
│  │                                                         │   │
│  │  Amount: ৳1,224                                         │   │
│  │  Reason: Not my purchase (or no reason given)           │   │
│  │                                                         │   │
│  │  Options:                                               │   │
│  │  • Try Cash or SSL payment instead                      │   │
│  │  • Contact customer to clarify                          │   │
│  │  • Cancel transaction                                   │   │
│  │                                                         │   │
│  │    [💵 Cash] [📱 SSL Pay] [💬 Chat] [🗑️ Cancel]         │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ➗ SPLIT PAYMENT FLOW (Pro Feature)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │             ➗ SPLIT PAYMENT                             │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Total Amount:              ৳1,224                      │   │
│  │                                                         │   │
│  │  Split Between:                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 💵 Cash Now:        ৳ [500______]               │   │   │
│  │  │ 📋 Due (Baki):      ৳ 724 (auto-calculated)     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Due Date for Remaining ৳724:                           │   │
│  │  [30 Jan 2025 ▼]                                        │   │
│  │                                                         │   │
│  │  ☑️ Send due request for ৳724 to customer               │   │
│  │                                                         │   │
│  │            [✅ COMPLETE SPLIT PAYMENT]                   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  RESULT:                                                        │
│  • ৳500 marked as paid (cash received)                          │
│  • ৳724 due request sent to customer                            │
│  • Customer must accept due portion                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  🧾 DIGITAL RECEIPT                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                         │   │
│  │          ══════════════════════════════                 │   │
│  │               RAHMAN GENERAL STORE                      │   │
│  │          ══════════════════════════════                 │   │
│  │          Mirpur-10, Dhaka, Bangladesh                   │   │
│  │          Phone: 01712-345678                            │   │
│  │          ──────────────────────────────                 │   │
│  │                                                         │   │
│  │          Date: 31 Dec 2024  Time: 10:45 AM              │   │
│  │          Invoice: INV-2024-001234                       │   │
│  │          Cashier: Shop Owner                            │   │
│  │          ──────────────────────────────                 │   │
│  │                                                         │   │
│  │          Customer: Karim Ahmed                          │   │
│  │          ──────────────────────────────                 │   │
│  │                                                         │   │
│  │          Rice (5kg)      2 × ৳350    ৳700               │   │
│  │          Oil (1L)        1 × ৳220    ৳220               │   │
│  │          Sugar (1kg)     2 × ৳130    ৳260               │   │
│  │          Dal (1kg)       1 × ৳180    ৳180               │   │
│  │          ──────────────────────────────                 │   │
│  │          Subtotal:               ৳1,360                 │   │
│  │          Discount (10%):          -৳136                 │   │
│  │          ══════════════════════════════                 │   │
│  │          TOTAL:                  ৳1,224                 │   │
│  │          ══════════════════════════════                 │   │
│  │                                                         │   │
│  │          Payment: DUE (BAKI)                            │   │
│  │          Due Date: 30 Jan 2025                          │   │
│  │          ──────────────────────────────                 │   │
│  │                                                         │   │
│  │              Thank you for shopping!                    │   │
│  │            Powered by SHOJOGI 🏆                        │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**POS SYSTEM FLOW SUMMARY:**

```
┌─────────────────────────────────────────────────────────────────┐
│  🛒 COMPLETE POS WORKFLOW                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐      │
│  │  SCAN   │───▶│   ADD   │───▶│  SELECT │───▶│ CHOOSE  │      │
│  │ PRODUCT │    │ TO CART │    │ CUSTOMER│    │ PAYMENT │      │
│  └─────────┘    └─────────┘    └─────────┘    └────┬────┘      │
│                                                     │           │
│                      ┌──────────────────────────────┼───────┐   │
│                      │               │              │       │   │
│                      ▼               ▼              ▼       ▼   │
│               ┌──────────┐    ┌──────────┐   ┌──────────┐  ┌───┐│
│               │   💵     │    │   📱     │   │   📋     │  │ ➗ ││
│               │  CASH    │    │   SSL    │   │   DUE    │  │SPL││
│               │          │    │ (Online) │   │ (Baki)   │  │ IT ││
│               └────┬─────┘    └────┬─────┘   └────┬─────┘  └─┬─┘│
│                    │               │              │          │   │
│                    ▼               ▼              ▼          │   │
│               ┌──────────┐    ┌──────────┐   ┌──────────┐    │   │
│               │  ✅ PAID │    │  ⏳ QR   │   │  📤 SEND │    │   │
│               │ INSTANTLY│    │ PAYMENT  │   │ REQUEST  │    │   │
│               │          │    │ WAIT...  │   │ TO USER  │    │   │
│               └──────────┘    └────┬─────┘   └────┬─────┘    │   │
│                                    │              │          │   │
│                                    ▼              ▼          │   │
│                              ┌──────────┐   ┌──────────┐     │   │
│                              │ ✅ AUTO  │   │  USER    │     │   │
│                              │ CONFIRMED│   │ ACCEPTS? │     │   │
│                              └──────────┘   └────┬─────┘     │   │
│                                                  │           │   │
│                                    ┌─────────────┴────┐      │   │
│                                    │                  │      │   │
│                                    ▼                  ▼      │   │
│                              ┌──────────┐       ┌──────────┐ │   │
│                              │ ✅ DUE   │       │ ❌ REJECT│ │   │
│                              │ CREATED  │       │ TRY OTHER│ │   │
│                              └──────────┘       └──────────┘ │   │
│                                                              │   │
│                      ┌───────────────────────────────────────┘   │
│                      │                                           │
│                      ▼                                           │
│               ┌──────────────┐                                   │
│               │  🧾 RECEIPT  │                                   │
│               │ (Print/Send) │                                   │
│               └──────────────┘                                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.3.10 Reviews & Ratings Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-REV-001** | View Shop Rating | See overall shop rating | 🔴 High | 🆓 Free |
| **S-REV-002** | View Customer Reviews | Read reviews from customers | 🔴 High | 🆓 Free |
| **S-REV-003** | Respond to Reviews | Reply to customer reviews | 🟡 Medium | 🔷 Pro |
| **S-REV-004** | Report Unfair Reviews | Flag inappropriate reviews | 🟡 Medium | 🆓 Free |
| **S-REV-005** | Review Analytics | Insights about reviews | 🟢 Low | 🔶 Enterprise |

---

#### 4.3.11 Notification Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-NTF-001** | Push Notifications | Receive real-time alerts | 🔴 High | 🆓 Free |
| **S-NTF-002** | New Due Approval | Alert when user approves/rejects due | 🔴 High | 🆓 Free |
| **S-NTF-003** | Payment Received | Alert when payment is received | 🔴 High | 🆓 Free |
| **S-NTF-004** | Overdue Alerts | Daily alert for overdue payments | 🔴 High | 🆓 Free |
| **S-NTF-005** | New Customer Alert | Alert when new customer verified | 🟡 Medium | 🆓 Free |
| **S-NTF-006** | Bank Disbursement | Alert when bank pays for large due | 🔴 High | 🆓 Free |
| **S-NTF-007** | New Review Alert | Alert when customer leaves review | 🟡 Medium | 🆓 Free |
| **S-NTF-008** | Subscription Reminder | Alert before subscription expires | 🟡 Medium | 🆓 Free |
| **S-NTF-009** | Notification Settings | Customize notification preferences | 🟡 Medium | 🆓 Free |
| **S-NTF-010** | SMS Notifications | Receive SMS for critical alerts | 🟡 Medium | 🔷 Pro |

---

#### 4.3.12 Security & Settings Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-SEC-001** | Two-Factor Authentication | Enable 2FA for login | 🔴 High | 🆓 Free |
| **S-SEC-002** | Change Password | Update account password | 🔴 High | 🆓 Free |
| **S-SEC-003** | Login History | View all login sessions | 🟡 Medium | 🔷 Pro |
| **S-SEC-004** | Trusted Devices | Manage trusted devices | 🟡 Medium | 🔷 Pro |
| **S-SEC-005** | Activity Log | View all account activity | 🟡 Medium | 🔷 Pro |
| **S-SEC-006** | Staff Access | Add staff with limited access | 🟢 Low | 🔶 Enterprise |
| **S-SEC-007** | Data Backup | Export all shop data | 🟢 Low | 🔶 Enterprise |

---

#### 4.3.13 Support & Help Features

| Feature ID | Feature Name | Description | Priority | Tier |
|------------|--------------|-------------|----------|------|
| **S-HLP-001** | FAQ/Help Center | Browse frequently asked questions | 🟡 Medium | 🆓 Free |
| **S-HLP-002** | Chat with Support | Real-time support chat | 🔴 High | 🆓 Free |
| **S-HLP-003** | Phone Support | Call support hotline | 🟡 Medium | 🔷 Pro |
| **S-HLP-004** | Report a Problem | Report bugs or issues | 🟡 Medium | 🆓 Free |
| **S-HLP-005** | Tutorials | Interactive app tutorials | 🟢 Low | 🆓 Free |
| **S-HLP-006** | Terms & Policies | View terms, privacy policy | 🔴 High | 🆓 Free |
| **S-HLP-007** | Language Settings | Change app language (BN/EN) | 🟡 Medium | 🆓 Free |

---

### 4.4 Shop Feature Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                  🏪 SHOP FEATURE SUMMARY                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  MODULE                │ FEATURES │ HIGH │ MED │ LOW    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  Account Management    │    10    │  5   │  4  │  1     │   │
│  │  Customer Verification │    7     │  4   │  2  │  1     │   │
│  │  Due/Credit Management │    12    │  7   │  4  │  1     │   │
│  │  Customer Management   │    10    │  3   │  4  │  3     │   │
│  │  Reports & Analytics   │    10    │  4   │  5  │  1     │   │
│  │  Communication         │    8     │  3   │  3  │  2     │   │
│  │  Payment & Settlement  │    8     │  5   │  3  │  0     │   │
│  │  🆕 Product & Inventory│    25    │  9   │  13 │  3     │   │
│  │  🆕 POS (Point of Sale)│    25    │  14  │  10 │  1     │   │
│  │  Reviews & Ratings     │    5     │  2   │  2  │  1     │   │
│  │  Notifications         │    10    │  5   │  5  │  0     │   │
│  │  Security & Settings   │    7     │  2   │  3  │  2     │   │
│  │  Support & Help        │    7     │  2   │  4  │  1     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  TOTAL                 │   144    │  65  │  62 │  17    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════════ │
│                                                                 │
│  PRIORITY DISTRIBUTION:                                         │
│  🔴 High Priority:   65 features (45%) - Must have for MVP      │
│  🟡 Medium Priority: 62 features (43%) - Phase 2 release        │
│  🟢 Low Priority:    17 features (12%) - Future enhancements    │
│                                                                 │
│  ══════════════════════════════════════════════════════════════ │
│                                                                 │
│  TIER DISTRIBUTION:                                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  🆓 FREE          │  87 features  │  60%  │ Basic access │   │
│  │  🔷 PRO           │  48 features  │  33%  │ ৳499/month   │   │
│  │  🔶 ENTERPRISE    │   9 features  │   7%  │ ৳1,499/month │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  FREE TIER HIGHLIGHTS (50 Customers Max):                       │
│  ✅ Shop Registration & Profile                                 │
│  ✅ Scan QR & Verify Customer Score                             │
│  ✅ Create/Manage Dues (Baki)                                   │
│  ✅ Mark Payments as Paid                                       │
│  ✅ Basic Customer Management                                   │
│  ✅ Dashboard & Daily Reports                                   │
│  ✅ Receive Online Payments                                     │
│  ✅ View & Respond to Reviews                                   │
│  ✅ Push Notifications                                          │
│  ✅ Chat with Customers & Support                               │
│  ✅ 🆕 Product Management (Add, Edit, Delete)                   │
│  ✅ 🆕 Product Images & Barcode Generation                      │
│  ✅ 🆕 Barcode Scanning at POS                                  │
│  ✅ 🆕 POS Terminal (Cash, SSL, Due Payments)                   │
│  ✅ 🆕 Add Products to Cart                                     │
│  ✅ 🆕 Send Due Requests to Customers                           │
│  ✅ 🆕 Digital Receipts                                         │
│                                                                 │
│  PRO TIER ADDS (500 Customers Max):                             │
│  ➕ View Customer Credit History                                │
│  ➕ View Customer Reviews from Other Shops                      │
│  ➕ Bulk Payment Entry                                          │
│  ➕ Advanced Search & Filter                                    │
│  ➕ Custom Customer Credit Limits                               │
│  ➕ Customer Notes                                              │
│  ➕ Weekly/Monthly Reports                                      │
│  ➕ Export Reports (PDF/Excel)                                  │
│  ➕ Bulk SMS Reminders                                          │
│  ➕ Automated Payment Reminders                                 │
│  ➕ Message Templates                                           │
│  ➕ Respond to Customer Reviews                                 │
│  ➕ SMS Notifications                                           │
│  ➕ Login History & Activity Log                                │
│  ➕ 🆕 Product: Multiple Images per Product                     │
│  ➕ 🆕 Product: Print Barcode Labels                            │
│  ➕ 🆕 Product: Bulk Import (Excel/CSV)                         │
│  ➕ 🆕 Product: Cost Price & Profit Tracking                    │
│  ➕ 🆕 Product: Stock Management & Low Stock Alerts             │
│  ➕ 🆕 Product: Product Variants (Size/Color)                   │
│  ➕ 🆕 POS: Apply Discounts & Coupons                           │
│  ➕ 🆕 POS: Split Payments                                      │
│  ➕ 🆕 POS: Print Receipts                                      │
│  ➕ 🆕 POS: Hold/Resume Transactions                            │
│  ➕ 🆕 POS: Barcode Scanner                                     │
│  ➕ 🆕 POS: Void Transactions                                   │
│  ➕ Phone Support                                               │
│                                                                 │
│  ENTERPRISE TIER ADDS (Unlimited Customers):                    │
│  ➕ Yearly Business Reports                                     │
│  ➕ Customer Analytics & Insights                               │
│  ➕ Trending Products Report                                    │
│  ➕ Review Analytics                                            │
│  ➕ Staff Access (Multi-user)                                   │
│  ➕ Data Backup & Export                                        │
│  ➕ Dedicated Account Manager                                   │
│  ➕ API Access                                                  │
│  ➕ Priority Support                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.5 Bank Feature List

Banks are critical partners in the SHOJOGI ecosystem. They provide micro-loans to users based on SHOJOGI credit scores, with a unique model where loan amounts are disbursed directly to shops (not users) to prevent fraud.

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   🏦🏦🏦   BANK FEATURE LIST   🏦🏦🏦                           │
│                                                                 │
│   SHOJOGI Partner Bank Portal                                   │
│   Total Features: 87 across 10 Modules                          │
│                                                                 │
│   Feature ID Format: B-XXX-###                                  │
│   B = Bank | XXX = Module Code | ### = Feature Number           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.1 Bank Onboarding & Account Management (B-ACC)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-ACC-001** | Bank Registration | Register bank as SHOJOGI partner | 🔴 High |
| **B-ACC-002** | Branch Management | Add/manage multiple branch locations | 🔴 High |
| **B-ACC-003** | Bank Profile Setup | Configure bank details, logo, contact info | 🔴 High |
| **B-ACC-004** | API Key Generation | Generate secure API keys for integration | 🔴 High |
| **B-ACC-005** | Admin User Management | Create admin users with role-based access | 🔴 High |
| **B-ACC-006** | Loan Officer Accounts | Create accounts for loan officers | 🔴 High |
| **B-ACC-007** | Role & Permission Management | Define granular permissions for staff | 🟡 Medium |
| **B-ACC-008** | Bank Verification | Upload trade license, BFIU compliance docs | 🔴 High |
| **B-ACC-009** | Integration Settings | Configure webhook URLs, callback endpoints | 🟡 Medium |
| **B-ACC-010** | Partnership Dashboard | View commission earnings & loan statistics | 🟡 Medium |

**Bank Partnership Revenue Model:**

```
┌─────────────────────────────────────────────────────────────────┐
│              🏦 BANK PARTNERSHIP - COMMISSION MODEL             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  💚 ALL BANK FEATURES ARE INCLUDED IN PARTNERSHIP! 💚           │
│                                                                 │
│  Banks do NOT pay monthly subscription fees.                    │
│  SHOJOGI earns through COMMISSION on each loan disbursed.       │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           💰 COMMISSION STRUCTURE                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  LOAN AMOUNT            │  SHOJOGI COMMISSION           │   │
│  │  ───────────────────────┼────────────────────────────   │   │
│  │  ৳1,000 - ৳5,000        │  5% of loan amount            │   │
│  │  ৳5,001 - ৳20,000       │  3% of loan amount            │   │
│  │  ৳20,001 - ৳50,000      │  2% of loan amount            │   │
│  │  ৳50,000+               │  1.5% of loan amount          │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           📊 ADDITIONAL REVENUE STREAMS                  │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  • Credit Report Access:     ৳50 per report             │   │
│  │  • Bulk Data API Access:     ৳10,000/month              │   │
│  │  • Risk Assessment Report:   ৳100 per assessment        │   │
│  │  • Custom Integration:       One-time setup fee         │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  EXAMPLE CALCULATION:                                           │
│  ─────────────────────                                          │
│  User applies for ৳15,000 loan at Rahim Electronics             │
│  Bank approves and disburses to shop                            │
│  SHOJOGI Commission: ৳15,000 × 3% = ৳450 (one-time)             │
│                                                                 │
│  WHY THIS MODEL WORKS:                                          │
│  ✅ No barrier to entry for banks                               │
│  ✅ Banks only pay when they earn (loan interest)               │
│  ✅ SHOJOGI earns more when banks succeed                       │
│  ✅ Aligned incentives = Quality credit data                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.2 User Credit Assessment (B-CRD)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-CRD-001** | Search User by NID | Look up user credit profile by NID | 🔴 High |
| **B-CRD-002** | Search User by Phone | Look up user by registered phone | 🔴 High |
| **B-CRD-003** | View Credit Score | See user's SHOJOGI credit score (300-850) | 🔴 High |
| **B-CRD-004** | Score Breakdown | View detailed score factors breakdown | 🔴 High |
| **B-CRD-005** | Transaction History | View user's complete transaction history | 🔴 High |
| **B-CRD-006** | Payment Behavior Analysis | See on-time vs late payment patterns | 🔴 High |
| **B-CRD-007** | Shop Relationship Map | View which shops user transacts with | 🟡 Medium |
| **B-CRD-008** | Current Obligations | View user's existing dues & loans | 🔴 High |
| **B-CRD-009** | Score History Trend | View score changes over time (graph) | 🟡 Medium |
| **B-CRD-010** | Risk Assessment Score | SHOJOGI-generated risk level (Low/Med/High) | 🔴 High |
| **B-CRD-011** | Fraud Flag Check | Check if user has any fraud flags | 🔴 High |
| **B-CRD-012** | Verification Status | Check NID, phone, address verification status | 🔴 High |

**Credit Assessment Dashboard:**

```
┌─────────────────────────────────────────────────────────────────┐
│  B-CRD: CREDIT ASSESSMENT INTERFACE                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         🔍 USER CREDIT LOOKUP                            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Search by: [NID ▼]  [_________________________]  [🔍]  │   │
│  │                                                         │   │
│  │  ═══════════════════════════════════════════════════    │   │
│  │                                                         │   │
│  │  👤 KARIM UDDIN                                         │   │
│  │  NID: 1990-XXXX-XXXX-XXXX                               │   │
│  │  Phone: +880 17XX-XXXXXX (✅ Verified)                  │   │
│  │  Member Since: March 2023                               │   │
│  │                                                         │   │
│  │  ┌───────────────────────────────────────────────────┐ │   │
│  │  │                                                   │ │   │
│  │  │         SHOJOGI CREDIT SCORE                      │ │   │
│  │  │                                                   │ │   │
│  │  │              ┌─────────┐                          │ │   │
│  │  │              │   745   │  🟢 GOOD                 │ │   │
│  │  │              └─────────┘                          │ │   │
│  │  │                                                   │ │   │
│  │  │   300 ────────────█████████████░░░░░──── 850      │ │   │
│  │  │        Poor    Fair    Good    Excellent          │ │   │
│  │  │                                                   │ │   │
│  │  └───────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  │  ──── SCORE FACTORS ─────────────────────────────────   │   │
│  │                                                         │   │
│  │  │ Factor              │ Weight │ Score  │ Impact     │ │   │
│  │  │─────────────────────│────────│────────│────────────│ │   │
│  │  │ Payment History     │  35%   │ 92/100 │ 🟢 Strong  │ │   │
│  │  │ Credit Utilization  │  20%   │ 78/100 │ 🟢 Good    │ │   │
│  │  │ Account Age         │  15%   │ 85/100 │ 🟢 Good    │ │   │
│  │  │ Transaction Volume  │  10%   │ 70/100 │ 🟡 Fair    │ │   │
│  │  │ Shop Diversity      │  10%   │ 65/100 │ 🟡 Fair    │ │   │
│  │  │ Repayment Speed     │   5%   │ 88/100 │ 🟢 Good    │ │   │
│  │  │ Dispute History     │   5%   │ 95/100 │ 🟢 Strong  │ │   │
│  │                                                         │   │
│  │  ──── CURRENT OBLIGATIONS ───────────────────────────   │   │
│  │                                                         │   │
│  │  Active Shop Dues:     ৳2,500 (across 2 shops)         │   │
│  │  Active Bank Loans:    ৳0                               │   │
│  │  Total Outstanding:    ৳2,500                           │   │
│  │  Recommended Limit:    ৳15,000                          │   │
│  │                                                         │   │
│  │  ──── RISK ASSESSMENT ───────────────────────────────   │   │
│  │                                                         │   │
│  │  🟢 LOW RISK                                            │   │
│  │  • 98% on-time payments (last 12 months)                │   │
│  │  • No fraud flags                                       │   │
│  │  • Stable transaction pattern                           │   │
│  │  • 18 months account history                            │   │
│  │                                                         │   │
│  │  [📊 Full Report]  [📋 Print]  [✅ CREATE LOAN OFFER]   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.3 Loan Product Management (B-PRD)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-PRD-001** | Create Loan Product | Define new loan product with terms | 🔴 High |
| **B-PRD-002** | Set Interest Rates | Configure interest rate per product | 🔴 High |
| **B-PRD-003** | Set Tenure Options | Define loan duration options (3/6/12 months) | 🔴 High |
| **B-PRD-004** | Set Amount Range | Define min/max loan amounts | 🔴 High |
| **B-PRD-005** | Set Eligibility Criteria | Define minimum score, age, etc. | 🔴 High |
| **B-PRD-006** | Processing Fee Setup | Configure processing/service fees | 🟡 Medium |
| **B-PRD-007** | Late Payment Penalties | Define late payment fee structure | 🟡 Medium |
| **B-PRD-008** | Product Activation/Deactivation | Enable/disable loan products | 🔴 High |
| **B-PRD-009** | Promotional Offers | Create limited-time special rates | 🟢 Low |
| **B-PRD-010** | Score-Based Pricing | Different rates based on credit score | 🟡 Medium |

**Loan Product Configuration:**

```
┌─────────────────────────────────────────────────────────────────┐
│  B-PRD: LOAN PRODUCT MANAGEMENT                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         📦 LOAN PRODUCTS                                 │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  [+ Create New Product]                                 │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 📦 SHOJOGI MICRO LOAN                   🟢 ACTIVE│   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  Amount Range:     ৳5,000 - ৳25,000             │   │   │
│  │  │  Interest Rate:    12% - 18% p.a. (score-based) │   │   │
│  │  │  Tenure Options:   3, 6, 9, 12 months           │   │   │
│  │  │  Processing Fee:   1.5%                         │   │   │
│  │  │  Min Credit Score: 650                          │   │   │
│  │  │                                                 │   │   │
│  │  │  ──── SCORE-BASED INTEREST ─────────────────    │   │   │
│  │  │  │ Score Range │ Interest │ Max Amount │        │   │   │
│  │  │  │─────────────│──────────│────────────│        │   │   │
│  │  │  │ 750 - 850   │ 12% p.a. │ ৳25,000    │        │   │   │
│  │  │  │ 700 - 749   │ 14% p.a. │ ৳20,000    │        │   │   │
│  │  │  │ 650 - 699   │ 18% p.a. │ ৳10,000    │        │   │   │
│  │  │                                                 │   │   │
│  │  │  Total Disbursed: ৳12,50,000 (127 loans)        │   │   │
│  │  │  Default Rate: 2.3%                             │   │   │
│  │  │                                                 │   │   │
│  │  │  [✏️ Edit] [📊 Analytics] [⏸️ Deactivate]       │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 📦 EMERGENCY QUICK LOAN              🟢 ACTIVE  │   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  Amount Range:     ৳1,000 - ৳5,000              │   │   │
│  │  │  Interest Rate:    15% p.a. (flat)              │   │   │
│  │  │  Tenure:           1, 2, 3 months               │   │   │
│  │  │  Processing Fee:   0%                           │   │   │
│  │  │  Min Credit Score: 600                          │   │   │
│  │  │  Special:          24-hour approval             │   │   │
│  │  │                                                 │   │   │
│  │  │  [✏️ Edit] [📊 Analytics] [⏸️ Deactivate]       │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.4 Loan Application Processing (B-APP)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-APP-001** | View Pending Applications | See all incoming loan applications | 🔴 High |
| **B-APP-002** | Application Details | View full application with user data | 🔴 High |
| **B-APP-003** | Credit Score Review | Review SHOJOGI score for applicant | 🔴 High |
| **B-APP-004** | Verify Shop Details | Verify the shop where loan will be disbursed | 🔴 High |
| **B-APP-005** | Approve Loan | Approve loan application | 🔴 High |
| **B-APP-006** | Reject Loan | Reject with mandatory reason | 🔴 High |
| **B-APP-007** | Request More Info | Ask user for additional documents | 🟡 Medium |
| **B-APP-008** | Auto-Approval Rules | Set rules for automatic approval | 🟡 Medium |
| **B-APP-009** | Assign to Officer | Assign application to specific loan officer | 🟡 Medium |
| **B-APP-010** | Application Queue | Priority queue based on score/amount | 🟡 Medium |
| **B-APP-011** | Bulk Processing | Approve/reject multiple applications | 🟢 Low |
| **B-APP-012** | Application History | View all past applications with status | 🟡 Medium |

**Loan Application Processing Interface:**

```
┌─────────────────────────────────────────────────────────────────┐
│  B-APP: LOAN APPLICATION PROCESSING                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         📋 PENDING APPLICATIONS (23)                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Filter: [All ▼] [Score: 650+ ▼] [Amount ▼] [Date ▼]   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ #APP-2025-0458        ⏰ 2 hours ago    🔴 NEW  │   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  👤 Fatima Begum                                │   │   │
│  │  │  Score: 765 🟢 │ Risk: LOW │ Verified: ✅       │   │   │
│  │  │                                                 │   │   │
│  │  │  Requested:  ৳15,000                            │   │   │
│  │  │  Product:    SHOJOGI Micro Loan                 │   │   │
│  │  │  Tenure:     6 months                           │   │   │
│  │  │  Purpose:    Electronics Purchase               │   │   │
│  │  │                                                 │   │   │
│  │  │  🏪 Disburse To: Rahim Electronics, Mirpur      │   │   │
│  │  │     Shop Score: 4.8⭐ │ Verified: ✅            │   │   │
│  │  │                                                 │   │   │
│  │  │  [👁️ View Full] [✅ Approve] [❌ Reject]        │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ #APP-2025-0457        ⏰ 5 hours ago            │   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  👤 Rafiq Islam                                 │   │   │
│  │  │  Score: 680 🟡 │ Risk: MEDIUM │ Verified: ✅    │   │   │
│  │  │                                                 │   │   │
│  │  │  Requested:  ৳8,000                             │   │   │
│  │  │  Product:    Emergency Quick Loan               │   │   │
│  │  │  Tenure:     3 months                           │   │   │
│  │  │  Purpose:    Medical Emergency                  │   │   │
│  │  │                                                 │   │   │
│  │  │  🏪 Disburse To: Life Care Pharmacy, Dhanmondi  │   │   │
│  │  │     Shop Score: 4.5⭐ │ Verified: ✅            │   │   │
│  │  │                                                 │   │   │
│  │  │  ⚠️ NOTE: 2 late payments in last 6 months      │   │   │
│  │  │                                                 │   │   │
│  │  │  [👁️ View Full] [✅ Approve] [❌ Reject]        │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         ⚙️ AUTO-APPROVAL RULES (Premium)                 │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ✅ Rule 1: Auto-approve if:                            │   │
│  │     • Score ≥ 750                                       │   │
│  │     • Amount ≤ ৳10,000                                  │   │
│  │     • No existing loans                                 │   │
│  │     • Account age ≥ 12 months                           │   │
│  │                                                         │   │
│  │  ✅ Rule 2: Auto-approve if:                            │   │
│  │     • Previous loan with us (paid on time)              │   │
│  │     • Score ≥ 700                                       │   │
│  │     • Amount ≤ previous loan amount                     │   │
│  │                                                         │   │
│  │  [+ Add Rule]  [⚙️ Configure]                           │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.5 Loan Disbursement (B-DSB)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-DSB-001** | Initiate Disbursement | Start disbursement to shop account | 🔴 High |
| **B-DSB-002** | Verify Shop Bank Account | Confirm shop's bank account details | 🔴 High |
| **B-DSB-003** | Generate Disbursement ID | Create unique tracking ID for payment | 🔴 High |
| **B-DSB-004** | Direct Shop Payment | Transfer funds directly to shop | 🔴 High |
| **B-DSB-005** | Disbursement Confirmation | Send confirmation to user, shop, bank | 🔴 High |
| **B-DSB-006** | Generate Loan Agreement | Auto-generate digital loan agreement | 🔴 High |
| **B-DSB-007** | E-Signature Collection | Collect user's digital signature | 🟡 Medium |
| **B-DSB-008** | Disbursement Queue | View pending disbursements | 🟡 Medium |
| **B-DSB-009** | Bulk Disbursement | Process multiple disbursements at once | 🟢 Low |
| **B-DSB-010** | Disbursement Scheduling | Schedule disbursement for specific time | 🟢 Low |

**Disbursement Flow (Critical Security Feature):**

```
┌─────────────────────────────────────────────────────────────────┐
│  B-DSB: SECURE DISBURSEMENT FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              🔒 FRAUD-PROOF DISBURSEMENT                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│     ❌ TRADITIONAL MODEL (Risky):                               │
│     ──────────────────────────────                              │
│     Bank → User (Cash) → User buys goods → May misuse funds     │
│                                                                 │
│     ✅ SHOJOGI MODEL (Secure):                                  │
│     ───────────────────────────                                 │
│     Bank → Shop (Direct) → User gets goods → No cash misuse     │
│                                                                 │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  DISBURSEMENT FLOW                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│     STEP 1: User applies for loan at specific shop              │
│         │   (e.g., ৳15,000 at Rahim Electronics)                │
│         ▼                                                       │
│     STEP 2: Bank approves based on SHOJOGI score                │
│         │                                                       │
│         ▼                                                       │
│     STEP 3: Bank sends ৳15,000 DIRECTLY to shop's bank          │
│         │   (User NEVER touches the money)                      │
│         ▼                                                       │
│     STEP 4: Shop receives payment confirmation                  │
│         │                                                       │
│         ▼                                                       │
│     STEP 5: Shop gives goods/services to user                   │
│         │                                                       │
│         ▼                                                       │
│     STEP 6: User repays bank in monthly EMIs                    │
│                                                                 │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  WHY THIS WORKS:                                                │
│  ✅ User cannot take cash and disappear                         │
│  ✅ Shop is guaranteed payment                                  │
│  ✅ Bank has clear audit trail                                  │
│  ✅ Purpose of loan is verified (goods received)                │
│  ✅ Reduces default risk significantly                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.6 Loan Repayment & Collection (B-RPY)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-RPY-001** | View Active Loans | See all currently active loans | 🔴 High |
| **B-RPY-002** | EMI Schedule View | View EMI schedule for each loan | 🔴 High |
| **B-RPY-003** | Record Payment | Record EMI payment received | 🔴 High |
| **B-RPY-004** | Payment Gateway Integration | Accept payments via bKash/Nagad/Cards | 🔴 High |
| **B-RPY-005** | Auto-Debit Setup | Set up auto-debit for EMIs | 🟡 Medium |
| **B-RPY-006** | Payment Reminders | Send automated payment reminders | 🔴 High |
| **B-RPY-007** | Overdue Detection | Identify overdue payments | 🔴 High |
| **B-RPY-008** | Late Fee Calculation | Auto-calculate late payment fees | 🟡 Medium |
| **B-RPY-009** | Partial Payment | Accept partial EMI payments | 🟡 Medium |
| **B-RPY-010** | Early Closure | Process early loan closure | 🟡 Medium |
| **B-RPY-011** | Prepayment Penalty | Configure/waive prepayment fees | 🟢 Low |
| **B-RPY-012** | Collection Assignment | Assign overdue loans to collection team | 🟡 Medium |

**Loan Portfolio Dashboard:**

```
┌─────────────────────────────────────────────────────────────────┐
│  B-RPY: LOAN PORTFOLIO MANAGEMENT                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         💰 ACTIVE LOAN PORTFOLIO                         │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌───────────────┬───────────────┬───────────────┐     │   │
│  │  │ TOTAL ACTIVE  │  TOTAL VALUE  │  COLLECTION   │     │   │
│  │  │     127       │  ৳18,75,000   │    97.8%      │     │   │
│  │  │    Loans      │  Outstanding  │  On-Time Rate │     │   │
│  │  └───────────────┴───────────────┴───────────────┘     │   │
│  │                                                         │   │
│  │  ──── LOAN STATUS BREAKDOWN ─────────────────────────   │   │
│  │                                                         │   │
│  │  🟢 Current (On-Time):     118 loans │ ৳17,25,000      │   │
│  │  🟡 1-30 Days Overdue:       6 loans │ ৳95,000         │   │
│  │  🟠 31-60 Days Overdue:      2 loans │ ৳35,000         │   │
│  │  🔴 60+ Days Overdue:        1 loan  │ ৳20,000         │   │
│  │                                                         │   │
│  │  ══════════════════════════════════════════════════    │   │
│  │                                                         │   │
│  │  ──── TODAY'S EMIs DUE ──────────────────────────────   │   │
│  │                                                         │   │
│  │  │ Loan ID    │ Borrower      │ EMI     │ Status     │  │   │
│  │  │────────────│───────────────│─────────│────────────│  │   │
│  │  │ LN-2025-089│ Karim Uddin   │ ৳1,450  │ ✅ Paid    │  │   │
│  │  │ LN-2025-092│ Fatima Begum  │ ৳2,100  │ ⏳ Pending │  │   │
│  │  │ LN-2025-095│ Rafiq Islam   │ ৳890    │ ⏳ Pending │  │   │
│  │  │ LN-2025-101│ Nasima Akter  │ ৳1,650  │ ✅ Paid    │  │   │
│  │  │ LN-2025-103│ Jahangir Alam │ ৳3,200  │ ⏳ Pending │  │   │
│  │                                                         │   │
│  │  Expected Today: ৳9,290 │ Collected: ৳3,100 (33%)       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         ⚠️ OVERDUE LOANS REQUIRING ACTION                │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🔴 LN-2024-856          OVERDUE: 45 Days        │   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  👤 Abdul Hannan                                │   │   │
│  │  │  Phone: +880 17XX-XXXXXX                        │   │   │
│  │  │                                                 │   │   │
│  │  │  Original Loan:    ৳12,000                      │   │   │
│  │  │  Outstanding:      ৳8,500                       │   │   │
│  │  │  Overdue Amount:   ৳3,400 (2 EMIs)              │   │   │
│  │  │  Late Fee Accrued: ৳340                         │   │   │
│  │  │                                                 │   │   │
│  │  │  Last Contact:     22 Dec 2025 (8 days ago)     │   │   │
│  │  │  Last Payment:     15 Nov 2025                  │   │   │
│  │  │                                                 │   │   │
│  │  │  SHOJOGI Score Impact: 745 → 680 (↓65 points)   │   │   │
│  │  │                                                 │   │   │
│  │  │  [📞 Call] [💬 Message] [📋 Collection] [⚖️ Legal]│   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.5.7 Reports & Analytics (B-RPT)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-RPT-001** | Daily Disbursement Report | View daily loan disbursements | 🔴 High |
| **B-RPT-002** | Daily Collection Report | View daily EMI collections | 🔴 High |
| **B-RPT-003** | Loan Portfolio Report | Overview of entire loan book | 🔴 High |
| **B-RPT-004** | Overdue/NPA Report | Track non-performing assets | 🔴 High |
| **B-RPT-005** | Officer Performance Report | Loans processed per officer | 🟡 Medium |
| **B-RPT-006** | Product Performance Report | Performance by loan product | 🟡 Medium |
| **B-RPT-007** | Risk Analysis Report | Risk distribution analysis | 🟡 Medium |
| **B-RPT-008** | Branch-wise Report | Performance by branch | 🟡 Medium |
| **B-RPT-009** | Export Reports | Export to PDF/Excel | 🔴 High |
| **B-RPT-010** | Custom Report Builder | Create custom reports | 🟢 Low |
| **B-RPT-011** | Scheduled Reports | Auto-generate daily/weekly/monthly | 🟡 Medium |
| **B-RPT-012** | Regulatory Reports | Generate Bangladesh Bank compliant reports | 🔴 High |

---

#### 4.5.8 Risk Management (B-RSK)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-RSK-001** | Risk Dashboard | Overview of portfolio risk | 🔴 High |
| **B-RSK-002** | Fraud Alert System | Real-time fraud detection alerts | 🔴 High |
| **B-RSK-003** | Suspicious Activity Monitor | Flag unusual patterns | 🔴 High |
| **B-RSK-004** | Blacklist Management | Maintain list of blocked users | 🔴 High |
| **B-RSK-005** | Concentration Risk View | Check over-exposure to segments | 🟡 Medium |
| **B-RSK-006** | Shop Risk Assessment | View risk level of partner shops | 🟡 Medium |
| **B-RSK-007** | Early Warning System | Predict potential defaults | 🟡 Medium |
| **B-RSK-008** | Exposure Limits | Set max exposure per user/shop | 🔴 High |

---

#### 4.5.9 Communication & Notifications (B-COM)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-COM-001** | In-App Messaging | Message users through SHOJOGI | 🔴 High |
| **B-COM-002** | Bulk SMS | Send SMS to multiple borrowers | 🟡 Medium |
| **B-COM-003** | Email Notifications | Automated email alerts | 🟡 Medium |
| **B-COM-004** | Payment Reminder Templates | Pre-built reminder messages | 🔴 High |
| **B-COM-005** | Chat with Users | Real-time chat support | 🔴 High |
| **B-COM-006** | Chat with Shops | Communicate with partner shops | 🔴 High |
| **B-COM-007** | Notification History | View all sent notifications | 🟡 Medium |
| **B-COM-008** | Promotional Messages | Send loan offers to eligible users | 🟢 Low |

---

#### 4.5.10 Integration & API (B-API)

| Feature ID | Feature Name | Description | Priority |
|------------|--------------|-------------|----------|
| **B-API-001** | REST API Access | Programmatic access to SHOJOGI data | 🔴 High |
| **B-API-002** | Credit Score API | Fetch user credit score via API | 🔴 High |
| **B-API-003** | Loan Application API | Submit loan applications via API | 🟡 Medium |
| **B-API-004** | Disbursement API | Trigger disbursements via API | 🟡 Medium |
| **B-API-005** | Webhook Notifications | Receive real-time event notifications | 🔴 High |
| **B-API-006** | Core Banking Integration | Connect to bank's CBS | 🔴 High |
| **B-API-007** | Payment Gateway Integration | bKash/Nagad/SSLCommerz integration | 🔴 High |
| **B-API-008** | API Rate Limiting | Control API usage limits | 🟡 Medium |
| **B-API-009** | API Documentation | Access to API docs & sandbox | 🔴 High |

**API Integration Architecture:**

```
┌─────────────────────────────────────────────────────────────────┐
│  B-API: INTEGRATION ARCHITECTURE                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              🔗 SHOJOGI BANK API                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│       ┌─────────────────────────────────────────────┐          │
│       │             BANK'S SYSTEMS                  │          │
│       │  ┌─────────┐  ┌─────────┐  ┌─────────┐     │          │
│       │  │ Core    │  │ Loan    │  │ Mobile  │     │          │
│       │  │ Banking │  │ Mgmt    │  │ App     │     │          │
│       │  └────┬────┘  └────┬────┘  └────┬────┘     │          │
│       └───────│────────────│────────────│──────────┘          │
│               │            │            │                      │
│               └────────────┼────────────┘                      │
│                            │                                   │
│                            ▼                                   │
│               ┌────────────────────────┐                       │
│               │    SHOJOGI API         │                       │
│               │    GATEWAY             │                       │
│               └────────────────────────┘                       │
│                            │                                   │
│          ┌─────────────────┼─────────────────┐                 │
│          │                 │                 │                 │
│          ▼                 ▼                 ▼                 │
│   ┌────────────┐   ┌────────────┐   ┌────────────┐            │
│   │ Credit     │   │ Loan       │   │ Payment    │            │
│   │ Score API  │   │ Status API │   │ Gateway    │            │
│   └────────────┘   └────────────┘   └────────────┘            │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  SAMPLE API ENDPOINTS:                                          │
│                                                                 │
│  GET  /api/v1/users/{nid}/credit-score                         │
│       → Returns: score, risk_level, factors                    │
│                                                                 │
│  GET  /api/v1/users/{nid}/transaction-history                  │
│       → Returns: transactions[], summary                       │
│                                                                 │
│  POST /api/v1/loans/applications                               │
│       → Creates new loan application                           │
│                                                                 │
│  POST /api/v1/loans/{loan_id}/disburse                         │
│       → Triggers disbursement to shop                          │
│                                                                 │
│  WEBHOOK /webhooks/payment-received                            │
│       → Notifies bank when EMI is paid                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.6 Bank Feature Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                  🏦 BANK FEATURE SUMMARY                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  MODULE                    │ FEATURES │ HIGH │ MED │ LOW│   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  Account & Onboarding      │    10    │  6   │  3  │  1 │   │
│  │  Credit Assessment         │    12    │  10  │  2  │  0 │   │
│  │  Loan Products             │    10    │  6   │  3  │  1 │   │
│  │  Application Processing    │    12    │  6   │  5  │  1 │   │
│  │  Disbursement              │    10    │  6   │  2  │  2 │   │
│  │  Repayment & Collection    │    12    │  6   │  5  │  1 │   │
│  │  Reports & Analytics       │    12    │  6   │  4  │  2 │   │
│  │  Risk Management           │     8    │  5   │  3  │  0 │   │
│  │  Communication             │     8    │  4   │  3  │  1 │   │
│  │  Integration & API         │     9    │  6   │  3  │  0 │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  TOTAL                     │   103    │  62  │  33 │  8 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  PRIORITY DISTRIBUTION:                                         │
│  🔴 High Priority:   62 features (60%) - Must have for launch   │
│  🟡 Medium Priority: 33 features (32%) - Phase 2 release        │
│  🟢 Low Priority:     8 features (8%)  - Future enhancements    │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  💚 ALL 103 BANK FEATURES INCLUDED IN PARTNERSHIP! 💚           │
│                                                                 │
│  SHOJOGI uses a COMMISSION-BASED model for banks.               │
│  Banks do NOT pay monthly subscription fees.                    │
│  All features are available to all partner banks.               │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  💰 REVENUE FROM BANKS:                                         │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  LOAN AMOUNT            │  SHOJOGI COMMISSION           │   │
│  ├─────────────────────────┼───────────────────────────────┤   │
│  │  ৳1,000 - ৳5,000        │  5% of loan amount            │   │
│  │  ৳5,001 - ৳20,000       │  3% of loan amount            │   │
│  │  ৳20,001 - ৳50,000      │  2% of loan amount            │   │
│  │  ৳50,000+               │  1.5% of loan amount          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ADDITIONAL REVENUE:                                            │
│  • Credit Report Access:     ৳50 per report                    │
│  • Bulk Data API:            ৳10,000/month                     │
│  • Risk Assessment Report:   ৳100 per assessment               │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  WHY COMMISSION MODEL WORKS:                                    │
│  ✅ No barrier to entry for banks                              │
│  ✅ Banks only pay when they earn (loan interest)              │
│  ✅ SHOJOGI earns more when banks succeed                      │
│  ✅ Aligned incentives = Quality credit data                   │
│  ✅ Win-win partnership model                                  │
│                                                                 │
│  BANK PARTNERSHIP INCLUDES:                                     │
│  ✅ Full credit score access                                    │
│  ✅ Complete transaction history                                │
│  ✅ Loan application processing                                 │
│  ✅ Direct disbursement to shops                                │
│  ✅ EMI collection & tracking                                   │
│  ✅ All reports & analytics                                     │
│  ✅ Risk management tools                                       │
│  ✅ API & webhook access                                        │
│  ✅ In-app messaging & notifications                            │
│  ✅ Payment gateway integration                                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.7 Admin Feature List

Admins are the backbone of SHOJOGI platform management. They oversee all operations, verify registrations, resolve disputes, manage users/shops/banks, and ensure platform integrity.

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   👑👑👑   ADMIN FEATURE LIST   👑👑👑                          │
│                                                                 │
│   SHOJOGI Platform Administration                               │
│   Total Features: 115 across 12 Modules                         │
│                                                                 │
│   Feature ID Format: A-XXX-###                                  │
│   A = Admin | XXX = Module Code | ### = Feature Number          │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │            👑 ADMIN ROLE HIERARCHY                       │   │
│   ├─────────────────────────────────────────────────────────┤   │
│   │                                                         │   │
│   │  👑 SUPER ADMIN    │ Full system access, all features   │   │
│   │  👔 ADMIN          │ User/Shop/Bank mgmt, disputes      │   │
│   │  👁️ MODERATOR      │ View-only, basic approvals          │   │
│   │                                                         │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.7.1 Admin Account Management (A-ACC)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-ACC-001** | Admin Login | Secure login with 2FA | 🔴 High | ✅ | ✅ | ✅ |
| **A-ACC-002** | View Dashboard | Access main admin dashboard | 🔴 High | ✅ | ✅ | ✅ |
| **A-ACC-003** | Create New Admin | Add new admin accounts | 🔴 High | ✅ | ❌ | ❌ |
| **A-ACC-004** | Edit Admin Roles | Change admin role/permissions | 🔴 High | ✅ | ❌ | ❌ |
| **A-ACC-005** | Suspend Admin | Temporarily disable admin access | 🔴 High | ✅ | ❌ | ❌ |
| **A-ACC-006** | Delete Admin | Permanently remove admin account | 🔴 High | ✅ | ❌ | ❌ |
| **A-ACC-007** | Reset Admin Password | Force password reset for admin | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-ACC-008** | View Admin List | See all admin accounts | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-ACC-009** | Admin Activity Log | View login history per admin | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-ACC-010** | My Profile Settings | Update own profile/password | 🟡 Medium | ✅ | ✅ | ✅ |

---

#### 4.7.2 User Management (A-USR)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-USR-001** | View All Users | See complete user list with filters | 🔴 High | ✅ | ✅ | ✅ |
| **A-USR-002** | Search Users | Search by name, NID, phone, email | 🔴 High | ✅ | ✅ | ✅ |
| **A-USR-003** | Create New User | Manually create user account | 🔴 High | ✅ | ✅ | ❌ |
| **A-USR-004** | View User Profile | See detailed user information | 🔴 High | ✅ | ✅ | ✅ |
| **A-USR-005** | View User Credit Score | See user's score and breakdown | 🔴 High | ✅ | ✅ | ✅ |
| **A-USR-006** | View User Transactions | See all user transactions | 🔴 High | ✅ | ✅ | ✅ |
| **A-USR-007** | Edit User Details | Modify user profile information | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-USR-008** | Verify User NID | Manually verify NID documents | 🔴 High | ✅ | ✅ | ✅ |
| **A-USR-009** | Suspend User | Temporarily disable user account | 🔴 High | ✅ | ✅ | ❌ |
| **A-USR-010** | Ban User | Permanently ban user from platform | 🔴 High | ✅ | ✅ | ❌ |
| **A-USR-011** | Delete User | Remove user account permanently | 🔴 High | ✅ | ❌ | ❌ |
| **A-USR-012** | Reset User Password | Send password reset link to user | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-USR-013** | Unblock User | Remove user from blacklist | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-USR-014** | Adjust Credit Score | Manual score adjustment (with reason) | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-USR-015** | View User Activity Log | See all user actions & logins | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-USR-016** | Export User Data | Export user data (GDPR compliance) | 🟢 Low | ✅ | ✅ | ❌ |

**User Management Interface:**

```
┌─────────────────────────────────────────────────────────────────┐
│  A-USR: USER MANAGEMENT                                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         👤 USER MANAGEMENT                    [5,247 Users]│   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  🔍 Search: [________________________] [🔎]              │   │
│  │                                                         │   │
│  │  Filter: [Status ▼] [Score Range ▼] [Joined ▼] [Area ▼]│   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ # │ Name        │ Phone      │ Score │ Status  │   │   │
│  │  │───│─────────────│────────────│───────│─────────│   │   │
│  │  │ 1 │ Karim Ahmed │ 01712XXXXX │ 745🟢 │ ✅ Active│   │   │
│  │  │ 2 │ Fatima Begum│ 01819XXXXX │ 680🟡 │ ✅ Active│   │   │
│  │  │ 3 │ Rafiq Islam │ 01612XXXXX │ 520🔴 │ ⚠️ Warned│   │   │
│  │  │ 4 │ Nasima Akter│ 01912XXXXX │ 790🟢 │ ✅ Active│   │   │
│  │  │ 5 │ Abdul Karim │ 01512XXXXX │ 450🔴 │ 🚫 Banned│   │   │
│  │                                                         │   │
│  │  ──── USER DETAILS ────────────────────────────────     │   │
│  │                                                         │   │
│  │  👤 KARIM AHMED                        ID: USR-00001    │   │
│  │  ────────────────────────────────────────────────────   │   │
│  │  📱 Phone:     01712345678 (✅ Verified)               │   │
│  │  📧 Email:     karim@email.com (✅ Verified)           │   │
│  │  🆔 NID:       199X-XXXX-XXXX (✅ Verified)            │   │
│  │  📍 Address:   Mirpur-10, Dhaka                        │   │
│  │  📅 Joined:    15 March 2023                           │   │
│  │  🏪 Connected: 5 shops                                 │   │
│  │                                                         │   │
│  │  ┌────────────────────────────────────────────────┐    │   │
│  │  │ CREDIT SCORE: 745  🟢 GOOD                     │    │   │
│  │  │ Active Dues: ৳2,500  │  Total Repaid: ৳45,000  │    │   │
│  │  │ On-Time Rate: 98%    │  Account Age: 22 months │    │   │
│  │  └────────────────────────────────────────────────┘    │   │
│  │                                                         │   │
│  │  [✏️ Edit] [⏸️ Suspend] [🚫 Ban] [🔄 Reset PWD] [🗑️ Del]│   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.7.3 Shop Management (A-SHP)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-SHP-001** | View All Shops | See complete shop list | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-002** | Search Shops | Search by name, owner, location | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-003** | Create New Shop | Manually create shop account | 🔴 High | ✅ | ✅ | ❌ |
| **A-SHP-004** | View Pending Approvals | See shops awaiting verification | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-005** | Approve Shop | Verify and activate new shop | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-006** | Reject Shop | Reject shop with reason | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-007** | Request More Info | Ask shop for additional documents | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-SHP-008** | View Shop Profile | See detailed shop information | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-009** | View Shop Transactions | See all shop transactions | 🔴 High | ✅ | ✅ | ✅ |
| **A-SHP-010** | View Shop Customers | See shop's customer list | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-SHP-011** | Edit Shop Details | Modify shop profile | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-SHP-012** | Change Shop Plan | Upgrade/downgrade subscription | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-SHP-013** | Suspend Shop | Temporarily disable shop | 🔴 High | ✅ | ✅ | ❌ |
| **A-SHP-014** | Delete Shop | Remove shop permanently | 🔴 High | ✅ | ❌ | ❌ |
| **A-SHP-015** | View Shop Reviews | See customer reviews | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-SHP-016** | Remove Review | Delete inappropriate review | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-SHP-017** | View Shop Revenue | See shop's subscription payments | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-SHP-018** | Issue Shop Warning | Send warning notice to shop | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-SHP-019** | Verify Documents | Review trade license, NID | 🔴 High | ✅ | ✅ | ✅ |

**Shop Approval Workflow:**

```
┌─────────────────────────────────────────────────────────────────┐
│  A-SHP: SHOP APPROVAL QUEUE                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ⏳ PENDING APPROVALS                         [45 New]   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Sort: [Newest ▼]  Filter: [All Types ▼] [All Areas ▼] │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 🏪 RAHMAN GENERAL STORE         ⏰ 2 hours ago  │   │   │
│  │  ├─────────────────────────────────────────────────┤   │   │
│  │  │                                                 │   │   │
│  │  │  👤 Owner: Abdur Rahman                         │   │   │
│  │  │  📱 Phone: 01712345678                          │   │   │
│  │  │  📍 Location: Mirpur-10, Dhaka                  │   │   │
│  │  │  🏷️ Category: Grocery Store                     │   │   │
│  │  │  📅 Applied: 31 Dec 2025                        │   │   │
│  │  │                                                 │   │   │
│  │  │  📎 DOCUMENTS:                                  │   │   │
│  │  │  [📄 Trade License ✅] [🆔 NID ✅] [📷 Shop ✅] │   │   │
│  │  │                                                 │   │   │
│  │  │  ──── VERIFICATION CHECKLIST ────────────────   │   │   │
│  │  │  ☑️ Trade License valid & matches                │   │   │
│  │  │  ☑️ NID verified with owner name                 │   │   │
│  │  │  ☑️ Shop photo shows actual business             │   │   │
│  │  │  ☑️ Phone number verified via OTP                │   │   │
│  │  │  ☐ No duplicate registration found              │   │   │
│  │  │                                                 │   │   │
│  │  │  [✅ APPROVE]  [❌ REJECT]  [📝 MORE INFO]       │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  REJECTION REASONS (Predefined):                                │
│  • Invalid or expired Trade License                             │
│  • NID does not match owner name                                │
│  • Incomplete or unclear documents                              │
│  • Suspected fraudulent registration                            │
│  • Duplicate shop already registered                            │
│  • Business category not supported                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.7.4 Bank Management (A-BNK)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-BNK-001** | View All Banks | See all partner banks | 🔴 High | ✅ | ✅ | ✅ |
| **A-BNK-002** | Create Bank Account | Onboard new partner bank | 🔴 High | ✅ | ❌ | ❌ |
| **A-BNK-003** | View Bank Profile | See detailed bank information | 🔴 High | ✅ | ✅ | ✅ |
| **A-BNK-004** | Edit Bank Details | Modify bank profile | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-BNK-005** | View Bank Loan Portfolio | See bank's loans on SHOJOGI | 🔴 High | ✅ | ✅ | ✅ |
| **A-BNK-006** | View Bank Commission | See commission earned from bank | 🔴 High | ✅ | ✅ | ❌ |
| **A-BNK-007** | Generate API Keys | Create API credentials for bank | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-BNK-008** | Revoke API Keys | Disable bank's API access | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-BNK-009** | Suspend Bank | Temporarily disable bank access | 🔴 High | ✅ | ❌ | ❌ |
| **A-BNK-010** | Activate Bank | Re-enable suspended bank | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-BNK-011** | Delete Bank | Remove bank partnership | 🔴 High | ✅ | ❌ | ❌ |
| **A-BNK-012** | View Bank Activity | See bank's platform activities | 🟡 Medium | ✅ | ✅ | ✅ |

---

#### 4.7.5 Dispute Resolution (A-DSP)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-DSP-001** | View All Disputes | See all disputes with filters | 🔴 High | ✅ | ✅ | ✅ |
| **A-DSP-002** | View Dispute Details | See full dispute information | 🔴 High | ✅ | ✅ | ✅ |
| **A-DSP-003** | View Dispute Evidence | See uploaded proofs/receipts | 🔴 High | ✅ | ✅ | ✅ |
| **A-DSP-004** | View Related Transactions | See transaction history | 🔴 High | ✅ | ✅ | ✅ |
| **A-DSP-005** | Contact Disputing Parties | Message user/shop involved | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-DSP-006** | Request More Evidence | Ask for additional proof | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-DSP-007** | Resolve in User's Favor | Rule for user | 🔴 High | ✅ | ✅ | ❌ |
| **A-DSP-008** | Resolve in Shop's Favor | Rule for shop | 🔴 High | ✅ | ✅ | ❌ |
| **A-DSP-009** | Partial Resolution | Split decision | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-DSP-010** | Issue Refund | Process refund to user | 🔴 High | ✅ | ✅ | ❌ |
| **A-DSP-011** | Adjust Transaction | Modify disputed transaction | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-DSP-012** | Issue Warning | Warn user or shop | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-DSP-013** | Escalate Dispute | Escalate to Super Admin | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-DSP-014** | Close Dispute | Mark dispute as resolved | 🔴 High | ✅ | ✅ | ❌ |
| **A-DSP-015** | Dispute Analytics | View dispute statistics | 🟢 Low | ✅ | ✅ | ❌ |

**Dispute Resolution Interface:**

```
┌─────────────────────────────────────────────────────────────────┐
│  A-DSP: DISPUTE RESOLUTION CENTER                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  🚨 OPEN DISPUTES                              [18 Open] │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Filter: [All Types ▼] [Priority ▼] [Status ▼] [Age ▼] │   │
│  │                                                         │   │
│  │  │ ID     │ Type           │ Filed By │ Age   │ Priority│ │   │
│  │  │────────│────────────────│──────────│───────│─────────│ │   │
│  │  │ #1234  │ Payment Issue  │ 👤 User  │ 2 days│ 🔴 High │ │   │
│  │  │ #1235  │ Wrong Amount   │ 🏪 Shop  │ 1 day │ 🟡 Med  │ │   │
│  │  │ #1236  │ Fake Txn       │ 👤 User  │ 5 hrs │ 🔴 High │ │   │
│  │  │ #1237  │ Non-Payment    │ 🏪 Shop  │ 3 days│ 🟡 Med  │ │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  📋 DISPUTE #1234                      Status: 🟡 OPEN   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  TYPE: Payment Not Recorded                             │   │
│  │  AMOUNT: ৳1,500                                         │   │
│  │  DATE: 28 Dec 2025                                      │   │
│  │  FILED: 29 Dec 2025 (2 days ago)                        │   │
│  │                                                         │   │
│  │  ──── PARTIES INVOLVED ─────────────────────────────    │   │
│  │                                                         │   │
│  │  👤 COMPLAINANT: Karim Ahmed (User)                     │   │
│  │     Phone: 01712XXXXX │ Score: 745 │ History: Good      │   │
│  │                                                         │   │
│  │  🏪 RESPONDENT: Rahman Grocery (Shop)                   │   │
│  │     Owner: Abdur Rahman │ Rating: 4.5⭐ │ Disputes: 2   │   │
│  │                                                         │   │
│  │  ──── USER'S CLAIM ─────────────────────────────────    │   │
│  │  "I paid ৳1,500 via bKash on 28 Dec but shop did not    │   │
│  │   mark it as paid. I have the bKash transaction ID."    │   │
│  │                                                         │   │
│  │  📎 Evidence: [📄 bKash Receipt.jpg]                    │   │
│  │                                                         │   │
│  │  ──── SHOP'S RESPONSE ──────────────────────────────    │   │
│  │  "We did not receive any payment. The customer might    │   │
│  │   have sent to wrong number."                           │   │
│  │                                                         │   │
│  │  📎 Evidence: [None submitted]                          │   │
│  │                                                         │   │
│  │  ──── ADMIN INVESTIGATION ──────────────────────────    │   │
│  │                                                         │   │
│  │  ☑️ Verified bKash receipt - Transaction ID matches     │   │
│  │  ☑️ Recipient number matches shop's registered bKash    │   │
│  │  ☑️ User has clean dispute history                      │   │
│  │  ☑️ Shop has 2 previous similar disputes                │   │
│  │                                                         │   │
│  │  ──── RESOLUTION ───────────────────────────────────    │   │
│  │                                                         │   │
│  │  Decision: [Select ▼]                                   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ ○ Favor User - Mark payment as paid              │   │   │
│  │  │ ○ Favor Shop - Reject user's claim               │   │   │
│  │  │ ○ Partial - Split resolution                     │   │   │
│  │  │ ○ Escalate to Super Admin                        │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  Additional Actions:                                    │   │
│  │  ☐ Issue warning to shop                               │   │
│  │  ☐ Impact shop's trust rating                          │   │
│  │  ☐ Notify both parties via SMS                         │   │
│  │                                                         │   │
│  │  Resolution Notes:                                      │   │
│  │  [____________________________________________]          │   │
│  │                                                         │   │
│  │  [✅ RESOLVE DISPUTE]  [📝 REQUEST MORE INFO]           │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.7.6 Transaction Monitoring (A-TXN)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-TXN-001** | View All Transactions | See platform-wide transactions | 🔴 High | ✅ | ✅ | ✅ |
| **A-TXN-002** | Search Transactions | Search by ID, user, shop, amount | 🔴 High | ✅ | ✅ | ✅ |
| **A-TXN-003** | Filter Transactions | Filter by date, status, type | 🔴 High | ✅ | ✅ | ✅ |
| **A-TXN-004** | View Transaction Details | See full transaction info | 🔴 High | ✅ | ✅ | ✅ |
| **A-TXN-005** | View Suspicious Transactions | See flagged transactions | 🔴 High | ✅ | ✅ | ✅ |
| **A-TXN-006** | Manual Transaction Review | Review flagged transactions | 🔴 High | ✅ | ✅ | ❌ |
| **A-TXN-007** | Approve Pending Transaction | Approve held transactions | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-TXN-008** | Void Transaction | Cancel/reverse transaction | 🔴 High | ✅ | ✅ | ❌ |
| **A-TXN-009** | Export Transactions | Export to CSV/Excel | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-TXN-010** | Real-time Transaction Feed | Live transaction stream | 🟢 Low | ✅ | ✅ | ✅ |

---

#### 4.7.7 Reports & Analytics (A-RPT)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-RPT-001** | Platform Dashboard | Overview of all metrics | 🔴 High | ✅ | ✅ | ✅ |
| **A-RPT-002** | User Growth Report | New users over time | 🔴 High | ✅ | ✅ | ✅ |
| **A-RPT-003** | Shop Growth Report | New shops over time | 🔴 High | ✅ | ✅ | ✅ |
| **A-RPT-004** | Transaction Volume Report | Daily/weekly/monthly transactions | 🔴 High | ✅ | ✅ | ✅ |
| **A-RPT-005** | Credit Disbursement Report | Total credit given | 🔴 High | ✅ | ✅ | ❌ |
| **A-RPT-006** | Repayment Rate Report | On-time vs late payments | 🔴 High | ✅ | ✅ | ❌ |
| **A-RPT-007** | Default Rate Report | Non-paying users/amounts | 🔴 High | ✅ | ✅ | ❌ |
| **A-RPT-008** | Revenue Report | Shop subscriptions + Bank commissions | 🔴 High | ✅ | ✅ | ❌ |
| **A-RPT-009** | Geographic Report | Activity by region/city | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-RPT-010** | Shop Category Report | Performance by shop type | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-RPT-011** | Dispute Analytics | Dispute trends and resolution | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-RPT-012** | Custom Report Builder | Create custom reports | 🟢 Low | ✅ | ❌ | ❌ |
| **A-RPT-013** | Scheduled Reports | Auto-generate daily/weekly | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-RPT-014** | Export Reports | PDF/Excel/CSV export | 🔴 High | ✅ | ✅ | ❌ |

**Admin Analytics Dashboard:**

```
┌─────────────────────────────────────────────────────────────────┐
│  A-RPT: ADMIN ANALYTICS DASHBOARD                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📅 Period: [Last 30 Days ▼]  [🔄 Refresh]  [📊 Export]        │
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ 👤 5,247 │ │ 🏪 320   │ │ 🏦 12    │ │ 💰৳2.3M  │          │
│  │ Users    │ │ Shops    │ │ Banks    │ │ Credit   │          │
│  │ +12% ↑   │ │ +8% ↑    │ │ +2 ↑     │ │ +25% ↑   │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ 📊 92%   │ │ 🚨 18    │ │ ⚠️ 45    │ │ 💵৳85K   │          │
│  │ Repay    │ │ Disputes │ │ Pending  │ │ Revenue  │          │
│  │ Rate     │ │ Open     │ │ Approvals│ │ /month   │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│                                                                 │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  📈 GROWTH TRENDS                                               │
│  ────────────────────────────────────────────────────────────   │
│  │                                                          │   │
│  │  Users ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 5,247   │   │
│  │  Shops ═══════════════════════════════ 320               │   │
│  │  Daily Txn ────────────────────────── 450/day            │   │
│  │                                                          │   │
│  │        Jan    Feb    Mar    Apr    May    Jun            │   │
│  │                                                          │   │
│  │                                                          │   │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  💰 REVENUE BREAKDOWN (This Month)                              │
│  ────────────────────────────────────────────────────────────   │
│  │                                                          │   │
│  │  Shop Subscriptions:    ৳52,000 (61%)                    │   │
│  │  ████████████████████████████░░░░░░░░░░░░░░░░░░░         │   │
│  │                                                          │   │
│  │  Bank Commissions:      ৳28,000 (33%)                    │   │
│  │  █████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░          │   │
│  │                                                          │   │
│  │  Credit Reports:        ৳5,000 (6%)                      │   │
│  │  ███░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░          │   │
│  │                                                          │   │
│  │  TOTAL: ৳85,000                                          │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.7.8 Revenue & Billing Management (A-REV)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-REV-001** | View Total Revenue | See overall platform revenue | 🔴 High | ✅ | ✅ | ❌ |
| **A-REV-002** | Shop Subscription Revenue | Revenue from shop plans | 🔴 High | ✅ | ✅ | ❌ |
| **A-REV-003** | Bank Commission Revenue | Revenue from bank loans | 🔴 High | ✅ | ✅ | ❌ |
| **A-REV-004** | View Pending Payments | Shops with overdue subscriptions | 🔴 High | ✅ | ✅ | ❌ |
| **A-REV-005** | Issue Invoice | Generate invoice for shop | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-REV-006** | Record Manual Payment | Record offline payments | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-REV-007** | Issue Refund | Process subscription refund | 🔴 High | ✅ | ✅ | ❌ |
| **A-REV-008** | Revenue by Period | Daily/weekly/monthly breakdown | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-REV-009** | Revenue Forecast | Projected future revenue | 🟢 Low | ✅ | ❌ | ❌ |
| **A-REV-010** | Export Financial Reports | Export for accounting | 🔴 High | ✅ | ✅ | ❌ |

---

#### 4.7.9 System Configuration (A-SYS)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-SYS-001** | View System Settings | See all platform settings | 🔴 High | ✅ | ✅ | ❌ |
| **A-SYS-002** | Credit Score Parameters | Adjust score calculation weights | 🔴 High | ✅ | ❌ | ❌ |
| **A-SYS-003** | Transaction Limits | Set min/max transaction amounts | 🔴 High | ✅ | ❌ | ❌ |
| **A-SYS-004** | Fraud Detection Rules | Configure fraud thresholds | 🔴 High | ✅ | ❌ | ❌ |
| **A-SYS-005** | Subscription Pricing | Update shop plan prices | 🔴 High | ✅ | ❌ | ❌ |
| **A-SYS-006** | Commission Rates | Update bank commission % | 🔴 High | ✅ | ❌ | ❌ |
| **A-SYS-007** | Notification Templates | Edit SMS/email templates | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-SYS-008** | SMS Gateway Settings | Configure SMS provider | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-SYS-009** | Payment Gateway Settings | Configure SSLCommerz/bKash | 🔴 High | ✅ | ❌ | ❌ |
| **A-SYS-010** | Email Configuration | SMTP settings | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-SYS-011** | App Version Control | Manage app versions | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-SYS-012** | Maintenance Mode | Enable/disable maintenance | 🔴 High | ✅ | ❌ | ❌ |

---

#### 4.7.10 Audit & Security (A-AUD)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-AUD-001** | View Audit Logs | See all admin actions | 🔴 High | ✅ | ✅ | ❌ |
| **A-AUD-002** | Filter Audit Logs | Filter by admin, action, date | 🔴 High | ✅ | ✅ | ❌ |
| **A-AUD-003** | Export Audit Logs | Export logs for compliance | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-AUD-004** | Login Attempt Logs | View failed login attempts | 🔴 High | ✅ | ✅ | ❌ |
| **A-AUD-005** | Security Alerts | View security warnings | 🔴 High | ✅ | ✅ | ❌ |
| **A-AUD-006** | IP Whitelist/Blacklist | Manage allowed/blocked IPs | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-AUD-007** | Session Management | View/kill active sessions | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-AUD-008** | Data Backup Status | View backup logs | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-AUD-009** | Database Health | View DB performance metrics | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-AUD-010** | API Access Logs | View API usage by banks | 🟡 Medium | ✅ | ✅ | ❌ |

**Audit Log Interface:**

```
┌─────────────────────────────────────────────────────────────────┐
│  A-AUD: AUDIT LOGS                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Filter: [All Actions ▼] [All Admins ▼] [Date Range 📅]        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Timestamp         │ Admin     │ Action   │ Target  │Details│   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ 31 Dec 14:32:15  │ admin01   │ APPROVE  │ Shop    │ #456 │   │
│  │ 31 Dec 14:28:03  │ admin02   │ SUSPEND  │ User    │ #789 │   │
│  │ 31 Dec 14:15:22  │ superadm  │ CREATE   │ Bank    │ #13  │   │
│  │ 31 Dec 13:50:11  │ admin01   │ RESOLVE  │ Dispute │ #234 │   │
│  │ 31 Dec 13:30:45  │ admin02   │ REJECT   │ Shop    │ #457 │   │
│  │ 31 Dec 12:00:00  │ superadm  │ LOGIN    │ System  │ IP:xx│   │
│  │ 31 Dec 11:45:33  │ admin01   │ EDIT     │ User    │ #123 │   │
│  │ 31 Dec 11:20:18  │ superadm  │ CONFIG   │ Setting │ Score│   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [📊 Export CSV]  [📄 Export PDF]  [🔄 Refresh]                │
│                                                                 │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  LOGGED ACTIONS:                                                │
│  • LOGIN/LOGOUT - All admin sessions                            │
│  • CREATE/EDIT/DELETE - User, Shop, Bank, Admin changes         │
│  • APPROVE/REJECT - Shop and verification decisions             │
│  • SUSPEND/BAN - Account status changes                         │
│  • RESOLVE - Dispute resolutions                                │
│  • CONFIG - System setting modifications                        │
│  • EXPORT - Report and data exports                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

#### 4.7.11 Communication & Support (A-COM)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-COM-001** | Support Ticket Queue | View all support tickets | 🔴 High | ✅ | ✅ | ✅ |
| **A-COM-002** | Respond to Tickets | Reply to user/shop queries | 🔴 High | ✅ | ✅ | ✅ |
| **A-COM-003** | Close Tickets | Mark tickets as resolved | 🔴 High | ✅ | ✅ | ❌ |
| **A-COM-004** | Escalate Tickets | Escalate to higher admin | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-COM-005** | Broadcast Notification | Send notification to all users | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-COM-006** | Targeted Notification | Send to specific user segment | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-COM-007** | Email All Users | Send mass email | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-COM-008** | SMS Blast | Send SMS to all/segment | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-COM-009** | Chat with User | Direct message to user | 🔴 High | ✅ | ✅ | ✅ |
| **A-COM-010** | Chat with Shop | Direct message to shop | 🔴 High | ✅ | ✅ | ✅ |
| **A-COM-011** | View Message History | See all communications | 🟡 Medium | ✅ | ✅ | ✅ |
| **A-COM-012** | Create Announcement | Post platform announcement | 🟡 Medium | ✅ | ✅ | ❌ |

---

#### 4.7.12 Content & App Management (A-APP)

| Feature ID | Feature Name | Description | Priority | 👑 Super | 👔 Admin | 👁️ Mod |
|------------|--------------|-------------|----------|----------|----------|--------|
| **A-APP-001** | Manage FAQ | Add/edit FAQ entries | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-APP-002** | Manage Help Articles | Create help documentation | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-APP-003** | Terms & Conditions | Update legal documents | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-APP-004** | Privacy Policy | Update privacy policy | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-APP-005** | App Banner Management | Update promotional banners | 🟢 Low | ✅ | ✅ | ❌ |
| **A-APP-006** | Shop Categories | Manage shop categories | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-APP-007** | Area/Location Data | Manage location database | 🟡 Medium | ✅ | ✅ | ❌ |
| **A-APP-008** | Push Notification Config | Configure push settings | 🟡 Medium | ✅ | ❌ | ❌ |
| **A-APP-009** | Feature Flags | Enable/disable features | 🟡 Medium | ✅ | ❌ | ❌ |

---

### 4.8 Admin Feature Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                  👑 ADMIN FEATURE SUMMARY                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  MODULE                    │ FEATURES │ HIGH │ MED │ LOW│   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  Admin Account Management  │    10    │  6   │  4  │  0 │   │
│  │  User Management           │    16    │  10  │  5  │  1 │   │
│  │  Shop Management           │    19    │  11  │  7  │  1 │   │
│  │  Bank Management           │    12    │  6   │  5  │  1 │   │
│  │  Dispute Resolution        │    15    │  8   │  6  │  1 │   │
│  │  Transaction Monitoring    │    10    │  6   │  3  │  1 │   │
│  │  Reports & Analytics       │    14    │  8   │  5  │  1 │   │
│  │  Revenue & Billing         │    10    │  5   │  4  │  1 │   │
│  │  System Configuration      │    12    │  7   │  5  │  0 │   │
│  │  Audit & Security          │    10    │  5   │  5  │  0 │   │
│  │  Communication & Support   │    12    │  5   │  6  │  1 │   │
│  │  Content & App Management  │     9    │  0   │  8  │  1 │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  TOTAL                     │   149    │  77  │  63 │  9 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  PRIORITY DISTRIBUTION:                                         │
│  🔴 High Priority:   77 features (52%) - Must have for launch   │
│  🟡 Medium Priority: 63 features (42%) - Phase 2 release        │
│  🟢 Low Priority:     9 features (6%)  - Future enhancements    │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  👑 ROLE-BASED ACCESS DISTRIBUTION:                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ROLE             │ FEATURES │ PERCENTAGE              │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  👑 Super Admin   │   149    │ 100% (Full Access)      │   │
│  │  👔 Admin         │   114    │ 77%  (Most Features)    │   │
│  │  👁️ Moderator     │    52    │ 35%  (View + Approve)   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ══════════════════════════════════════════════════════════    │
│                                                                 │
│  👑 SUPER ADMIN EXCLUSIVE FEATURES (35):                        │
│  • Create/Delete/Edit Admin accounts                            │
│  • Delete Users, Shops, Banks                                   │
│  • Modify system settings & parameters                          │
│  • Adjust credit score weights                                  │
│  • Configure fraud detection rules                              │
│  • Update pricing & commission rates                            │
│  • Send mass notifications/emails/SMS                           │
│  • Access custom report builder                                 │
│  • Manage maintenance mode                                      │
│  • IP whitelist/blacklist management                            │
│                                                                 │
│  👔 ADMIN FEATURES (112):                                       │
│  ✅ All view and search functions                               │
│  ✅ User management (suspend, ban, edit)                        │
│  ✅ Shop management (approve, reject, suspend)                  │
│  ✅ Bank profile editing                                        │
│  ✅ Dispute resolution                                          │
│  ✅ Transaction monitoring & approval                           │
│  ✅ All standard reports                                        │
│  ✅ Revenue monitoring                                          │
│  ✅ Support ticket management                                   │
│  ✅ Communication with users/shops                              │
│  ✅ Content management (FAQ, Help)                              │
│                                                                 │
│  👁️ MODERATOR FEATURES (52):                                    │
│  ✅ View all users, shops, banks                                │
│  ✅ Shop approval/rejection                                     │
│  ✅ Document verification                                       │
│  ✅ View disputes (no resolution)                               │
│  ✅ View transactions (no actions)                              │
│  ✅ View dashboard & basic reports                              │
│  ✅ Respond to support tickets                                  │
│  ✅ Chat with users/shops                                       │
│  ❌ Cannot edit/delete accounts                                 │
│  ❌ Cannot access system settings                               │
│  ❌ Cannot export data                                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4.9 System Features & Automated Processes

This section details all automated system functionalities that operate without manual intervention. As a DBMS-focused project, all automation is achieved through **database triggers, stored procedures, scheduled jobs, constraints, and event-driven SQL operations**.

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   ⚙️⚙️⚙️   SYSTEM FEATURE LIST   ⚙️⚙️⚙️                          │
│                                                                 │
│   SHOJOGI Automated System Processes                            │
│   Total System Features: 188 across 12 Modules                  │
│                                                                 │
│   Feature ID Format: SYS-XXX-###                                │
│   SYS = System | XXX = Module Code | ### = Feature Number       │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │              AUTOMATION METHODOLOGY                      │   │
│   ├─────────────────────────────────────────────────────────┤   │
│   │                                                         │   │
│   │  🗄️ Database Triggers      - Real-time event responses  │   │
│   │  📋 Stored Procedures      - Complex business logic     │   │
│   │  ⏰ Scheduled Jobs (Cron)  - Time-based automation      │   │
│   │  🔒 Constraints & Rules    - Data integrity enforcement │   │
│   │  📡 Webhooks               - External system sync       │   │
│   │  🔔 Event Listeners        - Action-based triggers      │   │
│   │                                                         │   │
│   │  ⚠️ NO AI/ML - Pure DBMS Implementation                 │   │
│   │                                                         │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.1 Credit Score Automation (SYS-CRS)

The credit score system automatically calculates, updates, and manages user creditworthiness without any manual intervention.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-CRS-001** | Auto Calculate Initial Score | Calculate score when user completes profile | DB Trigger | On Event |
| **SYS-CRS-002** | Auto Update on Payment | Recalculate score when payment is made | DB Trigger | On Event |
| **SYS-CRS-003** | Auto Update on Late Payment | Decrease score when payment is late | DB Trigger | On Event |
| **SYS-CRS-004** | Auto Update on Default | Major score decrease on payment default | DB Trigger | On Event |
| **SYS-CRS-005** | Daily Score Refresh | Recalculate all active user scores daily | Cron Job | Daily 2 AM |
| **SYS-CRS-006** | Score History Logging | Log every score change with reason | DB Trigger | On Event |
| **SYS-CRS-007** | Score Tier Assignment | Auto-assign tier (Poor/Fair/Good/Excellent) | Stored Proc | On Event |
| **SYS-CRS-008** | Credit Limit Calculation | Calculate max credit based on score | Stored Proc | On Event |
| **SYS-CRS-009** | Score Decay for Inactivity | Gradually decrease score if no activity | Cron Job | Monthly |
| **SYS-CRS-010** | Score Recovery Calculation | Calculate score recovery after repayment | Stored Proc | On Event |
| **SYS-CRS-011** | Anti-Gaming Detection | Detect artificial score manipulation | Stored Proc | On Event |
| **SYS-CRS-012** | Score Factor Weighting | Apply 7-factor weighted calculation | Stored Proc | On Event |
| **SYS-CRS-013** | New User Base Score | Assign 500 base score to new users | DB Trigger | On Event |
| **SYS-CRS-014** | Score Freeze on Dispute | Temporarily freeze score during dispute | DB Trigger | On Event |
| **SYS-CRS-015** | Score Report Generation | Auto-generate monthly score reports | Cron Job | Monthly 1st |

**Credit Score Automation Flow:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-CRS: AUTOMATIC CREDIT SCORE CALCULATION                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 TRIGGER EVENTS                           │   │
│  └───────────────────────┬─────────────────────────────────┘   │
│                          │                                      │
│    ┌─────────────────────┼─────────────────────────┐           │
│    │           │         │         │               │           │
│    ▼           ▼         ▼         ▼               ▼           │
│ ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐       ┌──────┐         │
│ │ NEW  │  │PAYMENT│  │ LATE │  │ NEW  │       │DAILY │         │
│ │ USER │  │ MADE  │  │PAYMENT│  │ DUE  │       │ CRON │         │
│ └──┬───┘  └──┬───┘  └──┬───┘  └──┬───┘       └──┬───┘         │
│    │         │         │         │              │               │
│    └─────────┴─────────┴─────────┴──────────────┘               │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           STORED PROCEDURE: sp_calculate_credit_score    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  INPUT: user_id                                         │   │
│  │                                                         │   │
│  │  STEP 1: Fetch user transaction history                 │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ SELECT * FROM transactions                      │   │   │
│  │  │ WHERE user_id = ? AND created_at > DATE_SUB(    │   │   │
│  │  │   NOW(), INTERVAL 24 MONTH)                     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  STEP 2: Calculate 7 factors                            │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Factor 1: Payment History        (35% weight)   │   │   │
│  │  │ Factor 2: Credit Utilization     (20% weight)   │   │   │
│  │  │ Factor 3: Account Age            (15% weight)   │   │   │
│  │  │ Factor 4: Total Transactions     (10% weight)   │   │   │
│  │  │ Factor 5: Credit Mix             (10% weight)   │   │   │
│  │  │ Factor 6: Recent Activity        (5% weight)    │   │   │
│  │  │ Factor 7: Shop Diversity         (5% weight)    │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  STEP 3: Apply weighted formula                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ score = (F1×0.35) + (F2×0.20) + (F3×0.15) +     │   │   │
│  │  │         (F4×0.10) + (F5×0.10) + (F6×0.05) +     │   │   │
│  │  │         (F7×0.05)                               │   │   │
│  │  │                                                 │   │   │
│  │  │ final_score = ROUND(300 + (score × 5.5))        │   │   │
│  │  │ -- Range: 300 to 850                            │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  STEP 4: Assign tier                                    │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ 300-499: POOR      (Red)    - High Risk         │   │   │
│  │  │ 500-649: FAIR      (Orange) - Medium Risk       │   │   │
│  │  │ 650-749: GOOD      (Yellow) - Low Risk          │   │   │
│  │  │ 750-850: EXCELLENT (Green)  - Very Low Risk     │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  STEP 5: Calculate credit limit                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ POOR:      ৳0 - ৳1,000                          │   │   │
│  │  │ FAIR:      ৳1,000 - ৳3,000                      │   │   │
│  │  │ GOOD:      ৳3,000 - ৳10,000                     │   │   │
│  │  │ EXCELLENT: ৳10,000 - ৳50,000                    │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   AUTO ACTIONS                           │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ✅ UPDATE users SET credit_score = ?, tier = ?         │   │
│  │  ✅ UPDATE users SET credit_limit = ?                   │   │
│  │  ✅ INSERT INTO credit_score_history (...)              │   │
│  │  ✅ IF score_changed > 50 THEN notify_user()            │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**SQL Implementation:**

```sql
-- Trigger: Auto-update score on payment
DELIMITER //
CREATE TRIGGER trg_update_score_on_payment
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
    IF NEW.status = 'PAID' AND OLD.status != 'PAID' THEN
        CALL sp_calculate_credit_score(NEW.user_id);
        
        -- Log the score change
        INSERT INTO credit_score_history (
            user_id, 
            old_score, 
            new_score, 
            change_reason,
            transaction_id,
            created_at
        )
        SELECT 
            NEW.user_id,
            (SELECT credit_score FROM users WHERE id = NEW.user_id),
            @new_calculated_score,
            CASE 
                WHEN NEW.paid_date <= NEW.due_date THEN 'ON_TIME_PAYMENT'
                ELSE 'LATE_PAYMENT'
            END,
            NEW.id,
            NOW();
    END IF;
END//
DELIMITER ;

-- Trigger: Auto-decrease score on overdue
DELIMITER //
CREATE TRIGGER trg_score_decrease_overdue
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
    IF NEW.status = 'OVERDUE' AND OLD.status = 'PENDING' THEN
        -- Decrease score based on days overdue
        UPDATE users 
        SET credit_score = GREATEST(300, credit_score - 25)
        WHERE id = NEW.user_id;
        
        -- Log the change
        INSERT INTO credit_score_history (
            user_id, old_score, new_score, change_reason, created_at
        ) VALUES (
            NEW.user_id,
            (SELECT credit_score + 25 FROM users WHERE id = NEW.user_id),
            (SELECT credit_score FROM users WHERE id = NEW.user_id),
            'PAYMENT_OVERDUE',
            NOW()
        );
    END IF;
END//
DELIMITER ;
```

---

### 4.9.2 Transaction Automation (SYS-TXN)

Automatic handling of all transaction lifecycle events from creation to completion.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-TXN-001** | Auto Transaction ID Generation | Generate unique TXN-YYYY-XXXXXX ID | DB Trigger | On Insert |
| **SYS-TXN-002** | Auto Due Date Calculation | Calculate due date based on shop settings | DB Trigger | On Insert |
| **SYS-TXN-003** | Auto Credit Limit Check | Verify user has available credit | Constraint | On Insert |
| **SYS-TXN-004** | Auto Status Update | Update status based on payment/date | Stored Proc | On Event |
| **SYS-TXN-005** | Auto Overdue Detection | Mark transactions as overdue after due date | Cron Job | Daily 12 AM |
| **SYS-TXN-006** | Auto Late Fee Calculation | Calculate late fees after grace period | Cron Job | Daily 12 AM |
| **SYS-TXN-007** | Auto Partial Payment Tracking | Track remaining balance on partial payments | DB Trigger | On Event |
| **SYS-TXN-008** | Auto Receipt Generation | Generate digital receipt on payment | Stored Proc | On Event |
| **SYS-TXN-009** | Auto Transaction Expiry | Cancel unapproved transactions after 24hrs | Cron Job | Hourly |
| **SYS-TXN-010** | Auto Shop Settlement Calculation | Calculate daily settlement amounts | Cron Job | Daily 11 PM |
| **SYS-TXN-011** | Auto User Credit Update | Update user's used credit on new due | DB Trigger | On Event |
| **SYS-TXN-012** | Auto Credit Release | Release credit limit when due is paid | DB Trigger | On Event |
| **SYS-TXN-013** | Auto Transaction Logging | Log all transaction state changes | DB Trigger | On Event |
| **SYS-TXN-014** | Auto Dispute Flag | Flag suspicious transaction patterns | Stored Proc | On Event |
| **SYS-TXN-015** | Auto Bank Loan Trigger | Trigger bank loan for amounts > ৳3,000 | Stored Proc | On Event |

**Transaction Lifecycle Automation:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-TXN: AUTOMATIC TRANSACTION LIFECYCLE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                TRANSACTION STATE MACHINE                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│     ┌──────────┐                                               │
│     │  SHOP    │                                               │
│     │ CREATES  │                                               │
│     │   DUE    │                                               │
│     └────┬─────┘                                               │
│          │                                                      │
│          ▼           ┌─────────────────────────────────────┐   │
│   ┌─────────────┐    │  AUTO VALIDATIONS:                  │   │
│   │             │    │  ✓ Check user credit score          │   │
│   │  PENDING    │◄───│  ✓ Check available credit limit     │   │
│   │  APPROVAL   │    │  ✓ Check shop is verified           │   │
│   │             │    │  ✓ Check amount within limits       │   │
│   └──────┬──────┘    │  ✓ Generate transaction ID          │   │
│          │           │  ✓ Calculate due date               │   │
│          │           └─────────────────────────────────────┘   │
│          │                                                      │
│    ┌─────┴─────┐      24 HOURS                                 │
│    │           │      TIMEOUT                                   │
│    ▼           ▼         │                                      │
│ ┌──────┐   ┌──────┐      │     ┌──────────────────────────┐    │
│ │ USER │   │ USER │      │     │ AUTO ACTIONS:            │    │
│ │ACCEPT│   │REJECT│◄─────┼─────│ • Cancel transaction     │    │
│ └──┬───┘   └──┬───┘      │     │ • Release credit hold    │    │
│    │          │          │     │ • Notify shop            │    │
│    │          ▼          │     │ • Log cancellation       │    │
│    │    ┌──────────┐     │     └──────────────────────────┘    │
│    │    │ REJECTED │     │                                      │
│    │    │ (Closed) │◄────┘                                      │
│    │    └──────────┘                                            │
│    │                                                            │
│    ▼                                                            │
│ ┌─────────────┐     ┌─────────────────────────────────────┐    │
│ │             │     │  AUTO ACTIONS:                      │    │
│ │  APPROVED   │     │  ✓ Deduct from user credit limit    │    │
│ │  (ACTIVE)   │◄────│  ✓ Update shop outstanding balance  │    │
│ │             │     │  ✓ Schedule reminder notifications  │    │
│ └──────┬──────┘     │  ✓ Update credit score (-2 pts)     │    │
│        │            │  ✓ Start due date countdown         │    │
│        │            └─────────────────────────────────────┘    │
│   ┌────┴────┐                                                  │
│   │         │                                                   │
│   ▼         ▼                                                   │
│ ┌─────┐  ┌─────────┐    DAILY CRON JOB @ 12:00 AM              │
│ │PAID │  │ OVERDUE │◄─── Check: due_date < CURDATE()           │
│ │EARLY│  │         │     AND status = 'APPROVED'               │
│ └──┬──┘  └────┬────┘                                           │
│    │          │                                                 │
│    │          │         ┌─────────────────────────────────┐    │
│    │          │         │  AUTO ACTIONS ON OVERDUE:       │    │
│    │          ▼         │  ✓ Update status to OVERDUE     │    │
│    │    ┌──────────┐    │  ✓ Decrease credit score (-25)  │    │
│    │    │  DAILY   │    │  ✓ Send overdue notification    │    │
│    │    │ PENALTY  │◄───│  ✓ Calculate late fee (if any)  │    │
│    │    │  CHECK   │    │  ✓ Alert shop owner             │    │
│    │    └────┬─────┘    │  ✓ Log overdue event            │    │
│    │         │          └─────────────────────────────────┘    │
│    │         │                                                  │
│    │    ┌────┴────┐     After 30 days overdue                  │
│    │    │         │                                             │
│    │    ▼         ▼                                             │
│    │ ┌─────┐  ┌─────────┐                                      │
│    │ │PAID │  │ DEFAULT │                                      │
│    │ │LATE │  │         │                                      │
│    │ └──┬──┘  └────┬────┘                                      │
│    │    │          │    ┌─────────────────────────────────┐    │
│    │    │          │    │  AUTO ACTIONS ON DEFAULT:       │    │
│    │    │          ▼    │  ✓ Credit score -100 points     │    │
│    │    │    ┌─────────┐│  ✓ Add to blacklist table       │    │
│    │    │    │BLACKLIST││  ✓ Block user from new credit   │    │
│    │    │    │  USER   ││  ✓ Notify all partner shops     │    │
│    │    │    └─────────┘│  ✓ Create collection case       │    │
│    │    │               └─────────────────────────────────┘    │
│    │    │                                                       │
│    ▼    ▼                                                       │
│ ┌─────────────┐     ┌─────────────────────────────────────┐    │
│ │             │     │  AUTO ACTIONS ON PAYMENT:           │    │
│ │    PAID     │     │  ✓ Update status to PAID            │    │
│ │  (CLOSED)   │◄────│  ✓ Record payment method & date     │    │
│ │             │     │  ✓ Release user credit limit        │    │
│ └─────────────┘     │  ✓ Update credit score (+5 to +20)  │    │
│                     │  ✓ Generate payment receipt         │    │
│                     │  ✓ Notify user (confirmation)       │    │
│                     │  ✓ Update shop statistics           │    │
│                     │  ✓ Trigger settlement calculation   │    │
│                     └─────────────────────────────────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.3 Notification & Alert Automation (SYS-NTF)

The system automatically sends notifications across multiple channels (Push, SMS, Email) based on events and schedules.

| Feature ID | Feature Name | Description | Trigger Type | Channel |
|------------|--------------|-------------|--------------|---------|
| **SYS-NTF-001** | Auto Due Request Alert | Notify user when shop creates due | DB Trigger | Push, SMS |
| **SYS-NTF-002** | Auto Due Approval Confirm | Notify shop when user approves/rejects | DB Trigger | Push |
| **SYS-NTF-003** | Auto Payment Reminder - 3 Days | Remind user 3 days before due date | Cron Job | Push, SMS |
| **SYS-NTF-004** | Auto Payment Reminder - 1 Day | Remind user 1 day before due date | Cron Job | Push, SMS |
| **SYS-NTF-005** | Auto Payment Reminder - Due Day | Remind user on due date morning | Cron Job | Push, SMS |
| **SYS-NTF-006** | Auto Overdue Alert | Alert user when payment is overdue | Cron Job | Push, SMS, Email |
| **SYS-NTF-007** | Auto Escalation Alert - 7 Days | Stronger reminder after 7 days overdue | Cron Job | SMS, Email |
| **SYS-NTF-008** | Auto Escalation Alert - 14 Days | Final warning after 14 days overdue | Cron Job | SMS, Email, Call |
| **SYS-NTF-009** | Auto Payment Confirmation | Notify user when payment is recorded | DB Trigger | Push |
| **SYS-NTF-010** | Auto Score Change Alert | Notify user when credit score changes ±20 | DB Trigger | Push |
| **SYS-NTF-011** | Auto Bank Loan Approval | Notify user when bank approves loan | DB Trigger | Push, SMS |
| **SYS-NTF-012** | Auto Bank Loan Disbursement | Notify when loan is disbursed to shop | DB Trigger | Push, SMS |
| **SYS-NTF-013** | Auto EMI Reminder | Remind user of upcoming EMI payment | Cron Job | Push, SMS |
| **SYS-NTF-014** | Auto Low Stock Alert | Alert shop when product stock is low | DB Trigger | Push |
| **SYS-NTF-015** | Auto Daily Summary - Shop | Send daily sales summary to shop owner | Cron Job | Push, Email |
| **SYS-NTF-016** | Auto Weekly Report - User | Send weekly spending summary to user | Cron Job | Push |
| **SYS-NTF-017** | Auto Monthly Statement | Send monthly statement to all users | Cron Job | Email |
| **SYS-NTF-018** | Auto Verification Status | Notify shop/user on verification update | DB Trigger | Push, SMS |
| **SYS-NTF-019** | Auto Security Alert | Alert user on suspicious activity | DB Trigger | Push, SMS |
| **SYS-NTF-020** | Auto Maintenance Notice | Notify all users before system maintenance | Cron Job | Push |

**Notification Queue System:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-NTF: AUTOMATIC NOTIFICATION ENGINE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            NOTIFICATION TRIGGER SOURCES                  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│    ┌─────────────┐   ┌─────────────┐   ┌─────────────┐         │
│    │ DB TRIGGERS │   │  CRON JOBS  │   │   WEBHOOKS  │         │
│    │             │   │             │   │             │         │
│    │ • INSERT    │   │ • Daily     │   │ • Payment   │         │
│    │ • UPDATE    │   │ • Weekly    │   │   Gateway   │         │
│    │ • DELETE    │   │ • Monthly   │   │ • SMS API   │         │
│    └──────┬──────┘   └──────┬──────┘   └──────┬──────┘         │
│           │                 │                 │                 │
│           └─────────────────┼─────────────────┘                 │
│                             │                                   │
│                             ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              NOTIFICATION QUEUE TABLE                    │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  CREATE TABLE notification_queue (                      │   │
│  │    id            BIGINT PRIMARY KEY AUTO_INCREMENT,     │   │
│  │    user_id       BIGINT NOT NULL,                       │   │
│  │    type          ENUM('DUE_REQUEST', 'PAYMENT_REMINDER',│   │
│  │                       'OVERDUE', 'SCORE_CHANGE',        │   │
│  │                       'LOAN_STATUS', 'SECURITY',        │   │
│  │                       'PROMOTIONAL'),                   │   │
│  │    channel       ENUM('PUSH', 'SMS', 'EMAIL'),          │   │
│  │    title         VARCHAR(100),                          │   │
│  │    message       TEXT,                                  │   │
│  │    data_payload  JSON,                                  │   │
│  │    priority      TINYINT DEFAULT 5, -- 1=Critical, 10=Low│  │
│  │    status        ENUM('PENDING', 'SENT', 'FAILED',      │   │
│  │                       'DELIVERED', 'READ'),             │   │
│  │    scheduled_at  DATETIME,                              │   │
│  │    sent_at       DATETIME,                              │   │
│  │    retry_count   TINYINT DEFAULT 0,                     │   │
│  │    created_at    DATETIME DEFAULT NOW()                 │   │
│  │  );                                                     │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                             │                                   │
│                             ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         NOTIFICATION PROCESSOR (Cron: Every 1 min)       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  SELECT * FROM notification_queue                       │   │
│  │  WHERE status = 'PENDING'                               │   │
│  │    AND scheduled_at <= NOW()                            │   │
│  │  ORDER BY priority ASC, created_at ASC                  │   │
│  │  LIMIT 100;                                             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                             │                                   │
│           ┌─────────────────┼─────────────────┐                 │
│           │                 │                 │                 │
│           ▼                 ▼                 ▼                 │
│    ┌─────────────┐   ┌─────────────┐   ┌─────────────┐         │
│    │    PUSH     │   │     SMS     │   │    EMAIL    │         │
│    │  Firebase   │   │   Twilio/   │   │  SendGrid/  │         │
│    │    FCM      │   │  Local API  │   │    SMTP     │         │
│    └─────────────┘   └─────────────┘   └─────────────┘         │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │               NOTIFICATION TEMPLATES                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  DUE_REQUEST:                                           │   │
│  │  "{{shop_name}} requested ৳{{amount}} due. Tap to       │   │
│  │   approve or reject. Due date: {{due_date}}"            │   │
│  │                                                         │   │
│  │  PAYMENT_REMINDER:                                      │   │
│  │  "Reminder: ৳{{amount}} due to {{shop_name}} in         │   │
│  │   {{days}} days. Pay now to maintain your score!"       │   │
│  │                                                         │   │
│  │  OVERDUE:                                               │   │
│  │  "⚠️ OVERDUE: ৳{{amount}} to {{shop_name}} is           │   │
│  │   {{days_overdue}} days late. Your score decreased.     │   │
│  │   Pay immediately!"                                     │   │
│  │                                                         │   │
│  │  SCORE_CHANGE:                                          │   │
│  │  "Your credit score changed: {{old_score}} →            │   │
│  │   {{new_score}} ({{change_reason}})"                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Reminder Schedule Cron:**

```sql
-- Cron Job: Run daily at 8:00 AM
-- sp_generate_payment_reminders

DELIMITER //
CREATE PROCEDURE sp_generate_payment_reminders()
BEGIN
    -- 3-day reminder
    INSERT INTO notification_queue (user_id, type, channel, title, message, scheduled_at)
    SELECT 
        t.user_id,
        'PAYMENT_REMINDER',
        'PUSH',
        'Payment Due in 3 Days',
        CONCAT('৳', t.amount, ' due to ', s.name, ' on ', DATE_FORMAT(t.due_date, '%d %b')),
        NOW()
    FROM transactions t
    JOIN shops s ON t.shop_id = s.id
    WHERE t.status = 'APPROVED'
      AND DATE(t.due_date) = DATE_ADD(CURDATE(), INTERVAL 3 DAY)
      AND NOT EXISTS (
          SELECT 1 FROM notification_queue nq 
          WHERE nq.user_id = t.user_id 
            AND nq.type = 'PAYMENT_REMINDER'
            AND DATE(nq.created_at) = CURDATE()
      );
    
    -- 1-day reminder (SMS + Push)
    INSERT INTO notification_queue (user_id, type, channel, title, message, priority)
    SELECT 
        t.user_id,
        'PAYMENT_REMINDER',
        'SMS',
        'Payment Due Tomorrow',
        CONCAT('SHOJOGI: ৳', t.amount, ' due tomorrow to ', s.name, '. Pay now!'),
        2  -- Higher priority
    FROM transactions t
    JOIN shops s ON t.shop_id = s.id
    WHERE t.status = 'APPROVED'
      AND DATE(t.due_date) = DATE_ADD(CURDATE(), INTERVAL 1 DAY);
      
    -- Due day reminder
    INSERT INTO notification_queue (user_id, type, channel, title, message, priority)
    SELECT 
        t.user_id,
        'PAYMENT_REMINDER',
        'PUSH',
        '⚠️ Payment Due Today!',
        CONCAT('৳', t.amount, ' to ', s.name, ' is due TODAY. Pay now to avoid penalties!'),
        1  -- Highest priority
    FROM transactions t
    JOIN shops s ON t.shop_id = s.id
    WHERE t.status = 'APPROVED'
      AND DATE(t.due_date) = CURDATE();
      
END//
DELIMITER ;
```

---

### 4.9.4 Payment Processing Automation (SYS-PAY)

Automatic handling of all payment-related operations including gateway integration, settlement, and reconciliation.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-PAY-001** | Auto Payment Gateway Selection | Select optimal gateway based on method | Stored Proc | On Event |
| **SYS-PAY-002** | Auto Transaction Verification | Verify payment with SSLCommerz callback | Webhook | On Event |
| **SYS-PAY-003** | Auto Payment Status Update | Update transaction status on payment | DB Trigger | On Event |
| **SYS-PAY-004** | Auto Failed Payment Retry | Retry failed payments up to 3 times | Cron Job | Every 5 min |
| **SYS-PAY-005** | Auto Refund Processing | Process approved refunds automatically | Cron Job | Hourly |
| **SYS-PAY-006** | Auto Shop Settlement | Calculate and prepare shop settlements | Cron Job | Daily 11 PM |
| **SYS-PAY-007** | Auto Settlement Transfer | Transfer settlement to shop bank account | Cron Job | Weekly |
| **SYS-PAY-008** | Auto Commission Deduction | Deduct platform commission from settlement | Stored Proc | On Event |
| **SYS-PAY-009** | Auto Invoice Generation | Generate invoice for shop settlement | Stored Proc | On Event |
| **SYS-PAY-010** | Auto Payment Reconciliation | Reconcile payments with gateway records | Cron Job | Daily 3 AM |
| **SYS-PAY-011** | Auto Partial Payment Handling | Track and manage partial payments | DB Trigger | On Event |
| **SYS-PAY-012** | Auto Split Payment Processing | Handle split payments (Cash + Online) | Stored Proc | On Event |
| **SYS-PAY-013** | Auto Bank Loan Disbursement | Disburse approved loans to shops | Cron Job | Hourly |
| **SYS-PAY-014** | Auto EMI Collection | Process scheduled EMI payments | Cron Job | Daily 6 AM |
| **SYS-PAY-015** | Auto Currency Validation | Validate all amounts are in BDT | Constraint | On Event |

**Payment Flow Automation:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-PAY: AUTOMATIC PAYMENT PROCESSING                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              PAYMENT INITIATION                         │    │
│  └────────────────────────────────────────────────────────┘    │
│                          │                                      │
│      ┌───────────────────┼───────────────────┐                 │
│      │                   │                   │                  │
│      ▼                   ▼                   ▼                  │
│  ┌────────┐         ┌────────┐         ┌────────┐              │
│  │  CASH  │         │  SSL   │         │  BANK  │              │
│  │PAYMENT │         │COMMERZ │         │  LOAN  │              │
│  └───┬────┘         └───┬────┘         └───┬────┘              │
│      │                  │                   │                   │
│      │                  │                   │                   │
│      │                  ▼                   ▼                   │
│      │         ┌─────────────────┐  ┌─────────────────┐        │
│      │         │ Payment Gateway │  │ Bank API        │        │
│      │         │ Processing      │  │ Processing      │        │
│      │         └────────┬────────┘  └────────┬────────┘        │
│      │                  │                    │                  │
│      │                  ▼                    ▼                  │
│      │         ┌─────────────────┐  ┌─────────────────┐        │
│      │         │ Webhook/IPN     │  │ Loan Disbursed  │        │
│      │         │ Callback        │  │ to Shop         │        │
│      │         └────────┬────────┘  └────────┬────────┘        │
│      │                  │                    │                  │
│      └──────────────────┴──────────┬─────────┘                  │
│                                    │                            │
│                                    ▼                            │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         STORED PROCEDURE: sp_process_payment             │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  BEGIN TRANSACTION;                                     │   │
│  │                                                         │   │
│  │  -- Step 1: Validate payment                            │   │
│  │  IF payment_amount != expected_amount THEN              │   │
│  │      ROLLBACK; SIGNAL 'AMOUNT_MISMATCH';                │   │
│  │  END IF;                                                │   │
│  │                                                         │   │
│  │  -- Step 2: Update transaction status                   │   │
│  │  UPDATE transactions                                    │   │
│  │  SET status = 'PAID',                                   │   │
│  │      paid_amount = payment_amount,                      │   │
│  │      paid_date = NOW(),                                 │   │
│  │      payment_method = method,                           │   │
│  │      gateway_txn_id = gateway_ref                       │   │
│  │  WHERE id = txn_id;                                     │   │
│  │                                                         │   │
│  │  -- Step 3: Release user credit                         │   │
│  │  UPDATE users                                           │   │
│  │  SET used_credit = used_credit - payment_amount         │   │
│  │  WHERE id = user_id;                                    │   │
│  │                                                         │   │
│  │  -- Step 4: Update shop receivables                     │   │
│  │  UPDATE shops                                           │   │
│  │  SET outstanding_receivable =                           │   │
│  │      outstanding_receivable - payment_amount            │   │
│  │  WHERE id = shop_id;                                    │   │
│  │                                                         │   │
│  │  -- Step 5: Update credit score                         │   │
│  │  CALL sp_calculate_credit_score(user_id);               │   │
│  │                                                         │   │
│  │  -- Step 6: Create settlement record                    │   │
│  │  INSERT INTO shop_settlements (...)                     │   │
│  │  VALUES (...);                                          │   │
│  │                                                         │   │
│  │  -- Step 7: Queue notification                          │   │
│  │  INSERT INTO notification_queue (...)                   │   │
│  │  VALUES (user_id, 'PAYMENT_CONFIRM', ...);              │   │
│  │                                                         │   │
│  │  COMMIT;                                                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                DAILY SETTLEMENT CRON                     │   │
│  │                (Runs at 11:00 PM)                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  -- Calculate today's settlements for each shop         │   │
│  │  INSERT INTO daily_settlements (                        │   │
│  │      shop_id, settlement_date, total_collected,         │   │
│  │      platform_fee, net_amount, status                   │   │
│  │  )                                                      │   │
│  │  SELECT                                                 │   │
│  │      t.shop_id,                                         │   │
│  │      CURDATE(),                                         │   │
│  │      SUM(t.paid_amount),                                │   │
│  │      SUM(t.paid_amount) * 0.02, -- 2% platform fee      │   │
│  │      SUM(t.paid_amount) * 0.98,                         │   │
│  │      'PENDING'                                          │   │
│  │  FROM transactions t                                    │   │
│  │  WHERE t.status = 'PAID'                                │   │
│  │    AND DATE(t.paid_date) = CURDATE()                    │   │
│  │  GROUP BY t.shop_id;                                    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.5 Inventory & Stock Automation (SYS-INV)

Automatic inventory management including stock alerts, reorder triggers, and expiry tracking.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-INV-001** | Auto Stock Deduction on Sale | Reduce stock quantity when POS sale completes | DB Trigger | On Event |
| **SYS-INV-002** | Auto Low Stock Alert | Alert shop when stock falls below threshold | DB Trigger | On Event |
| **SYS-INV-003** | Auto Out of Stock Flag | Mark product unavailable when stock = 0 | DB Trigger | On Event |
| **SYS-INV-004** | Auto Restock Suggestion | Suggest reorder based on sales velocity | Cron Job | Daily |
| **SYS-INV-005** | Auto Expiry Warning | Alert 30 days before product expiry | Cron Job | Daily |
| **SYS-INV-006** | Auto Expired Product Disable | Disable products past expiry date | Cron Job | Daily |
| **SYS-INV-007** | Auto Cost Price Update | Track and update average cost price | DB Trigger | On Event |
| **SYS-INV-008** | Auto Profit Margin Calculation | Calculate profit margin on price change | DB Trigger | On Event |
| **SYS-INV-009** | Auto Barcode Validation | Validate barcode uniqueness per shop | Constraint | On Event |
| **SYS-INV-010** | Auto SKU Generation | Generate unique SKU if not provided | DB Trigger | On Insert |
| **SYS-INV-011** | Auto Stock History Logging | Log every stock change with reason | DB Trigger | On Event |
| **SYS-INV-012** | Auto Daily Stock Snapshot | Create daily snapshot of stock levels | Cron Job | Daily 11:59 PM |
| **SYS-INV-013** | Auto Bulk Import Validation | Validate CSV data before bulk import | Stored Proc | On Event |
| **SYS-INV-014** | Auto Duplicate Detection | Detect potential duplicate products | Stored Proc | On Event |
| **SYS-INV-015** | Auto Category Assignment | Suggest category based on product name | Stored Proc | On Event |

**Inventory Automation Flow:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-INV: AUTOMATIC INVENTORY MANAGEMENT                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    POS SALE EVENT                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  TRIGGER: trg_deduct_stock_on_sale                       │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  FOR EACH item IN sale_items:                           │   │
│  │                                                         │   │
│  │    -- Deduct stock                                      │   │
│  │    UPDATE products                                      │   │
│  │    SET stock_quantity = stock_quantity - item.quantity  │   │
│  │    WHERE id = item.product_id;                          │   │
│  │                                                         │   │
│  │    -- Check if low stock                                │   │
│  │    IF (stock_quantity <= low_stock_threshold) THEN      │   │
│  │                                                         │   │
│  │      -- Queue low stock alert                           │   │
│  │      INSERT INTO notification_queue (                   │   │
│  │        user_id, type, title, message                    │   │
│  │      ) VALUES (                                         │   │
│  │        shop_owner_id,                                   │   │
│  │        'LOW_STOCK',                                     │   │
│  │        '⚠️ Low Stock Alert',                            │   │
│  │        CONCAT(product_name, ' - Only ',                 │   │
│  │               stock_quantity, ' left!')                 │   │
│  │      );                                                 │   │
│  │                                                         │   │
│  │    END IF;                                              │   │
│  │                                                         │   │
│  │    -- Check if out of stock                             │   │
│  │    IF (stock_quantity = 0) THEN                         │   │
│  │      UPDATE products                                    │   │
│  │      SET is_available = FALSE                           │   │
│  │      WHERE id = item.product_id;                        │   │
│  │    END IF;                                              │   │
│  │                                                         │   │
│  │    -- Log stock movement                                │   │
│  │    INSERT INTO stock_movements (                        │   │
│  │      product_id, movement_type, quantity,               │   │
│  │      reference_type, reference_id, created_at           │   │
│  │    ) VALUES (                                           │   │
│  │      item.product_id, 'SALE', -item.quantity,           │   │
│  │      'SALE', sale_id, NOW()                             │   │
│  │    );                                                   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            DAILY CRON: EXPIRY CHECK (6:00 AM)            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  -- Products expiring in 30 days                        │   │
│  │  INSERT INTO notification_queue (...)                   │   │
│  │  SELECT shop_owner_id, 'EXPIRY_WARNING', ...            │   │
│  │  FROM products                                          │   │
│  │  WHERE expiry_date BETWEEN CURDATE()                    │   │
│  │    AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)             │   │
│  │    AND expiry_notified = FALSE;                         │   │
│  │                                                         │   │
│  │  -- Products already expired                            │   │
│  │  UPDATE products                                        │   │
│  │  SET is_available = FALSE,                              │   │
│  │      status = 'EXPIRED'                                 │   │
│  │  WHERE expiry_date < CURDATE()                          │   │
│  │    AND status != 'EXPIRED';                             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.6 User & Shop Verification Automation (SYS-VRF)

Automatic verification workflows for users and shops.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-VRF-001** | Auto Phone OTP Generation | Generate 6-digit OTP for phone verification | Stored Proc | On Event |
| **SYS-VRF-002** | Auto OTP Expiry | Expire OTP after 5 minutes | Cron Job | Every 1 min |
| **SYS-VRF-003** | Auto OTP Attempt Tracking | Track failed attempts, lock after 5 | DB Trigger | On Event |
| **SYS-VRF-004** | Auto NID Format Validation | Validate 10/13/17 digit NID format | Constraint | On Event |
| **SYS-VRF-005** | Auto NID Duplicate Check | Prevent duplicate NID registration | Constraint | On Event |
| **SYS-VRF-006** | Auto Email Verification Link | Generate unique verification token | Stored Proc | On Event |
| **SYS-VRF-007** | Auto Email Token Expiry | Expire email tokens after 24 hours | Cron Job | Hourly |
| **SYS-VRF-008** | Auto Shop Document Queue | Queue documents for admin review | DB Trigger | On Event |
| **SYS-VRF-009** | Auto Trade License Validation | Validate trade license format | Stored Proc | On Event |
| **SYS-VRF-010** | Auto Verification Status Update | Update status based on admin action | DB Trigger | On Event |
| **SYS-VRF-011** | Auto Verification Reminder | Remind incomplete verifications | Cron Job | Daily |
| **SYS-VRF-012** | Auto Re-verification Trigger | Trigger re-verification annually | Cron Job | Monthly |
| **SYS-VRF-013** | Auto Bank Account Validation | Validate bank account format | Stored Proc | On Event |
| **SYS-VRF-014** | Auto Photo Compression | Auto-compress uploaded photos | Stored Proc | On Event |
| **SYS-VRF-015** | Auto Face Match Queue | Queue face photos for manual match | DB Trigger | On Event |

**Verification Flow Automation:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-VRF: AUTOMATIC VERIFICATION SYSTEM                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  USER REGISTRATION                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              PHONE VERIFICATION (Mandatory)              │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  User enters phone → System auto-generates OTP          │   │
│  │                                                         │   │
│  │  INSERT INTO otp_codes (                                │   │
│  │    phone, code, expires_at, purpose                     │   │
│  │  ) VALUES (                                             │   │
│  │    '01712345678',                                       │   │
│  │    LPAD(FLOOR(RAND() * 999999), 6, '0'),  -- 6 digits   │   │
│  │    DATE_ADD(NOW(), INTERVAL 5 MINUTE),                  │   │
│  │    'PHONE_VERIFY'                                       │   │
│  │  );                                                     │   │
│  │                                                         │   │
│  │  -- Auto-expire old OTPs                                │   │
│  │  DELETE FROM otp_codes                                  │   │
│  │  WHERE expires_at < NOW();                              │   │
│  │                                                         │   │
│  │  -- Lock after 5 failed attempts                        │   │
│  │  IF failed_attempts >= 5 THEN                           │   │
│  │    UPDATE users SET is_locked = TRUE,                   │   │
│  │                     locked_until = DATE_ADD(NOW(),      │   │
│  │                                    INTERVAL 1 HOUR);    │   │
│  │  END IF;                                                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              NID VERIFICATION (For Credit)               │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  -- Auto NID format validation                          │   │
│  │  CONSTRAINT chk_nid_format CHECK (                      │   │
│  │    LENGTH(nid_number) IN (10, 13, 17)                   │   │
│  │    AND nid_number REGEXP '^[0-9]+$'                     │   │
│  │  )                                                      │   │
│  │                                                         │   │
│  │  -- Auto duplicate check                                │   │
│  │  UNIQUE INDEX idx_nid (nid_number)                      │   │
│  │                                                         │   │
│  │  -- Queue for admin verification                        │   │
│  │  INSERT INTO verification_queue (                       │   │
│  │    user_id, type, document_url, status, created_at      │   │
│  │  ) VALUES (                                             │   │
│  │    user_id, 'NID', nid_image_url, 'PENDING', NOW()      │   │
│  │  );                                                     │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            SHOP VERIFICATION (For Merchants)             │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Required Documents:                                    │   │
│  │  ✓ Trade License                                        │   │
│  │  ✓ Owner NID                                            │   │
│  │  ✓ Shop Photo                                           │   │
│  │  ✓ Bank Account Statement                               │   │
│  │                                                         │   │
│  │  -- Auto trade license format check                     │   │
│  │  -- District code validation                            │   │
│  │  -- Auto-queue for admin review                         │   │
│  │                                                         │   │
│  │  UPDATE shops SET verification_status =                 │   │
│  │    CASE                                                 │   │
│  │      WHEN all_docs_submitted THEN 'PENDING_REVIEW'      │   │
│  │      WHEN admin_approved THEN 'VERIFIED'                │   │
│  │      WHEN admin_rejected THEN 'REJECTED'                │   │
│  │      ELSE 'INCOMPLETE'                                  │   │
│  │    END;                                                 │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.7 Scheduled Jobs & Cron Tasks (SYS-CRN)

Complete list of all scheduled automated tasks.

| Feature ID | Feature Name | Schedule | Description |
|------------|--------------|----------|-------------|
| **SYS-CRN-001** | Daily Credit Score Refresh | Daily 2:00 AM | Recalculate all active user scores |
| **SYS-CRN-002** | Daily Overdue Check | Daily 12:00 AM | Mark overdue transactions, send alerts |
| **SYS-CRN-003** | Daily Payment Reminders | Daily 8:00 AM | Send due date reminders |
| **SYS-CRN-004** | Daily Settlement Calculation | Daily 11:00 PM | Calculate shop settlements |
| **SYS-CRN-005** | Daily Stock Snapshot | Daily 11:59 PM | Create daily inventory snapshot |
| **SYS-CRN-006** | Daily Expiry Check | Daily 6:00 AM | Check product expiry dates |
| **SYS-CRN-007** | Daily Analytics Update | Daily 3:00 AM | Update dashboard statistics |
| **SYS-CRN-008** | Hourly Transaction Cleanup | Every Hour | Cancel expired pending transactions |
| **SYS-CRN-009** | Hourly OTP Cleanup | Every Hour | Delete expired OTPs |
| **SYS-CRN-010** | Hourly Notification Processing | Every 1 Min | Process notification queue |
| **SYS-CRN-011** | Weekly Settlement Transfer | Weekly (Sunday) | Transfer settlements to shops |
| **SYS-CRN-012** | Weekly Backup | Weekly (Saturday 3AM) | Full database backup |
| **SYS-CRN-013** | Weekly Report Generation | Weekly (Monday 6AM) | Generate weekly reports |
| **SYS-CRN-014** | Monthly Statement Generation | Monthly 1st | Generate user statements |
| **SYS-CRN-015** | Monthly Score Decay | Monthly 1st | Apply score decay for inactive users |
| **SYS-CRN-016** | Monthly Data Archival | Monthly 1st | Archive old transaction data |
| **SYS-CRN-017** | Quarterly Re-verification | Quarterly | Trigger shop re-verification |
| **SYS-CRN-018** | Failed Payment Retry | Every 5 Min | Retry failed payment transactions |

**Cron Job Schedule Overview:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-CRN: SCHEDULED JOBS TIMELINE                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    DAILY SCHEDULE                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  TIME        JOB                          PRIORITY              │
│  ─────────────────────────────────────────────────────────     │
│  12:00 AM    Overdue Transaction Check    ██████████ CRITICAL   │
│  02:00 AM    Credit Score Refresh         ████████── HIGH       │
│  03:00 AM    Analytics & Stats Update     ██████──── MEDIUM     │
│  04:00 AM    Data Cleanup & Archival      ██████──── MEDIUM     │
│  06:00 AM    Product Expiry Check         ████████── HIGH       │
│  06:00 AM    EMI Collection Processing    ██████████ CRITICAL   │
│  08:00 AM    Payment Reminders            ██████████ CRITICAL   │
│  11:00 PM    Settlement Calculation       ██████████ CRITICAL   │
│  11:59 PM    Daily Stock Snapshot         ████████── HIGH       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   HOURLY SCHEDULE                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  :00 (Every Hour)                                              │
│  ├── Expired Transaction Cleanup                               │
│  ├── OTP/Token Cleanup                                         │
│  ├── Email Token Expiry                                        │
│  └── Bank Loan Disbursement Check                              │
│                                                                 │
│  :05, :10, :15... (Every 5 Minutes)                            │
│  └── Failed Payment Retry                                      │
│                                                                 │
│  :01 (Every Minute)                                            │
│  └── Notification Queue Processing                             │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   WEEKLY SCHEDULE                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  SATURDAY 3:00 AM   - Full Database Backup                     │
│  SUNDAY 12:00 AM    - Weekly Settlement Transfer               │
│  MONDAY 6:00 AM     - Weekly Report Generation                 │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   MONTHLY SCHEDULE                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  1st of Month 1:00 AM  - Monthly Statement Generation          │
│  1st of Month 2:00 AM  - Score Decay for Inactive Users        │
│  1st of Month 4:00 AM  - Data Archival (transactions > 2 yrs)  │
│  15th of Month         - Mid-month Performance Report          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Cron Job Implementation:**

```sql
-- Example: Daily Overdue Check (Runs at 12:00 AM)
DELIMITER //
CREATE EVENT evt_daily_overdue_check
ON SCHEDULE EVERY 1 DAY
STARTS CONCAT(CURDATE() + INTERVAL 1 DAY, ' 00:00:00')
DO
BEGIN
    -- Step 1: Mark overdue transactions
    UPDATE transactions
    SET status = 'OVERDUE',
        days_overdue = DATEDIFF(CURDATE(), due_date)
    WHERE status = 'APPROVED'
      AND due_date < CURDATE();
    
    -- Step 2: Decrease credit scores
    UPDATE users u
    JOIN (
        SELECT user_id, COUNT(*) as new_overdue
        FROM transactions
        WHERE status = 'OVERDUE'
          AND DATE(updated_at) = CURDATE()
        GROUP BY user_id
    ) t ON u.id = t.user_id
    SET u.credit_score = GREATEST(300, u.credit_score - (25 * t.new_overdue));
    
    -- Step 3: Queue overdue notifications
    INSERT INTO notification_queue (user_id, type, channel, title, message, priority)
    SELECT 
        t.user_id,
        'OVERDUE',
        'SMS',
        '⚠️ Payment Overdue',
        CONCAT('Your ৳', t.amount, ' payment to ', s.name, ' is overdue by ', 
               DATEDIFF(CURDATE(), t.due_date), ' days!'),
        1
    FROM transactions t
    JOIN shops s ON t.shop_id = s.id
    WHERE t.status = 'OVERDUE'
      AND DATE(t.updated_at) = CURDATE();
      
END//
DELIMITER ;
```

---

### 4.9.8 Data Integrity & Validation (SYS-DTV)

Automatic data validation and integrity enforcement at the database level.

| Feature ID | Feature Name | Description | Implementation | Level |
|------------|--------------|-------------|----------------|-------|
| **SYS-DTV-001** | Phone Format Validation | Validate BD phone format (01XXXXXXXXX) | CHECK Constraint | Column |
| **SYS-DTV-002** | Email Format Validation | Validate email format | CHECK Constraint | Column |
| **SYS-DTV-003** | Amount Range Validation | Ensure amounts > 0 and < 1,000,000 | CHECK Constraint | Column |
| **SYS-DTV-004** | Credit Score Range | Ensure score between 300-850 | CHECK Constraint | Column |
| **SYS-DTV-005** | Date Logic Validation | Ensure due_date > created_date | CHECK Constraint | Row |
| **SYS-DTV-006** | Status Transition Validation | Prevent invalid status transitions | Trigger | Row |
| **SYS-DTV-007** | Referential Integrity | All foreign keys enforced | Foreign Key | Table |
| **SYS-DTV-008** | Unique Constraints | Phone, Email, NID unique per user | Unique Index | Table |
| **SYS-DTV-009** | Cascade Deletes | Auto-delete related records | Foreign Key | Table |
| **SYS-DTV-010** | Default Values | Auto-set defaults for optional fields | Default | Column |
| **SYS-DTV-011** | Not Null Enforcement | Required fields cannot be null | NOT NULL | Column |
| **SYS-DTV-012** | Enum Validation | Validate status/type values | ENUM | Column |
| **SYS-DTV-013** | Timestamp Auto-Update | Auto-update updated_at on changes | Trigger | Row |
| **SYS-DTV-014** | Soft Delete Enforcement | Mark deleted instead of hard delete | Trigger | Row |
| **SYS-DTV-015** | Data Encryption | Auto-encrypt sensitive fields | Stored Proc | Column |

**Data Validation Rules:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-DTV: DATABASE CONSTRAINTS & VALIDATION                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    TABLE: users                          │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  COLUMN         CONSTRAINT                              │   │
│  │  ───────────────────────────────────────────────────   │   │
│  │  phone          NOT NULL, UNIQUE                        │   │
│  │                 CHECK (phone REGEXP '^01[3-9][0-9]{8}$')│   │
│  │                                                         │   │
│  │  email          UNIQUE                                  │   │
│  │                 CHECK (email REGEXP '^[A-Za-z0-9._%+-]+ │   │
│  │                        @[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')│   │
│  │                                                         │   │
│  │  nid_number     UNIQUE                                  │   │
│  │                 CHECK (LENGTH(nid_number) IN (10,13,17))│   │
│  │                                                         │   │
│  │  credit_score   DEFAULT 500                             │   │
│  │                 CHECK (credit_score BETWEEN 300 AND 850)│   │
│  │                                                         │   │
│  │  credit_limit   DEFAULT 0                               │   │
│  │                 CHECK (credit_limit >= 0)               │   │
│  │                                                         │   │
│  │  is_active      DEFAULT TRUE                            │   │
│  │                                                         │   │
│  │  created_at     DEFAULT CURRENT_TIMESTAMP               │   │
│  │                                                         │   │
│  │  updated_at     ON UPDATE CURRENT_TIMESTAMP             │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  TABLE: transactions                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  COLUMN         CONSTRAINT                              │   │
│  │  ───────────────────────────────────────────────────   │   │
│  │  amount         NOT NULL                                │   │
│  │                 CHECK (amount > 0 AND amount <= 1000000)│   │
│  │                                                         │   │
│  │  status         ENUM('PENDING', 'APPROVED', 'REJECTED', │   │
│  │                      'PAID', 'OVERDUE', 'DEFAULTED',    │   │
│  │                      'CANCELLED')                       │   │
│  │                                                         │   │
│  │  due_date       NOT NULL                                │   │
│  │                 CHECK (due_date > created_at)           │   │
│  │                                                         │   │
│  │  user_id        FOREIGN KEY → users(id)                 │   │
│  │  shop_id        FOREIGN KEY → shops(id)                 │   │
│  │                                                         │   │
│  │  -- Prevent self-transactions                           │   │
│  │  CHECK (user_id != (SELECT owner_id FROM shops         │   │
│  │                     WHERE id = shop_id))                │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              STATUS TRANSITION RULES                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  PENDING    → APPROVED, REJECTED, CANCELLED             │   │
│  │  APPROVED   → PAID, OVERDUE, CANCELLED                  │   │
│  │  OVERDUE    → PAID, DEFAULTED                           │   │
│  │  PAID       → (final - no transitions)                  │   │
│  │  DEFAULTED  → PAID (if recovered)                       │   │
│  │  REJECTED   → (final - no transitions)                  │   │
│  │  CANCELLED  → (final - no transitions)                  │   │
│  │                                                         │   │
│  │  -- Enforced by BEFORE UPDATE trigger                   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.9 Audit Trail & Logging Automation (SYS-AUD)

Automatic audit logging for compliance and security.

| Feature ID | Feature Name | Description | Trigger Type | Retention |
|------------|--------------|-------------|--------------|-----------|
| **SYS-AUD-001** | User Action Logging | Log all user actions (login, view, click) | DB Trigger | 1 Year |
| **SYS-AUD-002** | Transaction Change Log | Log every transaction state change | DB Trigger | 7 Years |
| **SYS-AUD-003** | Credit Score History | Log every credit score change | DB Trigger | Permanent |
| **SYS-AUD-004** | Admin Action Log | Log all admin actions | DB Trigger | Permanent |
| **SYS-AUD-005** | Login Attempt Log | Log all login attempts (success/fail) | DB Trigger | 90 Days |
| **SYS-AUD-006** | Data Modification Log | Log INSERT/UPDATE/DELETE operations | DB Trigger | 2 Years |
| **SYS-AUD-007** | Payment Gateway Log | Log all payment gateway interactions | Stored Proc | 7 Years |
| **SYS-AUD-008** | API Access Log | Log all API requests | Middleware | 30 Days |
| **SYS-AUD-009** | Error Log | Log all system errors | Exception | 90 Days |
| **SYS-AUD-010** | Security Event Log | Log suspicious activities | DB Trigger | 1 Year |
| **SYS-AUD-011** | Auto IP Tracking | Log IP addresses for all actions | DB Trigger | 90 Days |
| **SYS-AUD-012** | Device Fingerprint Log | Log device info for security | DB Trigger | 90 Days |
| **SYS-AUD-013** | Session Tracking | Log session start/end times | DB Trigger | 30 Days |
| **SYS-AUD-014** | Auto Backup Log | Log all backup operations | Cron Job | Permanent |
| **SYS-AUD-015** | Performance Metrics Log | Log query performance stats | Cron Job | 7 Days |

**Audit System Architecture:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-AUD: AUTOMATIC AUDIT TRAIL SYSTEM                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   AUDIT LOG TABLE                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  CREATE TABLE audit_logs (                                      │
│    id              BIGINT PRIMARY KEY AUTO_INCREMENT,           │
│    table_name      VARCHAR(100) NOT NULL,                       │
│    record_id       BIGINT NOT NULL,                             │
│    action          ENUM('INSERT', 'UPDATE', 'DELETE'),          │
│    old_values      JSON,                                        │
│    new_values      JSON,                                        │
│    changed_fields  JSON,                                        │
│    user_id         BIGINT,                                      │
│    user_type       ENUM('USER', 'SHOP', 'ADMIN', 'SYSTEM'),     │
│    ip_address      VARCHAR(45),                                 │
│    user_agent      TEXT,                                        │
│    session_id      VARCHAR(100),                                │
│    created_at      DATETIME DEFAULT NOW()                       │
│  ) PARTITION BY RANGE (YEAR(created_at));                       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              GENERIC AUDIT TRIGGER                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  DELIMITER //                                                   │
│  CREATE TRIGGER trg_audit_transactions                          │
│  AFTER UPDATE ON transactions                                   │
│  FOR EACH ROW                                                   │
│  BEGIN                                                          │
│    INSERT INTO audit_logs (                                     │
│      table_name, record_id, action,                             │
│      old_values, new_values, changed_fields,                    │
│      user_id, created_at                                        │
│    ) VALUES (                                                   │
│      'transactions',                                            │
│      NEW.id,                                                    │
│      'UPDATE',                                                  │
│      JSON_OBJECT(                                               │
│        'status', OLD.status,                                    │
│        'amount', OLD.amount,                                    │
│        'paid_amount', OLD.paid_amount                           │
│      ),                                                         │
│      JSON_OBJECT(                                               │
│        'status', NEW.status,                                    │
│        'amount', NEW.amount,                                    │
│        'paid_amount', NEW.paid_amount                           │
│      ),                                                         │
│      JSON_ARRAY(                                                │
│        IF(OLD.status != NEW.status, 'status', NULL),            │
│        IF(OLD.amount != NEW.amount, 'amount', NULL),            │
│        IF(OLD.paid_amount != NEW.paid_amount, 'paid_amount',    │
│           NULL)                                                 │
│      ),                                                         │
│      @current_user_id,                                          │
│      NOW()                                                      │
│    );                                                           │
│  END//                                                          │
│  DELIMITER ;                                                    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              AUDIT LOG QUERIES                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  -- View all changes to a specific transaction                  │
│  SELECT * FROM audit_logs                                       │
│  WHERE table_name = 'transactions'                              │
│    AND record_id = 12345                                        │
│  ORDER BY created_at DESC;                                      │
│                                                                 │
│  -- View all actions by a specific user today                   │
│  SELECT * FROM audit_logs                                       │
│  WHERE user_id = 999                                            │
│    AND DATE(created_at) = CURDATE();                            │
│                                                                 │
│  -- Suspicious activity: multiple status changes                │
│  SELECT record_id, COUNT(*) as changes                          │
│  FROM audit_logs                                                │
│  WHERE table_name = 'transactions'                              │
│    AND changed_fields LIKE '%status%'                           │
│    AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)            │
│  GROUP BY record_id                                             │
│  HAVING changes > 3;                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.10 Security & Access Control Automation (SYS-SEC)

Automatic security measures and access control enforcement.

| Feature ID | Feature Name | Description | Trigger Type | Level |
|------------|--------------|-------------|--------------|-------|
| **SYS-SEC-001** | Auto Password Hashing | Hash passwords using bcrypt on insert | DB Trigger | Column |
| **SYS-SEC-002** | Auto Session Management | Create/invalidate session tokens | Stored Proc | System |
| **SYS-SEC-003** | Auto Session Expiry | Expire sessions after 30 days inactivity | Cron Job | Daily |
| **SYS-SEC-004** | Auto Device Tracking | Track trusted devices per user | DB Trigger | User |
| **SYS-SEC-005** | Auto Login Alert | Alert on login from new device | DB Trigger | User |
| **SYS-SEC-006** | Auto Brute Force Protection | Lock account after 5 failed attempts | DB Trigger | User |
| **SYS-SEC-007** | Auto Account Unlock | Unlock accounts after 1 hour | Cron Job | Hourly |
| **SYS-SEC-008** | Auto Rate Limiting | Limit API calls per user/IP | Stored Proc | System |
| **SYS-SEC-009** | Auto IP Blacklisting | Block suspicious IP addresses | DB Trigger | System |
| **SYS-SEC-010** | Auto SQL Injection Prevention | Parameterized queries only | Constraint | System |
| **SYS-SEC-011** | Auto XSS Sanitization | Sanitize user inputs | Stored Proc | Column |
| **SYS-SEC-012** | Auto Sensitive Data Masking | Mask NID, phone in logs | Stored Proc | Column |
| **SYS-SEC-013** | Auto Permission Verification | Check role permissions on actions | Stored Proc | Row |
| **SYS-SEC-014** | Auto Token Refresh | Refresh JWT tokens before expiry | Stored Proc | System |
| **SYS-SEC-015** | Auto Security Alert Escalation | Escalate high-risk events to admin | DB Trigger | System |

**Security Automation Flow:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-SEC: AUTOMATIC SECURITY SYSTEM                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   LOGIN SECURITY                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  User Attempts Login                                            │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────┐    NO     ┌─────────────────┐             │
│  │ Account Locked? │─────────►│ Check Rate Limit│             │
│  └────────┬────────┘          └────────┬────────┘             │
│           │ YES                        │                        │
│           ▼                            ▼                        │
│  ┌─────────────────┐          ┌─────────────────┐             │
│  │ Return Error:   │          │ Rate Limited?   │             │
│  │ "Account locked │          └────────┬────────┘             │
│  │  Try in X mins" │                   │                        │
│  └─────────────────┘          ┌───────┴───────┐                │
│                               │ YES           │ NO              │
│                               ▼               ▼                 │
│                    ┌───────────────┐ ┌────────────────┐        │
│                    │ Return Error: │ │ Verify         │        │
│                    │ "Too many     │ │ Credentials    │        │
│                    │  requests"    │ └───────┬────────┘        │
│                    └───────────────┘         │                  │
│                                      ┌───────┴───────┐          │
│                                      │ VALID         │ INVALID  │
│                                      ▼               ▼          │
│                           ┌──────────────┐  ┌──────────────┐   │
│                           │ Check if new │  │ Log failed   │   │
│                           │ device       │  │ attempt      │   │
│                           └──────┬───────┘  └──────┬───────┘   │
│                                  │                  │           │
│                           ┌──────┴──────┐   ┌──────┴──────┐    │
│                           │ NEW DEVICE  │   │ attempts>=5 │    │
│                           ▼             │   ▼             │    │
│                    ┌────────────┐       │ ┌────────────┐  │    │
│                    │ Send alert │       │ │ Lock       │  │    │
│                    │ "New login │       │ │ Account    │  │    │
│                    │  from..."  │       │ └────────────┘  │    │
│                    └────────────┘       │                 │    │
│                           │             │                 │    │
│                           └──────┬──────┘                 │    │
│                                  ▼                        │    │
│                           ┌────────────┐                  │    │
│                           │ Create     │                  │    │
│                           │ Session    │                  │    │
│                           │ Token      │                  │    │
│                           └────────────┘                  │    │
│                                                           │    │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              BRUTE FORCE PROTECTION TRIGGER              │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  DELIMITER //                                           │   │
│  │  CREATE TRIGGER trg_login_attempt                       │   │
│  │  AFTER INSERT ON login_attempts                         │   │
│  │  FOR EACH ROW                                           │   │
│  │  BEGIN                                                  │   │
│  │    DECLARE failed_count INT;                            │   │
│  │                                                         │   │
│  │    IF NEW.success = FALSE THEN                          │   │
│  │      SELECT COUNT(*) INTO failed_count                  │   │
│  │      FROM login_attempts                                │   │
│  │      WHERE user_id = NEW.user_id                        │   │
│  │        AND success = FALSE                              │   │
│  │        AND created_at > DATE_SUB(NOW(),                 │   │
│  │                                  INTERVAL 30 MINUTE);   │   │
│  │                                                         │   │
│  │      IF failed_count >= 5 THEN                          │   │
│  │        UPDATE users                                     │   │
│  │        SET is_locked = TRUE,                            │   │
│  │            locked_until = DATE_ADD(NOW(),               │   │
│  │                                    INTERVAL 1 HOUR),    │   │
│  │            lock_reason = 'BRUTE_FORCE'                  │   │
│  │        WHERE id = NEW.user_id;                          │   │
│  │                                                         │   │
│  │        -- Alert security team                           │   │
│  │        INSERT INTO security_alerts (...)                │   │
│  │        VALUES (NEW.user_id, 'BRUTE_FORCE', ...);        │   │
│  │      END IF;                                            │   │
│  │    END IF;                                              │   │
│  │  END//                                                  │   │
│  │  DELIMITER ;                                            │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.11 Bank & Loan Integration Automation (SYS-BNK)

Automatic bank loan processing and EMI management.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-BNK-001** | Auto Loan Eligibility Check | Check user eligibility based on score | Stored Proc | On Event |
| **SYS-BNK-002** | Auto Loan Amount Calculation | Calculate max loan based on factors | Stored Proc | On Event |
| **SYS-BNK-003** | Auto Interest Rate Assignment | Assign rate based on credit tier | Stored Proc | On Event |
| **SYS-BNK-004** | Auto EMI Calculation | Calculate EMI based on tenure | Stored Proc | On Event |
| **SYS-BNK-005** | Auto Loan Application Routing | Route to appropriate bank partner | Stored Proc | On Event |
| **SYS-BNK-006** | Auto Document Verification Queue | Queue documents for bank review | DB Trigger | On Event |
| **SYS-BNK-007** | Auto Loan Approval Notification | Notify user on loan decision | DB Trigger | On Event |
| **SYS-BNK-008** | Auto Disbursement to Shop | Direct payment to shop on approval | Cron Job | Hourly |
| **SYS-BNK-009** | Auto EMI Schedule Generation | Generate EMI schedule on approval | Stored Proc | On Event |
| **SYS-BNK-010** | Auto EMI Reminder | Send EMI reminder 3 days before | Cron Job | Daily |
| **SYS-BNK-011** | Auto EMI Collection | Process auto-debit for EMI | Cron Job | Daily 6 AM |
| **SYS-BNK-012** | Auto Late EMI Penalty | Calculate penalty for late EMI | Cron Job | Daily |
| **SYS-BNK-013** | Auto Bank Commission Calculation | Calculate commission for bank | Stored Proc | On Event |
| **SYS-BNK-014** | Auto Loan Closure | Close loan when fully paid | DB Trigger | On Event |
| **SYS-BNK-015** | Auto Default Reporting | Report defaults to credit bureau | Cron Job | Monthly |

**Bank Loan Processing Flow:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-BNK: AUTOMATIC BANK LOAN PROCESSING                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         LOAN REQUEST TRIGGER (Amount > ৳3,000)           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         STORED PROCEDURE: sp_process_loan_request        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  -- Step 1: Check eligibility                           │   │
│  │  SELECT credit_score, credit_tier, is_verified,         │   │
│  │         existing_loans, outstanding_amount              │   │
│  │  FROM users u                                           │   │
│  │  LEFT JOIN loans l ON u.id = l.user_id                  │   │
│  │  WHERE u.id = @user_id;                                 │   │
│  │                                                         │   │
│  │  IF credit_score < 500 THEN                             │   │
│  │    RETURN 'INELIGIBLE: Low credit score';               │   │
│  │  END IF;                                                │   │
│  │                                                         │   │
│  │  -- Step 2: Calculate max loan amount                   │   │
│  │  SET max_loan = CASE credit_tier                        │   │
│  │    WHEN 'POOR' THEN 0                                   │   │
│  │    WHEN 'FAIR' THEN 5000                                │   │
│  │    WHEN 'GOOD' THEN 25000                               │   │
│  │    WHEN 'EXCELLENT' THEN 100000                         │   │
│  │  END - outstanding_amount;                              │   │
│  │                                                         │   │
│  │  -- Step 3: Assign interest rate                        │   │
│  │  SET interest_rate = CASE credit_tier                   │   │
│  │    WHEN 'FAIR' THEN 24.00  -- 24% per year              │   │
│  │    WHEN 'GOOD' THEN 18.00  -- 18% per year              │   │
│  │    WHEN 'EXCELLENT' THEN 12.00  -- 12% per year         │   │
│  │  END;                                                   │   │
│  │                                                         │   │
│  │  -- Step 4: Calculate EMI                               │   │
│  │  SET monthly_rate = interest_rate / 12 / 100;           │   │
│  │  SET emi = loan_amount *                                │   │
│  │            (monthly_rate * POWER(1+monthly_rate, tenure))│   │
│  │            / (POWER(1+monthly_rate, tenure) - 1);       │   │
│  │                                                         │   │
│  │  -- Step 5: Select bank partner                         │   │
│  │  SELECT bank_id FROM bank_partners                      │   │
│  │  WHERE min_score <= credit_score                        │   │
│  │    AND max_amount >= loan_amount                        │   │
│  │    AND is_active = TRUE                                 │   │
│  │  ORDER BY commission_rate ASC                           │   │
│  │  LIMIT 1;                                               │   │
│  │                                                         │   │
│  │  -- Step 6: Create loan application                     │   │
│  │  INSERT INTO loan_applications (...);                   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  BANK APPROVAL FLOW                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  PENDING ──► UNDER_REVIEW ──► APPROVED / REJECTED       │   │
│  │                  │                  │                    │   │
│  │                  │                  ▼                    │   │
│  │                  │           ┌─────────────┐             │   │
│  │                  │           │ APPROVED    │             │   │
│  │                  │           └──────┬──────┘             │   │
│  │                  │                  │                    │   │
│  │                  │                  ▼                    │   │
│  │                  │    ┌─────────────────────────┐        │   │
│  │                  │    │ AUTO DISBURSEMENT      │        │   │
│  │                  │    │ (Direct to Shop)       │        │   │
│  │                  │    └─────────────────────────┘        │   │
│  │                  │                  │                    │   │
│  │                  │                  ▼                    │   │
│  │                  │    ┌─────────────────────────┐        │   │
│  │                  │    │ GENERATE EMI SCHEDULE  │        │   │
│  │                  │    │ (Auto-create all EMIs) │        │   │
│  │                  │    └─────────────────────────┘        │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              COMMISSION CALCULATION                      │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  Loan Amount        Commission Rate    Platform Earning │   │
│  │  ──────────────────────────────────────────────────────│   │
│  │  ৳3,001 - ৳10,000      5%              ৳150 - ৳500     │   │
│  │  ৳10,001 - ৳25,000     3%              ৳300 - ৳750     │   │
│  │  ৳25,001 - ৳50,000     2%              ৳500 - ৳1,000   │   │
│  │  ৳50,001+              1.5%            ৳750+           │   │
│  │                                                         │   │
│  │  -- Auto-calculated on loan disbursement                │   │
│  │  INSERT INTO platform_earnings (...)                    │   │
│  │  VALUES (loan_id, loan_amount * commission_rate, ...);  │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.12 Report & Analytics Automation (SYS-RPT)

Automatic report generation and analytics updates.

| Feature ID | Feature Name | Description | Trigger Type | Frequency |
|------------|--------------|-------------|--------------|-----------|
| **SYS-RPT-001** | Auto Dashboard Stats Update | Update dashboard metrics | Cron Job | Every 5 Min |
| **SYS-RPT-002** | Auto Daily Summary Report | Generate daily transaction summary | Cron Job | Daily 11 PM |
| **SYS-RPT-003** | Auto Weekly Performance Report | Generate weekly performance metrics | Cron Job | Weekly |
| **SYS-RPT-004** | Auto Monthly Financial Report | Generate monthly financial statement | Cron Job | Monthly |
| **SYS-RPT-005** | Auto Shop Sales Report | Generate per-shop sales report | Cron Job | Daily |
| **SYS-RPT-006** | Auto User Statement | Generate user monthly statement | Cron Job | Monthly |
| **SYS-RPT-007** | Auto Bank Reconciliation Report | Reconcile with bank transactions | Cron Job | Daily |
| **SYS-RPT-008** | Auto Credit Score Distribution | Calculate score distribution stats | Cron Job | Daily |
| **SYS-RPT-009** | Auto Default Rate Calculation | Calculate and track default rates | Cron Job | Daily |
| **SYS-RPT-010** | Auto Revenue Report | Calculate platform revenue | Cron Job | Daily |
| **SYS-RPT-011** | Auto Growth Metrics | Calculate user/shop growth rates | Cron Job | Weekly |
| **SYS-RPT-012** | Auto Inventory Valuation | Calculate total inventory value | Cron Job | Daily |
| **SYS-RPT-013** | Auto Fraud Report | Compile fraud detection statistics | Cron Job | Daily |
| **SYS-RPT-014** | Auto Tax Report | Generate tax-related reports | Cron Job | Monthly |
| **SYS-RPT-015** | Auto Report Email Distribution | Email reports to stakeholders | Cron Job | Scheduled |

**Analytics Engine:**

```
┌─────────────────────────────────────────────────────────────────┐
│  SYS-RPT: AUTOMATIC ANALYTICS ENGINE                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              MATERIALIZED VIEWS FOR DASHBOARDS           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  -- Daily Statistics View (Refreshed every 5 minutes)          │
│  CREATE VIEW v_daily_stats AS                                   │
│  SELECT                                                         │
│    DATE(created_at) as date,                                    │
│    COUNT(*) as total_transactions,                              │
│    SUM(amount) as total_amount,                                 │
│    COUNT(DISTINCT user_id) as active_users,                     │
│    COUNT(DISTINCT shop_id) as active_shops,                     │
│    SUM(CASE WHEN status='PAID' THEN amount ELSE 0 END)          │
│      as collected_amount,                                       │
│    SUM(CASE WHEN status='OVERDUE' THEN amount ELSE 0 END)       │
│      as overdue_amount,                                         │
│    AVG(DATEDIFF(paid_date, created_at)) as avg_payment_days     │
│  FROM transactions                                              │
│  WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)           │
│  GROUP BY DATE(created_at);                                     │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    REPORT TABLES                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  CREATE TABLE report_daily_summary (                            │
│    id              BIGINT PRIMARY KEY AUTO_INCREMENT,           │
│    report_date     DATE NOT NULL UNIQUE,                        │
│    total_users     INT,                                         │
│    new_users       INT,                                         │
│    active_users    INT,                                         │
│    total_shops     INT,                                         │
│    new_shops       INT,                                         │
│    active_shops    INT,                                         │
│    total_transactions INT,                                      │
│    transaction_value  DECIMAL(15,2),                            │
│    paid_transactions INT,                                       │
│    paid_value      DECIMAL(15,2),                               │
│    overdue_transactions INT,                                    │
│    overdue_value   DECIMAL(15,2),                               │
│    default_rate    DECIMAL(5,2),                                │
│    avg_credit_score DECIMAL(5,2),                               │
│    platform_revenue DECIMAL(15,2),                              │
│    generated_at    DATETIME DEFAULT NOW()                       │
│  );                                                             │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           CRON JOB: DAILY REPORT GENERATION              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  DELIMITER //                                                   │
│  CREATE EVENT evt_daily_report                                  │
│  ON SCHEDULE EVERY 1 DAY                                        │
│  STARTS CONCAT(CURDATE() + INTERVAL 1 DAY, ' 23:00:00')         │
│  DO                                                             │
│  BEGIN                                                          │
│    INSERT INTO report_daily_summary (                           │
│      report_date,                                               │
│      total_users, new_users, active_users,                      │
│      total_shops, new_shops, active_shops,                      │
│      total_transactions, transaction_value,                     │
│      paid_transactions, paid_value,                             │
│      overdue_transactions, overdue_value,                       │
│      default_rate, avg_credit_score, platform_revenue           │
│    )                                                            │
│    SELECT                                                       │
│      CURDATE(),                                                 │
│      (SELECT COUNT(*) FROM users),                              │
│      (SELECT COUNT(*) FROM users                                │
│       WHERE DATE(created_at) = CURDATE()),                      │
│      (SELECT COUNT(DISTINCT user_id) FROM transactions          │
│       WHERE DATE(created_at) = CURDATE()),                      │
│      (SELECT COUNT(*) FROM shops),                              │
│      (SELECT COUNT(*) FROM shops                                │
│       WHERE DATE(created_at) = CURDATE()),                      │
│      (SELECT COUNT(DISTINCT shop_id) FROM transactions          │
│       WHERE DATE(created_at) = CURDATE()),                      │
│      (SELECT COUNT(*) FROM transactions                         │
│       WHERE DATE(created_at) = CURDATE()),                      │
│      (SELECT SUM(amount) FROM transactions                      │
│       WHERE DATE(created_at) = CURDATE()),                      │
│      (SELECT COUNT(*) FROM transactions                         │
│       WHERE status = 'PAID'                                     │
│         AND DATE(paid_date) = CURDATE()),                       │
│      (SELECT SUM(paid_amount) FROM transactions                 │
│       WHERE status = 'PAID'                                     │
│         AND DATE(paid_date) = CURDATE()),                       │
│      (SELECT COUNT(*) FROM transactions                         │
│       WHERE status = 'OVERDUE'),                                │
│      (SELECT SUM(amount) FROM transactions                      │
│       WHERE status = 'OVERDUE'),                                │
│      (SELECT COUNT(*) * 100.0 /                                 │
│              NULLIF(COUNT(*), 0)                                │
│       FROM transactions WHERE status = 'DEFAULTED'),            │
│      (SELECT AVG(credit_score) FROM users),                     │
│      (SELECT SUM(commission_amount) FROM platform_earnings      │
│       WHERE DATE(created_at) = CURDATE());                      │
│  END//                                                          │
│  DELIMITER ;                                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.9.13 System Feature Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   ⚙️⚙️⚙️   SYSTEM FEATURE SUMMARY   ⚙️⚙️⚙️                        │
│                                                                 │
│   Total System Features: 188                                    │
│   Total Modules: 12                                             │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Module                              Features    Feature IDs   │
│   ─────────────────────────────────────────────────────────    │
│   4.9.1  Credit Score Automation         15      SYS-CRS-001-015│
│   4.9.2  Transaction Automation          15      SYS-TXN-001-015│
│   4.9.3  Notification & Alert            20      SYS-NTF-001-020│
│   4.9.4  Payment Processing              15      SYS-PAY-001-015│
│   4.9.5  Inventory & Stock               15      SYS-INV-001-015│
│   4.9.6  User & Shop Verification        15      SYS-VRF-001-015│
│   4.9.7  Scheduled Jobs (Cron)           18      SYS-CRN-001-018│
│   4.9.8  Data Integrity & Validation     15      SYS-DTV-001-015│
│   4.9.9  Audit Trail & Logging           15      SYS-AUD-001-015│
│   4.9.10 Security & Access Control       15      SYS-SEC-001-015│
│   4.9.11 Bank & Loan Integration         15      SYS-BNK-001-015│
│   4.9.12 Report & Analytics              15      SYS-RPT-001-015│
│                                                                 │
│   ─────────────────────────────────────────────────────────    │
│   TOTAL                                 188      SYS-XXX-001-188│
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   AUTOMATION BREAKDOWN:                                         │
│                                                                 │
│   ┌────────────────────────────────────────────────────────┐   │
│   │                                                        │   │
│   │  🗄️ Database Triggers     : 67 features (36%)          │   │
│   │  📋 Stored Procedures     : 48 features (26%)          │   │
│   │  ⏰ Cron Jobs (Scheduled) : 45 features (24%)          │   │
│   │  🔒 Constraints & Rules   : 18 features (10%)          │   │
│   │  📡 Webhooks/Events       : 10 features (5%)           │   │
│   │                                                        │   │
│   └────────────────────────────────────────────────────────┘   │
│                                                                 │
│   KEY AUTOMATION HIGHLIGHTS:                                    │
│                                                                 │
│   ✅ Credit scores update automatically on every transaction   │
│   ✅ Payment reminders sent 3 days, 1 day, and on due date     │
│   ✅ Overdue transactions marked automatically at midnight      │
│   ✅ Stock deducted automatically on POS sale                   │
│   ✅ Low stock alerts sent when threshold reached               │
│   ✅ OTPs expire automatically after 5 minutes                  │
│   ✅ Accounts lock after 5 failed login attempts                │
│   ✅ Bank loans routed to appropriate partners automatically    │
│   ✅ EMI schedules generated on loan approval                   │
│   ✅ Daily/Weekly/Monthly reports generated automatically       │
│   ✅ All data changes logged in audit trail                     │
│   ✅ Session tokens expire after 30 days inactivity             │
│                                                                 │
│   ⚠️  ALL AUTOMATION IS DBMS-BASED (NO AI/ML)                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Fraud Detection & Prevention

Since SHOJOGI is a DBMS-based system, all fraud detection is handled through **database constraints, triggers, stored procedures, and SQL queries** — no AI/ML required.

```
┌─────────────────────────────────────────────────────────────────┐
│                  FRAUD DETECTION ARCHITECTURE                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    DATABASE LAYER                        │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐           │   │
│  │  │ TRIGGERS  │  │ STORED    │  │ CHECK     │           │   │
│  │  │           │  │ PROCEDURES│  │ CONSTRAINTS│          │   │
│  │  └───────────┘  └───────────┘  └───────────┘           │   │
│  │                                                         │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐           │   │
│  │  │ AUDIT     │  │ VIEWS     │  │ FOREIGN   │           │   │
│  │  │ LOGS      │  │ (Reports) │  │ KEYS      │           │   │
│  │  └───────────┘  └───────────┘  └───────────┘           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5.1 Fraud Detection Methods

| # | Fraud Type | Detection Method | Database Implementation |
|---|------------|------------------|------------------------|
| 1 | **Fake Transaction** | Two-way verification required | `TRIGGER` blocks transaction if user doesn't confirm within 24hrs |
| 2 | **Duplicate Entry** | Same transaction entered twice | `UNIQUE CONSTRAINT` on (user_id, shop_id, amount, timestamp) |
| 3 | **Exceeding Credit Limit** | User tries to borrow beyond limit | `CHECK CONSTRAINT` on credit_limit vs outstanding_due |
| 4 | **Suspicious Frequency** | Too many transactions in short time | `STORED PROCEDURE` counts transactions per hour, blocks if > threshold |
| 5 | **Ghost Shop** | Fake shop created to generate false scores | `FOREIGN KEY` + manual verification flag required |
| 6 | **Self-Transaction** | User and shop owner are same person | `TRIGGER` checks if user_id matches shop_owner_id |
| 7 | **Backdated Entry** | Merchant enters old transactions to inflate score | `CONSTRAINT` prevents transactions older than 7 days |
| 8 | **Amount Manipulation** | Changing amount after user confirms | `AUDIT LOG` tracks all changes, original value preserved |

### 5.2 Key Database Rules

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRAUD PREVENTION RULES                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  RULE 1: TWO-WAY VERIFICATION                                   │
│  ─────────────────────────────                                  │
│  • Shop creates transaction → Status = 'PENDING'                │
│  • User confirms via app/SMS → Status = 'CONFIRMED'             │
│  • Only 'CONFIRMED' transactions count for credit score         │
│                                                                 │
│  RULE 2: CREDIT LIMIT ENFORCEMENT                               │
│  ────────────────────────────────                               │
│  • new_due + existing_due <= credit_limit                       │
│  • Enforced by CHECK CONSTRAINT at database level               │
│  • Cannot be bypassed by application code                       │
│                                                                 │
│  RULE 3: TRANSACTION RATE LIMITING                              │
│  ─────────────────────────────────                              │
│  • Max 5 transactions per user per day                          │
│  • Max 50 transactions per shop per day                         │
│  • Enforced by TRIGGER before INSERT                            │
│                                                                 │
│  RULE 4: AUDIT TRAIL                                            │
│  ────────────────────                                           │
│  • Every INSERT, UPDATE, DELETE logged automatically            │
│  • Stores: old_value, new_value, changed_by, timestamp          │
│  • Cannot be deleted (append-only audit table)                  │
│                                                                 │
│  RULE 5: DIRECT PAYMENT FOR LARGE AMOUNTS                       │
│  ─────────────────────────────────────────                      │
│  • If loan_amount > ৳3,000 → Bank pays shop directly            │
│  • Money never touches user's account                           │
│  • Prevents loan diversion fraud                                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5.3 Sample Database Triggers

**Trigger 1: Prevent Self-Transaction**

```sql
CREATE TRIGGER prevent_self_transaction
BEFORE INSERT ON transactions
FOR EACH ROW
BEGIN
    IF NEW.user_id = (SELECT owner_id FROM shops WHERE shop_id = NEW.shop_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Self-transaction not allowed';
    END IF;
END;
```

**Trigger 2: Enforce Credit Limit**

```sql
CREATE TRIGGER check_credit_limit
BEFORE INSERT ON transactions
FOR EACH ROW
BEGIN
    DECLARE current_due DECIMAL(10,2);
    DECLARE user_limit DECIMAL(10,2);
    
    SELECT SUM(amount) INTO current_due FROM transactions 
    WHERE user_id = NEW.user_id AND status = 'UNPAID';
    
    SELECT credit_limit INTO user_limit FROM users WHERE user_id = NEW.user_id;
    
    IF (current_due + NEW.amount) > user_limit THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Credit limit exceeded';
    END IF;
END;
```

**Trigger 3: Auto Audit Log**

```sql
CREATE TRIGGER audit_transaction_changes
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, old_value, new_value, changed_at)
    VALUES ('transactions', OLD.txn_id, OLD.amount, NEW.amount, NOW());
END;
```

### 4.5 Fraud Alert Reports (SQL Views)

| Report | Purpose | SQL Logic |
|--------|---------|-----------|
| **High-Risk Users** | Users with >30% late payments | `WHERE late_count / total_count > 0.3` |
| **Suspicious Shops** | Shops with unusually high transaction volume | `GROUP BY shop_id HAVING COUNT(*) > daily_avg * 3` |
| **Unconfirmed Transactions** | Pending verifications older than 24hrs | `WHERE status = 'PENDING' AND created_at < NOW() - INTERVAL 1 DAY` |
| **Disputed Transactions** | User-reported issues | `WHERE dispute_flag = TRUE` |

---

## 6. Credit Score Algorithm

### 6.1 Score Range & Tiers

| Score Range | Tier | Credit Limit | Interest Rate |
|-------------|------|--------------|---------------|
| 300 - 449 | 🔴 POOR | ৳500 | High (if any) |
| 450 - 599 | 🟠 FAIR | ৳2,000 | Medium |
| 600 - 749 | 🟡 GOOD | ৳5,000 | Low |
| 750 - 850 | 🟢 EXCELLENT | ৳15,000+ | Lowest |

### 6.2 Multi-Factor Scoring Formula

The credit score is calculated using **7 weighted factors** combined with **non-linear transformations** to prevent gaming:

```
┌─────────────────────────────────────────────────────────────────┐
│                    CREDIT SCORE FORMULA                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FINAL_SCORE = BASE_SCORE + Σ(Fᵢ × Wᵢ × Mᵢ) - PENALTIES        │
│                                                                 │
│  Where:                                                         │
│  • BASE_SCORE = 300 (starting point for new users)              │
│  • Fᵢ = Factor value (normalized 0-100)                         │
│  • Wᵢ = Weight for each factor (hidden, stored in DB)           │
│  • Mᵢ = Dynamic multiplier (changes based on patterns)          │
│  • PENALTIES = Deductions for negative behavior                 │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  Score is CAPPED at 850 and FLOORED at 300                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.3 The 7 Scoring Factors

| # | Factor | Weight | What It Measures | Why Hard to Game |
|---|--------|--------|------------------|------------------|
| **F1** | Payment History | 25% | On-time vs late payments | Requires consistent behavior over months |
| **F2** | Account Age | 15% | How long user has been active | Cannot be accelerated |
| **F3** | Transaction Volume | 15% | Total amount borrowed & repaid | Large amounts carry more weight |
| **F4** | Merchant Diversity | 10% | Number of different shops used | Prevents fake single-shop inflation |
| **F5** | Repayment Speed | 15% | How fast dues are cleared | Early payment = bonus points |
| **F6** | Credit Utilization | 10% | % of limit used (30-50% is optimal) | Too high or too low = lower score |
| **F7** | Consistency Index | 10% | Variance in payment patterns | Irregular behavior = penalty |

### 6.4 Detailed Factor Calculations

```
┌─────────────────────────────────────────────────────────────────┐
│                 FACTOR CALCULATION DETAILS                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  F1: PAYMENT HISTORY (25%)                                      │
│  ──────────────────────────                                     │
│  Formula: (on_time_payments / total_payments) × 100             │
│  Bonus: +5 for 6+ months streak of on-time payments             │
│  Penalty: -10 for each payment >7 days late                     │
│                                                                 │
│  F2: ACCOUNT AGE (15%)                                          │
│  ─────────────────────                                          │
│  Formula: MIN(account_days / 365, 1) × 100                      │
│  (Maxes out at 1 year, prevents age manipulation)               │
│                                                                 │
│  F3: TRANSACTION VOLUME (15%)                                   │
│  ─────────────────────────────                                  │
│  Formula: LOG₁₀(total_amount_repaid + 1) × 20                   │
│  (Logarithmic scale prevents bulk fake transactions)            │
│  Minimum 10 transactions required for this factor               │
│                                                                 │
│  F4: MERCHANT DIVERSITY (10%)                                   │
│  ─────────────────────────────                                  │
│  Formula: (unique_merchants / 5) × 100  (capped at 100)         │
│  Requires transactions at 5+ different shops for full score     │
│  Same-category shops count as 0.5 each                          │
│                                                                 │
│  F5: REPAYMENT SPEED (15%)                                      │
│  ──────────────────────────                                     │
│  Formula: AVG(due_date - payment_date) scoring:                 │
│    • Paid 3+ days early: 100 points                             │
│    • Paid on time: 80 points                                    │
│    • Paid 1-3 days late: 50 points                              │
│    • Paid 4-7 days late: 20 points                              │
│    • Paid >7 days late: 0 points                                │
│                                                                 │
│  F6: CREDIT UTILIZATION (10%)                                   │
│  ─────────────────────────────                                  │
│  Formula: Bell curve centered at 40%                            │
│    • 30-50% utilization: 100 points (optimal)                   │
│    • 0-10% or 80-100%: 50 points (too low/high)                 │
│    • >100% (over limit): 0 points + flag                        │
│                                                                 │
│  F7: CONSISTENCY INDEX (10%)                                    │
│  ───────────────────────────                                    │
│  Formula: 100 - (STDDEV(payment_gaps) × 5)                      │
│  Measures regularity of transactions                            │
│  Irregular bursts of activity = lower score                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.5 Anti-Gaming Mechanisms

```
┌─────────────────────────────────────────────────────────────────┐
│              WHY USERS CANNOT GAME THIS SYSTEM                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🔒 MECHANISM 1: HIDDEN WEIGHTS                                 │
│  • Exact weight values stored encrypted in database             │
│  • Weights change quarterly (announced as "algorithm update")   │
│  • Users see factors but not exact contribution                 │
│                                                                 │
│  🔒 MECHANISM 2: TIME-BASED REQUIREMENTS                        │
│  • Account age factor CANNOT be faked (timestamp is immutable)  │
│  • Minimum 3 months history required for score >500             │
│  • Minimum 6 months for score >700                              │
│                                                                 │
│  🔒 MECHANISM 3: LOGARITHMIC SCALING                            │
│  • Volume uses LOG scale: 100 small txns ≠ 10× benefit          │
│  • Prevents "many small fake transactions" attack               │
│                                                                 │
│  🔒 MECHANISM 4: CROSS-VALIDATION                               │
│  • Same-shop transactions weighted less after 10th txn          │
│  • Requires REAL diversity (verified different shop owners)     │
│                                                                 │
│  🔒 MECHANISM 5: CONSISTENCY PENALTY                            │
│  • Sudden spike in transactions = RED FLAG                      │
│  • System expects gradual, organic growth                       │
│  • Irregular patterns trigger manual review                     │
│                                                                 │
│  🔒 MECHANISM 6: NEGATIVE EVENTS AMPLIFIED                      │
│  • 1 late payment affects score for 6 months                    │
│  • Penalty impact decreases gradually (decay function)          │
│  • Cannot be "washed" by quick good behavior                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.6 Score Calculation SQL (Stored Procedure)

```sql
CREATE PROCEDURE calculate_credit_score(IN p_user_id INT)
BEGIN
    DECLARE v_base_score INT DEFAULT 300;
    DECLARE v_f1, v_f2, v_f3, v_f4, v_f5, v_f6, v_f7 DECIMAL(5,2);
    DECLARE v_w1, v_w2, v_w3, v_w4, v_w5, v_w6, v_w7 DECIMAL(3,2);
    DECLARE v_penalty, v_final_score DECIMAL(7,2);
    
    -- Get hidden weights from secure table
    SELECT w1, w2, w3, w4, w5, w6, w7 
    INTO v_w1, v_w2, v_w3, v_w4, v_w5, v_w6, v_w7
    FROM score_weights WHERE is_active = TRUE;
    
    -- F1: Payment History
    SELECT (COUNT(CASE WHEN paid_on_time = TRUE THEN 1 END) * 100.0 / COUNT(*))
    INTO v_f1 FROM transactions WHERE user_id = p_user_id AND status = 'PAID';
    
    -- F2: Account Age (capped at 1 year)
    SELECT LEAST(DATEDIFF(NOW(), created_at) / 365.0, 1) * 100
    INTO v_f2 FROM users WHERE user_id = p_user_id;
    
    -- F3: Transaction Volume (logarithmic)
    SELECT LOG10(SUM(amount) + 1) * 20
    INTO v_f3 FROM transactions WHERE user_id = p_user_id AND status = 'PAID';
    
    -- F4: Merchant Diversity
    SELECT LEAST(COUNT(DISTINCT shop_id) / 5.0, 1) * 100
    INTO v_f4 FROM transactions WHERE user_id = p_user_id;
    
    -- F5: Repayment Speed (average days early/late)
    SELECT AVG(CASE 
        WHEN DATEDIFF(due_date, paid_date) >= 3 THEN 100
        WHEN DATEDIFF(due_date, paid_date) >= 0 THEN 80
        WHEN DATEDIFF(due_date, paid_date) >= -3 THEN 50
        WHEN DATEDIFF(due_date, paid_date) >= -7 THEN 20
        ELSE 0 END)
    INTO v_f5 FROM transactions WHERE user_id = p_user_id AND status = 'PAID';
    
    -- F6: Credit Utilization (bell curve)
    SELECT CASE 
        WHEN util BETWEEN 0.3 AND 0.5 THEN 100
        WHEN util BETWEEN 0.2 AND 0.6 THEN 80
        WHEN util BETWEEN 0.1 AND 0.8 THEN 60
        ELSE 40 END
    INTO v_f6 
    FROM (SELECT SUM(amount) / credit_limit AS util 
          FROM transactions t JOIN users u ON t.user_id = u.user_id 
          WHERE t.user_id = p_user_id AND status = 'UNPAID') AS utilization;
    
    -- F7: Consistency Index
    SELECT 100 - (STDDEV(days_gap) * 5)
    INTO v_f7
    FROM (SELECT DATEDIFF(created_at, LAG(created_at) OVER (ORDER BY created_at)) AS days_gap
          FROM transactions WHERE user_id = p_user_id) AS gaps;
    
    -- Calculate penalties (late payments in last 6 months)
    SELECT COUNT(*) * 10 INTO v_penalty
    FROM transactions 
    WHERE user_id = p_user_id 
      AND paid_on_time = FALSE 
      AND paid_date > DATE_SUB(NOW(), INTERVAL 6 MONTH);
    
    -- Final Score Calculation
    SET v_final_score = v_base_score 
        + (v_f1 * v_w1) + (v_f2 * v_w2) + (v_f3 * v_w3) 
        + (v_f4 * v_w4) + (v_f5 * v_w5) + (v_f6 * v_w6) + (v_f7 * v_w7)
        - v_penalty;
    
    -- Cap score between 300 and 850
    SET v_final_score = GREATEST(LEAST(v_final_score, 850), 300);
    
    -- Update user's score
    UPDATE users SET credit_score = v_final_score, score_updated_at = NOW()
    WHERE user_id = p_user_id;
    
    SELECT v_final_score AS final_score;
END;
```

### 6.7 Score Update Triggers

| Event | Score Impact | Update Frequency |
|-------|--------------|------------------|
| Payment completed on time | +2 to +5 | Immediate |
| Payment late (1-7 days) | -5 to -15 | Immediate |
| Payment late (>7 days) | -20 to -50 | Immediate |
| New merchant added | +1 to +3 | Immediate |
| Account milestone (3/6/12 months) | +10 to +30 | Daily batch |
| Dispute filed against user | -30 (temporary) | Immediate |
| Dispute resolved in user's favor | +30 (restored) | Immediate |

---

## 7. Revenue Model — How SHOJOGI Earns

### 7.1 Revenue Streams Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    SHOJOGI REVENUE MODEL                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  MERCHANTS  │  │    BANKS    │  │   PREMIUM   │             │
│  │   (Shops)   │  │  (Lenders)  │  │   FEATURES  │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
│         │                │                │                     │
│         ▼                ▼                ▼                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │ Subscription│  │ Commission  │  │ User Premium│             │
│  │    Fees     │  │  on Loans   │  │   Plans     │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│         │                │                │                     │
│         └────────────────┼────────────────┘                     │
│                          ▼                                      │
│                   ┌─────────────┐                               │
│                   │   SHOJOGI   │                               │
│                   │   REVENUE   │                               │
│                   └─────────────┘                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Detailed Revenue Streams

| # | Revenue Source | Who Pays | Pricing Model | Estimated Revenue |
|---|----------------|----------|---------------|-------------------|
| **R1** | Merchant Subscription | Shop owners | ৳199 - ৳499/month | Primary income |
| **R2** | Bank Commission | Partner banks | 2-5% per loan disbursed | High-value |
| **R3** | Score Verification Fee | Merchants | ৳5 per verification | Per-transaction |
| **R4** | Data Analytics | Banks/MFIs | Custom pricing | B2B contracts |
| **R5** | SMS/Notification Fees | Pass-through | ৳0.25 per SMS | Cost recovery |

> **Note:** Users use the platform **100% FREE**. Revenue comes from merchants and banks only.

### 7.3 Merchant Subscription Plans

```
┌─────────────────────────────────────────────────────────────────┐
│                  MERCHANT SUBSCRIPTION TIERS                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🟢 FREE                                                        │
│  ────────                                                       │
│  • ✅ Unlimited customers (no limit)                            │
│  • ✅ Digital due register (Khata)                              │
│  • ✅ QR code verification                                      │
│  • ✅ Basic statistics & reports                                │
│  • ✅ View customer credit scores                               │
│  • ✅ SMS reminders (pay per SMS)                               │
│  • ❌ No advanced analytics                                     │
│  • ❌ No trending products data                                 │
│                                                                 │
│  🟠 PROFESSIONAL (৳199/month)                                   │
│  ─────────────────────────────                                  │
│  Everything in FREE, plus:                                      │
│  • ✅ Unlimited customers (no limit)                            │
│  • ✅ Advanced analytics dashboard                              │
│  • ✅ 📊 Top trending products in your area                     │
│  • ✅ 📈 Sales insights & demand forecasting                    │
│  • ✅ Customer behavior patterns                                │
│  • ✅ Competitor pricing trends                                 │
│  • ✅ Weekly business reports                                   │
│  • ✅ SMS reminders (50 free/month)                             │
│  • ✅ Priority customer support                                 │
│                                                                 │
│  🔴 ENTERPRISE (৳499/month)                                     │
│  ───────────────────────────                                    │
│  Everything in PROFESSIONAL, plus:                              │
│  • ✅ Unlimited customers (no limit)                            │
│  • ✅ Multi-branch management                                   │
│  • ✅ 🏪 Manage multiple shops from one account                 │
│  • ✅ Staff accounts with role-based access                     │
│  • ✅ API access for custom integrations                        │
│  • ✅ Unlimited SMS reminders                                   │
│  • ✅ Dedicated account manager                                 │
│  • ✅ Custom reports & exports                                  │
│  • ✅ Early access to new features                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.3.1 Feature Comparison Table

| Feature | 🟢 Free | 🟠 Professional | 🔴 Enterprise |
|---------|---------|-----------------|---------------|
| **Customers** | Unlimited | Unlimited | Unlimited |
| **Digital Khata** | ✅ | ✅ | ✅ |
| **QR Verification** | ✅ | ✅ | ✅ |
| **Basic Stats** | ✅ | ✅ | ✅ |
| **Advanced Analytics** | ❌ | ✅ | ✅ |
| **Top Trending Products** | ❌ | ✅ | ✅ |
| **Area Demand Insights** | ❌ | ✅ | ✅ |
| **Multi-branch** | ❌ | ❌ | ✅ |
| **Staff Accounts** | ❌ | ❌ | ✅ |
| **API Access** | ❌ | ❌ | ✅ |
| **Free SMS/month** | 0 | 50 | Unlimited |
| **Support** | Community | Priority | Dedicated |

### 7.4 Bank Partnership Revenue

```
┌─────────────────────────────────────────────────────────────────┐
│                  BANK COMMISSION STRUCTURE                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  When a bank issues a micro-loan through SHOJOGI:               │
│                                                                 │
│  LOAN AMOUNT          │  SHOJOGI COMMISSION                     │
│  ─────────────────────┼──────────────────────                   │
│  ৳1,000 - ৳5,000      │  5% of loan amount                      │
│  ৳5,001 - ৳20,000     │  3% of loan amount                      │
│  ৳20,001 - ৳50,000    │  2% of loan amount                      │
│  ৳50,000+             │  1.5% of loan amount                    │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  EXAMPLE:                                                       │
│  Kalam gets ৳8,000 battery loan                                 │
│  Bank charges 15% annual interest                               │
│  SHOJOGI earns: ৳8,000 × 3% = ৳240 (one-time)                   │
│                                                                 │
│  ADDITIONAL BANK SERVICES:                                      │
│  • Credit report access: ৳50 per report                         │
│  • Bulk data API: ৳10,000/month subscription                    │
│  • Risk assessment: ৳100 per assessment                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.5 User Features (100% FREE)

```
┌─────────────────────────────────────────────────────────────────┐
│              ALL USERS USE SHOJOGI FOR FREE                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Every user gets these features at NO COST:                     │
│                                                                 │
│  ✅ View and track credit score                                 │
│  ✅ Score breakdown & improvement tips                          │
│  ✅ QR code for instant verification                            │
│  ✅ Transaction history (unlimited)                             │
│  ✅ Due reminders & notifications                               │
│  ✅ Access to bank micro-loans                                  │
│  ✅ Multiple shop connections                                   │
│  ✅ Dispute resolution support                                  │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  WHY FREE FOR USERS?                                            │
│  • More users = More value for merchants                        │
│  • Users are the PRODUCT for banks (loan customers)             │
│  • Low barrier = Mass adoption                                  │
│  • Revenue comes from merchants & bank commissions              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.6 Revenue Projection

```
┌─────────────────────────────────────────────────────────────────┐
│                   REVENUE PROJECTION (Year 1-3)                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ASSUMPTIONS:                                                   │
│  • Year 1: 5,000 merchants, 50,000 users                        │
│  • Year 2: 25,000 merchants, 300,000 users                      │
│  • Year 3: 100,000 merchants, 1,000,000 users                   │
│                                                                 │
│  ════════════════════════════════════════════════════════════   │
│                                                                 │
│  YEAR 1:                                                        │
│  ────────                                                       │
│  Merchant Subscriptions: 5,000 × ৳150 avg × 12 = ৳90 Lakh      │
│  Bank Commissions: 1,000 loans × ৳200 avg = ৳2 Lakh            │
│  Verifications: 100,000 × ৳5 = ৳5 Lakh                         │
│  TOTAL YEAR 1: ~৳97 Lakh                                       │
│                                                                 │
│  YEAR 2:                                                        │
│  ────────                                                       │
│  Merchant Subscriptions: 25,000 × ৳200 × 12 = ৳6 Crore         │
│  Bank Commissions: 10,000 loans × ৳250 = ৳25 Lakh              │
│  Verifications: 500,000 × ৳5 = ৳25 Lakh                        │
│  TOTAL YEAR 2: ~৳6.5 Crore                                     │
│                                                                 │
│  YEAR 3:                                                        │
│  ────────                                                       │
│  Merchant Subscriptions: 100,000 × ৳175 × 12 = ৳21 Crore       │
│  Bank Commissions: 50,000 loans × ৳300 = ৳1.5 Crore            │
│  Premium Users: 100,000 × ৳49 × 12 = ৳5.88 Crore               │
│  B2B Data Contracts: ৳50 Lakh                                  │
│  TOTAL YEAR 3: ~৳29 Crore                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.7 Revenue Database Tables

```sql
-- Track merchant subscriptions
CREATE TABLE merchant_subscriptions (
    subscription_id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT REFERENCES shops(shop_id),
    plan_type ENUM('FREE', 'STANDARD', 'PROFESSIONAL', 'ENTERPRISE'),
    monthly_fee DECIMAL(10,2),
    start_date DATE,
    end_date DATE,
    status ENUM('ACTIVE', 'EXPIRED', 'CANCELLED'),
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Track bank loan commissions
CREATE TABLE loan_commissions (
    commission_id INT PRIMARY KEY AUTO_INCREMENT,
    loan_id INT REFERENCES bank_loans(loan_id),
    bank_id INT REFERENCES partner_banks(bank_id),
    loan_amount DECIMAL(12,2),
    commission_percent DECIMAL(4,2),
    commission_amount DECIMAL(10,2),
    status ENUM('PENDING', 'PAID', 'DISPUTED'),
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Track verification fees
CREATE TABLE verification_fees (
    fee_id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT REFERENCES shops(shop_id),
    user_id INT REFERENCES users(user_id),
    fee_amount DECIMAL(6,2) DEFAULT 5.00,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 8. Impact & Vision

### 8.1 Immediate Impact

| Beneficiary | Benefit |
|-------------|---------|
| **Users** | Access credit anywhere, build financial identity |
| **Merchants** | Reduce default risk, digitize operations |
| **Banks** | Access 60M+ untapped customers with verified data |

### 8.2 Long-Term Vision

- **Financial Inclusion:** Bringing the "invisible" middle class into the formal economy.
- **Risk Reduction:** Lowering default rates for local merchants.
- **Economic Mobility:** Empowering people to move and work freely without losing their financial reputation.
- **Poverty Alleviation:** Breaking the cycle of predatory lending (Mahajan) by providing legitimate alternatives.

---

## 9. Complete Project Feature Statistics

```
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ████████╗ ██╗  ██╗  ██████╗      ██╗ ██████╗  ██████╗ ██╗                   ║
║   ██╔═════╝ ██║  ██║ ██╔═══██╗     ██║██╔═══██╗██╔════╝ ██║                   ║
║   ████████╗ ████████║ ██║   ██║     ██║██║   ██║██║  ███╗██║                   ║
║   ╚═════██║ ██╔══██║ ██║   ██║██   ██║██║   ██║██║   ██║██║                   ║
║   ████████║ ██║  ██║ ╚██████╔╝╚█████╔╝╚██████╔╝╚██████╔╝██║                   ║
║   ╚═══════╝ ╚═╝  ╚═╝  ╚═════╝  ╚════╝  ╚═════╝  ╚═════╝ ╚═╝                   ║
║                                                                               ║
║            COMPLETE FEATURE STATISTICS                                        ║
║            SHOJOGI - Decentralized Credit Scoring Platform                    ║
║                                                                               ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║                                                                               ║
║                       GRAND TOTAL: 683 FEATURES                               ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
```

### 9.1 Feature Distribution by Stakeholder

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   STAKEHOLDER FEATURE BREAKDOWN                                 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   👤 USER FEATURES                                              │
│   ─────────────────                                             │
│   Total: 99 features across 9 modules                           │
│   Cost: 100% FREE                                               │
│   Feature IDs: U-XXX-001 to U-XXX-099                           │
│                                                                 │
│   Modules:                                                      │
│   • U-REG: Registration & Profile (11 features)                 │
│   • U-CRD: Credit Score (12 features)                           │
│   • U-TXN: Transactions (13 features)                           │
│   • U-PAY: Payments (11 features)                               │
│   • U-LON: Loans (12 features)                                  │
│   • U-SHP: Shop Discovery (11 features)                         │
│   • U-NTF: Notifications (10 features)                          │
│   • U-SEC: Security (10 features)                               │
│   • U-SUP: Support (9 features)                                 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   🏪 SHOP FEATURES                                              │
│   ─────────────────                                             │
│   Total: 144 features across 13 modules                         │
│   Cost: Tiered (Free/Pro ৳499/Enterprise ৳999)                  │
│   Feature IDs: S-XXX-001 to S-XXX-144                           │
│                                                                 │
│   Modules:                                                      │
│   • S-REG: Registration & Profile (12 features)                 │
│   • S-DUE: Due Management (15 features)                         │
│   • S-CUS: Customer Management (10 features)                    │
│   • S-PAY: Payment Collection (12 features)                     │
│   • S-STL: Settlement (8 features)                              │
│   • S-LON: Bank Loan Requests (10 features)                     │
│   • S-ANL: Analytics & Reports (10 features)                    │
│   • S-PRD: Product & Inventory (25 features)                    │
│   • S-POS: Point of Sale (25 features)                          │
│   • S-REV: Reviews & Ratings (6 features)                       │
│   • S-NTF: Notifications (5 features)                           │
│   • S-SEC: Security (3 features)                                │
│   • S-SUP: Support (3 features)                                 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   🏦 BANK FEATURES                                              │
│   ─────────────────                                             │
│   Total: 103 features across 10 modules                         │
│   Cost: Commission-based (1.5% - 5% per loan)                   │
│   Feature IDs: B-XXX-001 to B-XXX-103                           │
│                                                                 │
│   Modules:                                                      │
│   • B-REG: Registration & Profile (10 features)                 │
│   • B-LON: Loan Management (15 features)                        │
│   • B-EMI: EMI Management (12 features)                         │
│   • B-USR: User Analytics (10 features)                         │
│   • B-RIS: Risk Assessment (10 features)                        │
│   • B-STL: Settlement (8 features)                              │
│   • B-REP: Reports (10 features)                                │
│   • B-API: API Integration (10 features)                        │
│   • B-PRT: Partnership Management (10 features)                 │
│   • B-SUP: Support (8 features)                                 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   👑 ADMIN FEATURES                                             │
│   ─────────────────                                             │
│   Total: 149 features across 12 modules                         │
│   Cost: Internal (Platform Operations)                          │
│   Feature IDs: A-XXX-001 to A-XXX-149                           │
│                                                                 │
│   Modules:                                                      │
│   • A-DSH: Dashboard (15 features)                              │
│   • A-USR: User Management (18 features)                        │
│   • A-SHP: Shop Management (15 features)                        │
│   • A-BNK: Bank Management (12 features)                        │
│   • A-TXN: Transaction Monitoring (12 features)                 │
│   • A-VRF: Verification (12 features)                           │
│   • A-FRD: Fraud Management (12 features)                       │
│   • A-FIN: Financial Management (12 features)                   │
│   • A-RPT: Reports & Analytics (12 features)                    │
│   • A-SET: System Settings (12 features)                        │
│   • A-ROL: Role Management (10 features)                        │
│   • A-AUD: Audit & Logs (7 features)                            │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ⚙️ SYSTEM FEATURES (Automated)                                │
│   ──────────────────────────────                                │
│   Total: 188 features across 12 modules                         │
│   Cost: Automated (No human intervention)                       │
│   Feature IDs: SYS-XXX-001 to SYS-XXX-188                       │
│                                                                 │
│   Modules:                                                      │
│   • SYS-CRS: Credit Score Automation (15 features)              │
│   • SYS-TXN: Transaction Automation (15 features)               │
│   • SYS-NTF: Notification Automation (20 features)              │
│   • SYS-PAY: Payment Processing (15 features)                   │
│   • SYS-INV: Inventory Automation (15 features)                 │
│   • SYS-VRF: Verification Automation (15 features)              │
│   • SYS-CRN: Scheduled Jobs/Cron (18 features)                  │
│   • SYS-DTV: Data Validation (15 features)                      │
│   • SYS-AUD: Audit Trail (15 features)                          │
│   • SYS-SEC: Security Automation (15 features)                  │
│   • SYS-BNK: Bank Integration (15 features)                     │
│   • SYS-RPT: Report Automation (15 features)                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 Summary Statistics Table

| Stakeholder | Features | Modules | Feature ID Range | Cost Model |
|-------------|----------|---------|------------------|------------|
| 👤 **Users** | 99 | 9 | U-XXX-001 to 099 | 100% FREE |
| 🏪 **Shops** | 144 | 13 | S-XXX-001 to 144 | Subscription |
| 🏦 **Banks** | 103 | 10 | B-XXX-001 to 103 | Commission |
| 👑 **Admins** | 149 | 12 | A-XXX-001 to 149 | Internal |
| ⚙️ **System** | 188 | 12 | SYS-XXX-001 to 188 | Automated |
| **TOTAL** | **683** | **56** | - | - |

### 9.3 Automation Statistics

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   SYSTEM AUTOMATION BREAKDOWN                                   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Implementation Type         Count    Percentage               │
│   ─────────────────────────────────────────────────────────    │
│   🗄️ Database Triggers         67       36%                     │
│   📋 Stored Procedures         48       26%                     │
│   ⏰ Cron Jobs (Scheduled)     45       24%                     │
│   🔒 Constraints & Rules       18       10%                     │
│   📡 Webhooks/Events           10        5%                     │
│   ─────────────────────────────────────────────────────────    │
│   TOTAL                       188      100%                     │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ⚠️ ALL AUTOMATION IS PURE DBMS - NO AI/ML                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 9.4 Revenue Model Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   💰 SHOJOGI REVENUE MODEL                                      │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   1. USER FEES: ৳0 (100% FREE)                                  │
│      • All 99 features free forever                             │
│      • No hidden charges                                        │
│      • No transaction fees                                      │
│                                                                 │
│   2. SHOP SUBSCRIPTIONS:                                        │
│      ┌────────────┬───────────┬──────────────────────────┐     │
│      │ Tier       │ Price/Mo  │ Features                 │     │
│      ├────────────┼───────────┼──────────────────────────┤     │
│      │ Free       │ ৳0        │ Basic (50 features)      │     │
│      │ Pro        │ ৳499      │ Advanced (100 features)  │     │
│      │ Enterprise │ ৳999      │ All (144 features)       │     │
│      └────────────┴───────────┴──────────────────────────┘     │
│                                                                 │
│   3. BANK COMMISSIONS:                                          │
│      ┌────────────────────────┬──────────────────────────┐     │
│      │ Loan Amount            │ Commission               │     │
│      ├────────────────────────┼──────────────────────────┤     │
│      │ ৳3,001 - ৳10,000       │ 5%                       │     │
│      │ ৳10,001 - ৳25,000      │ 3%                       │     │
│      │ ৳25,001 - ৳50,000      │ 2%                       │     │
│      │ ৳50,001+               │ 1.5%                     │     │
│      └────────────────────────┴──────────────────────────┘     │
│                                                                 │
│   4. VERIFICATION FEES: ৳5 per shop-initiated verification     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 9.5 Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   🛠️ TECHNICAL IMPLEMENTATION                                   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   DATABASE:                                                     │
│   • MySQL 8.0 / PostgreSQL 15                                   │
│   • Triggers, Stored Procedures, Events                         │
│   • CHECK Constraints, Foreign Keys                             │
│   • Partitioning for audit logs                                 │
│                                                                 │
│   CREDIT SCORE:                                                 │
│   • Range: 300 - 850                                            │
│   • 7 Weighted Factors                                          │
│   • Calculated via Stored Procedures                            │
│   • Updated via Database Triggers                               │
│                                                                 │
│   PAYMENT GATEWAY:                                              │
│   • SSLCommerz Integration                                      │
│   • bKash, Nagad, Rocket                                        │
│   • Cards, Net Banking                                          │
│                                                                 │
│   POS SYSTEM:                                                   │
│   • Cash, SSL, Due (Baki), Split Payment                        │
│   • Barcode: CODE-128, EAN-13, UPC-A, QR                        │
│                                                                 │
│   NOTIFICATIONS:                                                │
│   • Push (Firebase FCM)                                         │
│   • SMS (Local Gateway)                                         │
│   • Email (SMTP/SendGrid)                                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Document Information

| Property | Value |
|----------|-------|
| **Project Name** | SHOJOGI |
| **Full Name** | Decentralized Credit Scoring & Micro-Finance Platform |
| **Target Market** | Bangladesh |
| **Document Version** | 4.1 |
| **Last Updated** | December 2024 |
| **Total Features** | 683 |
| **Total Modules** | 56 |
| **Total Stakeholders** | 5 (User, Shop, Bank, Admin, System) |
| **Total Sections** | 9 |

---

```
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║                    END OF DOCUMENT                                ║
║                                                                   ║
║    SHOJOGI - "Everyone Deserves Financial Identity"               ║
║                                                                   ║
║    Total Features: 683 | Modules: 56 | Stakeholders: 5            ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
```
