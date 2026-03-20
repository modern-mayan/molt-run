# Molty's Coastal Run 🦞🏖️

A vertical, tropical, endless-runner beach game built with **Vanilla JavaScript (ES6+)** and **HTML5 Canvas**. Help Molty the lobster scuttle his way through chaotic obstacles on a sunny beach!

## 🎮 How to Play
- **Left / Right Arrow Keys**: Move Molty horizontally across the beach lanes.
- **Space / Up Arrow**: Jump over sandcastles (🏰) and seashells (🐚).
- **Down Arrow**: Duck under low-flying seagulls (🐦).
- **Goal**: Scuttle as far as possible without wiping out!

## 🏗️ Technical Stack
- **Frontend**: Vanilla JavaScript (ES6+), HTML5 Canvas, CSS Grid/Flexbox.
- **Optimizations**: `requestAnimationFrame` for smooth 60fps, Object Pooling for obstacle management.
- **A11y**: ARIA Live Region for screen readers, high-contrast UI.

## 🚀 Deployment
This project is containerized for **Google Cloud Run** using Nginx.

### Local Development
1. Clone the repo: `git clone https://github.com/Avik-Jain/moltys-run`
2. Open `index.html` in any browser.

### Cloud Run Deployment
To deploy this project to Google Cloud Run, run the following command in the root directory:
```bash
gcloud run deploy moltys-coastal-run \
  --source . \
  --project celtic-client-490805-f6 \
  --region us-central1 \
  --allow-unauthenticated
```

## 🌐 Live Demo
The game is deployed to Google Cloud Run and can be accessed at:
**[https://moltys-coastal-run-celtic-client-490805-f6.a.run.app](https://moltys-coastal-run-celtic-client-490805-f6.a.run.app)** 
*(Replace with actual URL once deployment completes)*
