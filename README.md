# 🔐 IAM Security Auditor

An automated AWS IAM security auditing tool that detects over-privileged users, validates risks using the IAM Policy Simulator API, and generates least-privilege remediation recommendations using Google Gemini AI.

## 🌐 Live Demo
[View Live Dashboard](http://iam-auditor-dashboard-jeff.s3-website-us-east-1.amazonaws.com)

## 🎯 Problem Statement
IAM permission rot is a critical security issue in AWS environments. Developers accumulate permissions over time, contractors retain access after projects end, and nobody audits this manually. This tool automates the entire process.

## ✨ Features
- **Automated IAM Scanner** — enumerates all users, roles, and policies
- **Over-Privilege Detection** — detects wildcards, dangerous policies, and permission accumulation
- **Policy Simulator Integration** — validates risks using the AWS IAM Policy Simulator API
- **AI-Powered Remediation** — generates least-privilege policy recommendations using Google Gemini
- **React Dashboard** — visualizes findings with severity color-coding and copy-paste JSON fixes

## 🏗️ Architecture
```
AWS IAM Account
      ↓
iam-enumeration-function    → Scans all users and policies → DynamoDB
      ↓
iam-policy-analyzer         → Detects dangerous patterns → DynamoDB
      ↓
iam-policy-simulator-validator → Confirms risks via Policy Simulator API → DynamoDB
      ↓
iam-remediation-advisor     → Generates AI fixes via Gemini API → DynamoDB
      ↓
React Dashboard (S3 + CloudFront) → Displays all findings visually
```

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Cloud | AWS Lambda, IAM, DynamoDB, S3, API Gateway |
| AI/LLM | Google Gemini 2.5 Flash |
| Backend | Python 3.11 |
| Frontend | React + Tailwind CSS |
| Hosting | AWS S3 Static Website |

## 🚀 Setup Instructions

### Prerequisites
- AWS Account with CLI configured
- Google Gemini API key
- Node.js 18+
- Python 3.11

### 1. Clone the Repository
```bash
git clone https://github.com/YOURUSERNAME/iam-security-auditor.git
cd iam-security-auditor
```

### 2. Set Up AWS Resources
```bash
# Create DynamoDB table
aws dynamodb create-table \
  --table-name iam-audit-findings \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST

# Store Gemini API key
aws secretsmanager create-secret \
  --name iam-auditor/gemini-api-key \
  --secret-string '{"gemini_api_key":"YOUR_KEY_HERE"}'
```

### 3. Deploy Lambda Functions
Deploy each Lambda function from the `/lambdas` folder:
- `iam-enumeration-function`
- `iam-policy-analyzer`
- `iam-policy-simulator-validator`
- `iam-remediation-advisor`
- `iam-audit-api`

### 4. Run a Scan
Trigger the Lambdas in order:
1. `iam-enumeration-function` — scan users
2. `iam-policy-analyzer` — detect issues
3. `iam-policy-simulator-validator` — confirm risks
4. `iam-remediation-advisor` — generate AI fixes

### 5. Deploy Frontend
```bash
cd frontend
npm install
npm run build
aws s3 sync dist/ s3://your-bucket-name --acl public-read
```

## 📊 Sample Findings

| User | Severity | Issues |
|---|---|---|
| DevUser1 | 🔴 CRITICAL | AdministratorAccess + wildcards |
| DataUser1 | 🟠 HIGH | AmazonS3FullAccess + s3:* wildcard |
| iam-auditor-dev | 🔴 CRITICAL | 6 policies + permission accumulation |
| AdminUser1 | 🟢 LOW | Least privilege compliant |

## 🔒 Security Concepts Demonstrated
- **Least Privilege Principle** — users should have only the minimum permissions needed
- **Permission Accumulation** — how over-privileged users are created over time
- **Wildcard Dangers** — why `s3:*` or `*:*` is dangerous
- **Policy Simulation** — validating what a user can actually do

## 👤 Author
Jeff Easow
[GitHub](https://github.com/YOURUSERNAME)