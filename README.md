# SmartPayments

A fiat-to-crypto powered freelancing platform that ensures secure milestone-based payments using **regulated on-ramp/off-ramp services**, AI-powered verification, and a fully automated escrow workflow.

Instead of deploying smart contracts on a blockchain, the system uses:

- **On-Ramp Services** to convert employer fiat deposits into the cheapest available cryptocurrency.
- **Crypto Escrow Accounts** to hold converted funds until milestone verification.
- **Off-Ramp Services** to convert crypto back to fiat for freelancer payouts.

No blockchain code or smart contracts are required on the client side—only **escrow identifiers provided by the payment service**.

---

## 🚀 Overview

SmartPayments addresses core freelancing problems:

- **Payments Are Guaranteed** — funds are held in a secure crypto escrow wallet.
- **AI Verified Milestones** — Google Gemini validates milestone submissions.
- **Milestone Based Payouts** — crypto escrow releases per confirmation.
- **Simple UX** — employers and freelancers track everything seamlessly.

---

## 🏗️ Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React Frontend] --> B[Authentication]
        A --> C[Job Management]
        A --> D[Project Tracking]
        A --> E[Payment Init]
    end
    
    subgraph "Backend Layer"
        F[FastAPI Backend] --> G[Auth Service]
        F --> H[Job Management API]
        F --> I[Application Processing]
        F --> J[AI Milestone Verification]
        F --> K[On/Off Ramp Integration]
    end
    
    subgraph "AI Services"
        L[Google Gemini] --> M[Milestone Checker]
    end
    
    subgraph "Payment Layer"
        O[On-Ramp Provider] --> P[Fiat→Crypto Conversion]
        P --> Q[Escrow Wallet]
        Q --> R[Crypto→Fiat Off-Ramp]
    end
    
    subgraph "Database"
        S[(PostgreSQL)] --> T[Users]
        S --> U[Jobs]
        S --> V[Applications]
        S --> W[Milestones]
        S --> X[Escrow References]
    end
    
    A --> F
    F --> L
    F --> O
    F --> S
``` 

### Data Flow (Fiat → On-Ramp → Crypto → Off-Ramp → Fiat)

```mermaid
sequenceDiagram
    participant E as Employer
    participant F as Frontend
    participant B as Backend
    participant PR as On-Ramp Provider
    participant AI as Gemini AI
    participant W as Worker

    E->>F: Post Job with milestones
    F->>B: Create job
    B->>DB: Save job

    W->>F: Apply for job
    F->>B: Submit application

    E->>F: Accept application
    F->>B: Approve worker

    B->>PR: Create Escrow Wallet + Payment Ref
    PR-->>B: Return Escrow Address & Ref
    B-->>F: Send escrow address

    E->>PR: Deposit Fiat
    PR->>PR: Fiat → Crypto conversion
    PR-->>B: Escrow funded notification

    W->>F: Submit milestone work
    F->>B: Forward submission
    B->>AI: Request code verification
    AI-->>B: Verification score

    alt Milestone approved
        B->>PR: Release crypto
        PR->>PR: Crypto → Fiat
        PR->>W: Transfer fiat to bank
    else Rejected
        B->>W: Request fixes
    end
```


## Tech Stack
### Backend

- FastAPI – backend framework

- SQLAlchemy + PostgreSQL – database + ORM

- AsyncSession for high-performance DB operations

- JWT Authentication

- On/Off-Ramp Payment Provider Integration (Transak, Ramp, Circle, etc.)

- Google Gemini AI for milestone verification and proposal scoring

### Frontend

- React 18 + TypeScript

- Vite for fast bundling

- TailwindCSS

- React Context API for state management

- Axios for API calls

```
SmartPayments/
├── backend/
│   ├── main.py
│   ├── routers/
│   ├── schemas/
│   ├── models/
│   ├── crud/
│   ├── services/
│   │   └── payment_onramp.py
│   └── core/
│       ├── security.py
│       └── database.py
├── frontend/
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       └── lib/api.ts
└── README.md
```

## ⚡ Core Features

### Employer Features
- Create job listings with milestones  
- Review and manage applicants  
- Accept or reject applications  
- Initialize escrow (fiat → crypto conversion)  
- Track project and milestone progress  

### Freelancer Features
- Apply for jobs  
- View milestones and payout amounts  
- Submit milestone work  
- Receive payout automatically after milestone approval  

### Payment Features
- Automated **fiat → on-ramp → crypto → escrow → off-ramp → fiat** flow  
- Escrow stored in crypto until milestone verification  
- AI-verified milestone triggers payout automatically  

---

## 🔁 Payment Flow

```
Employer → On-Ramp → Escrow Wallet → AI Verified Milestones → Off-Ramp → Worker
```

### Step-by-step:
1. Employer accepts freelancer application  
2. Frontend generates:
   - `escrow_reference_address`  
   - `payment_reference_id`  
3. Backend stores these identifiers  
4. Employer deposits fiat → On-Ramp converts it to crypto  
5. Escrow wallet holds funds until milestone completion  
6. Worker submits milestone  
7. Google Gemini AI verifies milestone  
8. If approved → backend triggers off-ramp payout  
9. Worker receives fiat in bank account  

---

## API Overview

### Application Acceptance
```
PUT /applications/accept/{application_id}
```


### Save Escrow Details

```
POST /applications/{id}/sign-contract
{
"contract_address": "<escrow_wallet_address>",
"payment_reference": "<unique_payment_reference>",
"employer_account": "<provider_account_id>"
}
```


### Initialize On-Ramp Payment

```
POST /payments/onramp/initiate
```


### Release Payout (Milestone)

```
POST /payments/offramp/release
```


### Submit Milestone

```
POST /milestones/{id}/submit
```


### AI Verification
```
POST /milestones/{id}/verify
```


---

##  Future Roadmap
- UPI Instant Payouts (via off-ramp routing)  
- MPC wallet-based escrow automation  
- Dispute resolution with multi-agent AI  
- Smart escrow dashboard  
