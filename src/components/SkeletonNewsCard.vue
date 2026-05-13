<template>
  <div class="news-card skeleton glass-card">
    <div class="card-image-wrapper">
      <div class="skeleton-image"></div>
      <div class="skeleton-badge"></div>
    </div>
    
    <div class="card-content">
      <div class="card-meta">
        <div class="skeleton-text small w-24"></div>
        <div class="skeleton-text small w-16"></div>
      </div>
      
      <div class="card-header">
        <div class="skeleton-text title w-full"></div>
        <div class="skeleton-text title w-3/4"></div>
      </div>
      
      <div class="card-summary">
        <div class="skeleton-text w-full"></div>
        <div class="skeleton-text w-5/6"></div>
        <div class="skeleton-text w-4/6"></div>
      </div>
      
      <div class="card-footer">
        <div class="skeleton-text small w-20"></div>
        <div class="card-actions">
          <div class="skeleton-icon"></div>
          <div class="skeleton-icon"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-image {
  width: 100%;
  height: 100%;
  background: var(--bg-hover);
  animation: pulse 1.5s infinite ease-in-out;
}

.skeleton-text {
  height: 14px;
  background: var(--bg-hover);
  border-radius: 4px;
  margin-bottom: 8px;
  animation: pulse 1.5s infinite ease-in-out;
}

.skeleton-text.title {
  height: 20px;
  margin-bottom: 12px;
}

.skeleton-text.small {
  height: 12px;
}

.skeleton-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 60px;
  height: 24px;
  border-radius: 6px;
  background: var(--bg-hover);
  animation: pulse 1.5s infinite ease-in-out;
}

.skeleton-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--bg-hover);
  animation: pulse 1.5s infinite ease-in-out;
}

.w-full { width: 100%; }
.w-3\/4 { width: 75%; }
.w-5\/6 { width: 83%; }
.w-4\/6 { width: 66%; }
.w-24 { width: 96px; }
.w-16 { width: 64px; }
.w-20 { width: 80px; }

@keyframes pulse {
  0% { opacity: 0.6; }
  50% { opacity: 0.3; }
  100% { opacity: 0.6; }
}
</style>
