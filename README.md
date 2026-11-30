# FrictionFlux: Cybernetic Behavioral Operating System

FrictionFlux is a high-performance behavioral engineering platform designed to bridge the gap between quantified self-tracking and real-time intervention. It treats the human nervous system as a cybernetic loop, tracking **Energy**, **Volatility**, and **Momentum** to predict and prevent relapses.

![FrictionFlux Header](docs/screenshots/header.png)

## 🧬 Core Philosophy

Most habit trackers are passive logs. FrictionFlux is a **predictive intervention engine**. 

- **Neuro-State Tracking**: Move beyond "completed/not completed" habits. Track how every action affects your nervous system's capacity.
- **COM-B Diagnostics**: Utilize the Capability, Opportunity, Motivation, and Behavior framework to diagnose why habits fail.
- **The BrainOrb**: A reactive visual core that reflects your emotional state through neural pulse frequency and visual fidelity.

## 🏗️ Architecture

FrictionFlux is built for reliability and real-time feedback:

- **Frontend**: React Native + Expo (Router)
- **State**: Zustand + MMKV (Local Persistence)
- **Engine**: Pure logic layer for neuro-state calculations
- **Sync**: Supabase (Cloud Sync with offline-first support)
- **AI**: OpenAI/Anthropic integration for behavioral context awareness

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Expo Go or Development Build
- Supabase Account

### Setup

1. **Clone & Install**
   ```bash
   git clone https://github.com/your-repo/frictionflux.git
   cd frictionflux
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file (see `.env.example`):
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=your_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key
   OPENAI_API_KEY=your_key
   ```

3. **Run Development Server**
   ```bash
   npx expo start
   ```

## 🗺️ Roadmap

- [x] **v0.5**: Core neuro-state engine & habit logging.
- [ ] **v0.8**: Advanced analytics layer (Trigger window prediction).
- [ ] **v1.0**: Multi-device cloud sync & community benchmarks.
- [ ] **v1.5**: Bio-feedback integration (Apple Health/Google Fit).

## 📄 License

MIT © FrictionFlux Team
