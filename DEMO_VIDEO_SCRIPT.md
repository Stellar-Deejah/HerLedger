# HerLedger Demo Video Script

**Duration:** 10-15 minutes  
**Audience:** SDF Wave Program Judges, Investors, Community  
**Goal:** Show how HerLedger works end-to-end with Stellar integration

---

## Pre-Recording Setup

### Technical Requirements
- Screen resolution: 1920x1080 (or higher)
- Microphone: Good quality audio
- Lighting: Well-lit, no glare
- Background: Professional or neutral
- Recording software: OBS Studio (free), ScreenFlow (Mac), or similar

### Prepare Demo Data
```bash
# Create test business account
Email: amara@herledger.app
Password: demo-password-123

# Create test attesters
Email: supplier@herledger.app
Email: customer@herledger.app

# Pre-create test transactions (optional)
# Or record creating them live
```

### Open These Tabs/Apps Before Recording

1. **Frontend:** https://www.herledger.app
2. **Dashboard:** (after login)
3. **Stellar Expert:** https://stellar.expert/explorer/testnet
4. **Terminal:** (ready for Stellar CLI commands)
5. **Code Editor:** Show API example (optional)

---

## VIDEO SCRIPT (10-15 minutes)

### INTRO (0:00-1:00) | 1 minute

**[On camera, face visible]**

> "Hello, I'm [Your Name], founder of HerLedger. This is a demo of HerLedger, a blockchain-based reputation and credentials platform built on Stellar that solves a critical problem for emerging markets."

**[Transition to screen share]**

> "1.7 billion people in emerging markets lack access to credit because traditional financial systems don't recognize their business activity. HerLedger captures, verifies, and certifies that activity on the blockchain, creating portable financial reputation."

---

### THE PROBLEM (1:00-2:30) | 1.5 minutes

**[Show slide or graphic]**

> "Meet Amara, a successful street trader in Lagos with 5 years of consistent sales. She wants to expand but has three problems:"

> **1. Invisible Activity** — Her sales exist but aren't recorded anywhere official."

> **2. No Proof** — Even if she claims she made $50,000 last year, there's no way to prove it."

> **3. Geographic Lock-in** — If she moves or changes banks, her reputation starts over. It's not portable."

> "So she's stuck. No traditional lender will give her credit because there's no paperwork. That's where HerLedger comes in."

---

### THE SOLUTION (2:30-4:00) | 1.5 minutes

**[Show dashboard on screen]**

> "HerLedger is built on three pillars:"

> **1. Capture Real Activity** — Businesses record their actual transactions: sales, payments, receivables."

**[Click through to create new event]**

> "Let me show you. I'll log in as Amara and record a sale."

**[Login to dashboard]**

---

### DEMO PART 1: RECORD TRANSACTION (4:00-6:00) | 2 minutes

**[Navigate to Transactions page]**

> "Here's Amara's dashboard. It shows her business profile, reputation score, and transaction history. Let me record a new sale."

**[Click "Record Event" button]**

> "I'm creating a sale for $500 to a customer named Mohammed. This is real business activity."

**[Fill in form:]**
- Event Type: Sale
- Amount: $500 USD
- Counterparty: Mohammed's Trading
- Date: Today

**[Click Submit]**

> "The transaction is now recorded in our database and also sent to the Stellar blockchain for immutability. Notice it shows as 'Pending' because we need verification from the other party."

**[Show transaction in list]**

> "Now that transaction is permanent. Even if Amara closes this account, that transaction history is recorded on the blockchain forever."

---

### DEMO PART 2: VERIFY TRANSACTION (6:00-8:00) | 2 minutes

