<template>
  <div class="status-panel glass">
    <div class="status-header" @click="isOpen = !isOpen">
      <div class="status-title">
        <Server :size="16" :class="isSuccess ? 'text-success' : 'text-danger'" />
        <span>Status do Sistema</span>
      </div>
      <ChevronDown :size="16" class="transition-transform" :class="{ 'rotate-180': isOpen }" />
    </div>

    <div class="status-body" v-if="isOpen && status">
      <div class="status-grid">
        <div class="stat-item">
          <span class="stat-label">Última Execução</span>
          <span class="stat-value">{{ status.lastRunAtBrazil || 'N/A' }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Duração</span>
          <span class="stat-value">{{ status.durationMs ? (status.durationMs / 1000).toFixed(1) + 's' : 'N/A' }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Coletado</span>
          <span class="stat-value">{{ status.totalCollected || 0 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Após Filtro</span>
          <span class="stat-value">{{ status.totalAfterDedup || 0 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Com Imagem</span>
          <span class="stat-value">{{ status.totalWithImage || 0 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Status IA</span>
          <span class="stat-value capitalize" :class="aiStatusColor">{{ status.aiStatus || 'N/A' }}</span>
        </div>
      </div>

      <div class="errors-section" v-if="status.errors && status.errors.length > 0">
        <div class="error-title">
          <AlertTriangle :size="14" class="text-danger" /> Avisos ({{ status.errors.length }})
        </div>
        <ul class="error-list">
          <li v-for="(err, idx) in status.errors" :key="idx">
            <strong>[{{ err.module }}]</strong> {{ err.message }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Server, ChevronDown, AlertTriangle } from 'lucide-vue-next';

const props = defineProps({
  status: {
    type: Object,
    default: () => null
  }
});

const isOpen = ref(false);

const isSuccess = computed(() => props.status?.status === 'success');
const aiStatusColor = computed(() => {
  if (props.status?.aiStatus === 'success') return 'text-success';
  if (props.status?.aiStatus === 'disabled') return 'text-muted';
  if (props.status?.aiStatus === 'partial') return 'text-warning';
  return 'text-danger';
});
</script>

<style scoped>
.status-panel {
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
  background: rgba(15, 15, 20, 0.6);
  border: 1px solid var(--border-glass);
}

.status-header {
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  user-select: none;
  background: rgba(255, 255, 255, 0.02);
}

.status-header:hover {
  background: rgba(255, 255, 255, 0.05);
}

.status-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
}

.text-success { color: var(--success); }
.text-danger { color: var(--primary); }
.text-warning { color: #f59e0b; }
.text-muted { color: var(--text-muted); }

.transition-transform {
  transition: transform 0.2s ease;
}
.rotate-180 {
  transform: rotate(180deg);
}

.status-body {
  padding: 16px;
  border-top: 1px solid var(--border-glass);
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 0.9rem;
  font-weight: 600;
}

.capitalize {
  text-transform: capitalize;
}

.errors-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--border-glass);
}

.error-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.error-list {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.75rem;
  color: var(--text-muted);
  max-height: 100px;
  overflow-y: auto;
}

.error-list li {
  margin-bottom: 4px;
  padding: 4px;
  background: rgba(230, 0, 18, 0.05);
  border-radius: 4px;
}
</style>
