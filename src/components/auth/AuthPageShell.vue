<template>
  <div class="auth-shell">
    <div class="auth-shell__gradient" aria-hidden="true" />
    <div class="auth-shell__pattern" aria-hidden="true" />

    <div class="auth-shell__deco auth-shell__deco--circle auth-shell__deco--c1" />
    <div class="auth-shell__deco auth-shell__deco--circle auth-shell__deco--c2" />
    <div class="auth-shell__deco auth-shell__deco--diamond auth-shell__deco--d1" />
    <div class="auth-shell__deco auth-shell__deco--diamond auth-shell__deco--d2" />

    <svg class="auth-shell__house" viewBox="0 0 200 180" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        stroke-width="6"
        stroke-linejoin="round"
        d="M100 12L24 78v90h152V78L100 12zM68 168V98h64v70"
      />
    </svg>

    <svg class="auth-shell__bucket" viewBox="0 0 140 160" aria-hidden="true">
      <path fill="#5eb3f0" d="M28 48h84l-8 96H36L28 48z" />
      <path fill="#7ec8f5" d="M32 52h76l-7 88H39L32 52z" />
      <ellipse cx="70" cy="48" rx="44" ry="10" fill="#4a9fe0" />
      <path fill="#fff" d="M52 38c8-18 28-22 40-8l-6 10c-8-10-20-8-26 4l-8-6z" />
      <rect x="58" y="22" width="10" height="28" rx="3" fill="#5eb3f0" transform="rotate(-12 63 36)" />
      <rect x="72" y="18" width="14" height="8" rx="2" fill="#409eff" transform="rotate(-12 79 22)" />
    </svg>

    <svg class="auth-shell__vacuum" viewBox="0 0 160 200" aria-hidden="true">
      <rect x="48" y="120" width="64" height="52" rx="8" fill="#eaf6ff" stroke="#5eb3f0" stroke-width="3" />
      <circle cx="80" cy="146" r="18" fill="#409eff" opacity="0.35" />
      <path
        fill="none"
        stroke="#5eb3f0"
        stroke-width="5"
        stroke-linecap="round"
        d="M80 120c0-40 24-72 56-88"
      />
      <ellipse cx="136" cy="30" rx="14" ry="10" fill="#5eb3f0" />
      <rect x="124" y="34" width="24" height="18" rx="4" fill="#409eff" />
    </svg>

    <div class="auth-shell__floor" aria-hidden="true" />

    <div class="auth-shell__card-wrap">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-shell {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  color: #409eff;
}

.auth-shell__gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(165deg, #d9eefc 0%, #f0f7fd 38%, #ffffff 72%, #e8f4fc 100%);
  z-index: 0;
}

.auth-shell__pattern {
  position: absolute;
  inset: 0;
  opacity: 0.45;
  background-image: radial-gradient(#b8daf5 1px, transparent 1px);
  background-size: 18px 18px;
  z-index: 0;
}

.auth-shell__deco {
  position: absolute;
  z-index: 1;
  pointer-events: none;
}

.auth-shell__deco--circle {
  border-radius: 50%;
  border: 3px solid rgba(64, 158, 255, 0.22);
  background: rgba(255, 255, 255, 0.35);
}

.auth-shell__deco--c1 {
  width: 120px;
  height: 120px;
  top: 10%;
  left: 6%;
}

.auth-shell__deco--c2 {
  width: 72px;
  height: 72px;
  bottom: 22%;
  right: 10%;
}

.auth-shell__deco--diamond {
  width: 48px;
  height: 48px;
  background: rgba(64, 158, 255, 0.12);
  transform: rotate(45deg);
}

.auth-shell__deco--d1 {
  top: 18%;
  right: 18%;
}

.auth-shell__deco--d2 {
  bottom: 32%;
  left: 12%;
}

.auth-shell__house {
  position: absolute;
  left: 50%;
  top: 46%;
  transform: translate(-50%, -50%);
  width: min(52vw, 320px);
  height: auto;
  opacity: 0.22;
  z-index: 1;
  pointer-events: none;
}

.auth-shell__bucket {
  position: absolute;
  left: max(2%, calc(50% - 420px));
  bottom: 14%;
  width: min(22vw, 150px);
  height: auto;
  z-index: 2;
  filter: drop-shadow(0 8px 16px rgba(64, 158, 255, 0.15));
  pointer-events: none;
}

.auth-shell__vacuum {
  position: absolute;
  right: max(2%, calc(50% - 400px));
  bottom: 12%;
  width: min(24vw, 140px);
  height: auto;
  z-index: 2;
  filter: drop-shadow(0 8px 16px rgba(64, 158, 255, 0.12));
  pointer-events: none;
}

.auth-shell__floor {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 11%;
  height: 3px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(64, 158, 255, 0.35) 20%,
    rgba(64, 158, 255, 0.45) 50%,
    rgba(64, 158, 255, 0.35) 80%,
    transparent 100%
  );
  z-index: 1;
  pointer-events: none;
}

.auth-shell__card-wrap {
  position: relative;
  z-index: 10;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
}

@media (max-width: 768px) {
  .auth-shell__bucket,
  .auth-shell__vacuum {
    opacity: 0.55;
    transform: scale(0.85);
  }

  .auth-shell__house {
    opacity: 0.14;
  }
}
</style>