**[Switch to Attester account - Mohammed's account]**

> "Now let's switch to Mohammed's account. He's the customer who bought from Amara. He receives a notification that Amara recorded a $500 sale to him."

**[Navigate to notifications/pending attestations]**

> "Mohammed can verify this sale happened. When he clicks 'Verify,' he's signing it with his private key, creating a cryptographically signed credential."

**[Click Verify button]**

> "Notice the signature and timestamp. This is a W3C Verifiable Credential — the global standard for digital credentials. It's now recorded on the blockchain."

**[Show transaction status changed to "Verified"]**

> "The transaction is now verified. It carries weight in Amara's reputation score. The more verified transactions, the stronger her reputation."

---

### DEMO PART 3: BUILD REPUTATION (8:00-10:00) | 2 minutes

**[Show Reputation Dashboard/Profile]**

> "Over 6 months, Amara recorded 150 transactions. She got verifications from 15 different customers and suppliers. Her reputation score now shows:"

**[Display reputation metrics]**
- 150 total events
- 95% verification rate
- $12,000 in verified transactions
- 15 attestations from counterparties
- Reputation Score: 87/100

> "This reputation profile is portable. It lives on the Stellar blockchain, so any lender, anywhere in the world, can verify it. It's not locked to one bank."

**[Show Stellar Expert blockchain explorer]**

> "Here's the same reputation data visible on Stellar Expert, the blockchain explorer. You can see the smart contracts and the recorded events. It's transparent and cryptographically verified."

---

### DEMO PART 4: USE REPUTATION (10:00-12:00) | 2 minutes

**[Show application flow]**

> "Now Amara wants to apply for a $5,000 business loan to expand inventory. She logs into her bank's lending platform and connects her HerLedger reputation."

**[Simulate credential sharing screen]**

> "She selectively shares her reputation profile: last 6 months of transactions, verification rate, and third-party attestations. Notice she doesn't share customer names or sensitive details — just the proof."

**[Show lender dashboard]**

> "The lender sees: 'Business has $12,000 in verified monthly transactions, 87% verification rate, 15 credible witnesses.' They approve the $5,000 loan."

> "This is the magic: Amara went from 'invisible' to 'bankable' using her real business activity and community verification."

---

### TECHNICAL ARCHITECTURE (12:00-13:30) | 1.5 minutes

**[Show architecture diagram or presentation slide]**

> "Let me quickly show the technical foundation. HerLedger has three layers:"

> **Layer 1: Frontend** — The user interface where businesses record transactions and manage reputation. Built with Next.js and React."

> **Layer 2: Backend API** — The business logic layer that validates, processes, and records transactions. Built with Fastify."

> **Layer 3: Blockchain** — Smart contracts on Stellar that create an immutable, verifiable record. The source of truth."

**[Show Stellar smart contracts]**

> "We deployed three Soroban smart contracts on Stellar: BusinessRegistry, FinancialLedger, and AttestationRegistry. These contracts record 25 different operations."

> "Every transaction Amara records is hashed and stored on-chain. Every credential is cryptographically signed. This creates a tamper-proof audit trail."

---

### IMPACT & VISION (13:30-14:30) | 1 minute

**[Back on camera, face visible]**

> "Here's what this means: We're unlocking credit for 1.7 billion people. We're creating a global reputation system that's:"

> "✅ **Portable** — Reputation moves with you globally, not locked to one bank"  
> "✅ **Verifiable** — Cryptographically signed, immutable on blockchain"  
> "✅ **Inclusive** — Based on real activity, not credit scores"  
> "✅ **Transparent** — Community-verified, auditable forever"  

> "This is bigger than fintech. This is economic empowerment for emerging markets."

---

### CALL TO ACTION (14:30-15:00) | 0.5 minutes

**[On camera]**

> "HerLedger is built on Stellar because Stellar's mission aligns with ours: democratizing access to financial services globally."

> "We're launching on Stellar Mainnet next month and are actively seeking partners, early users, and investors."

> "If you believe in financial inclusion and blockchain technology, let's build this together."

**[Show contact info on screen]**

> "Visit www.herledger.app or reach out at team@herledger.app"

> "Thank you!"

---

## Recording Checklist

### Before Recording
- [ ] Test audio (use headphones to listen)
- [ ] Test screen resolution (1920x1080 minimum)
- [ ] Close unnecessary browser tabs/apps
- [ ] Disable notifications (Slack, email, etc.)
- [ ] Clear desktop background
- [ ] Have demo data ready (test accounts)
- [ ] Do a dry run (practice script 1x)
- [ ] Bathroom break

### During Recording
- [ ] Speak clearly and at normal pace
- [ ] Don't rush — pause between thoughts
- [ ] Make eye contact with camera (if on-camera segments)
- [ ] Show screen slowly, give people time to read
- [ ] Narrate what you're doing as you do it
- [ ] Be enthusiastic about the product

### After Recording
- [ ] Check audio quality
- [ ] Check video quality
- [ ] Review for any glitches or mistakes
- [ ] Re-record any segments if needed
- [ ] Edit video (remove long pauses, add captions)
- [ ] Add music (optional, royalty-free)
- [ ] Add graphics/titles (optional)
- [ ] Export at 1080p 60fps

---

## Video Segments to Prepare (Optional B-Roll)

Add these visuals to make video more engaging:

1. **Team photo** (1 sec) — Intro slide
2. **Problem visualization** (5 sec) — Chart showing 1.7B unbanked
3. **Solution diagram** (5 sec) — How HerLedger works
4. **Testimonial quote** (3 sec) — From test user
5. **Blockchain visualization** (5 sec) — Stellar transaction
6. **Growth chart** (5 sec) — Projected adoption
7. **Logo/Contact** (5 sec) — End slide with website/email

**Total B-roll: ~40 seconds** (mix with main demo)

---

## Edit Suggestions

### Software
- **Free:** DaVinci Resolve (professional quality)
- **Mac:** Final Cut Pro, iMovie
- **Windows:** Camtasia, Adobe Premiere Pro

### Edit Guidelines

**Audio:**
- Remove long silences
- Normalize audio levels
- Add subtle background music (optional)

**Video:**
- Add title cards at start of each section
- Add captions (improves accessibility & engagement)
- Add graphics to highlight key points
- Zoom in on important UI elements

**Pacing:**
- Target length: 10-15 minutes
- Each section should have clear intro/outro
- Transitions should be smooth

---

## Export Settings

**Format:** MP4 (most compatible)

**Resolution:** 1920x1080 (1080p)

**Frame Rate:** 60fps (smooth)

**Bitrate:** 10-15 Mbps (high quality)

**File Size:** ~1-2 GB

**Length:** 10-15 minutes

---

## Where to Upload

1. **YouTube** (primary)
   - Title: "HerLedger Demo: Blockchain-Based Business Reputation"
   - Description: Include problem statement, solution, links, and call to action
   - Tags: stellar, blockchain, fintech, emerging-markets, reputation, credentials
   - Thumbnail: Clear, professional

2. **GitHub** (releases section)
   - Attach demo video to release notes
   - Include transcript

3. **Website** (homepage hero video)
   - Embed YouTube player
   - Auto-play (muted)

4. **SDF Wave Submission**
   - Direct link or upload
   - Include transcript/subtitles

---

## Demo Video Checklist

### Content
- [ ] Problem clearly stated (1.7B unbanked)
- [ ] Solution demonstrated live (record transaction)
- [ ] Verification shown (verify transaction)
- [ ] Reputation building explained
- [ ] Blockchain component visible (Stellar Expert)
- [ ] Use case shown (get loan)
- [ ] Architecture explained
- [ ] Impact statement included
- [ ] Call to action included

### Quality
- [ ] Audio clear and professional
- [ ] Video 1080p or higher
- [ ] No background noise
- [ ] Smooth transitions
- [ ] Good pacing (not rushed)
- [ ] Text readable on screen
- [ ] Lighting professional
- [ ] Duration 10-15 minutes

### Distribution
- [ ] Uploaded to YouTube (public)
- [ ] Transcript provided
- [ ] Captions added (English)
- [ ] High-quality thumbnail
- [ ] Description with links
- [ ] Ready to share with SDF

---

## Alternative: Live Demo Option

If you prefer a live demo vs. recorded:

**Benefits:**
- More authentic
- Can handle Q&A
- Shows confidence in product

**Risks:**
- Technical issues
- Takes more time
- Harder to control pacing

**Setup:**
- Use Zoom or similar
- Pre-test all connections
- Have backup demo account
- Practice talking points
- Record as backup

---

## Post-Demo Materials

After recording video, prepare:

1. **Transcript** (for accessibility & SEO)
2. **Still images** (for marketing)
3. **Quote highlights** (for social media)
4. **Statistics** (from demo)
5. **Calls to action** (drive signups)

---

**Estimated Production Time:** 2-4 hours
- Recording: 1-2 hours (with retakes)
- Editing: 1-2 hours
- Upload & optimize: 30 min

**Total:** Half day to full day

---

**Demo video is a critical component of SDF Wave submission. Make it polished, clear, and compelling.** 🎬

