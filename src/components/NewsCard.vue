<template>
  <article class="news-card glass-card" :class="{ highlight: isHighlight, compact: isCompact }">
    <div class="card-image-wrapper">
      <img v-if="imageUrl" :src="imageUrl" :alt="displayTitle" class="card-image" loading="lazy" />
      <div v-else class="card-image-placeholder">
        <Gamepad2 :size="48" class="text-muted" />
      </div>
      
      <!-- Badges Superiores -->
      <div class="badges-top">
        <span v-if="news.impactLevel === 'Alto'" class="badge badge-impact pulse">
          <Flame :size="12" /> Alto Impacto
        </span>
        <span v-if="news.isRumor" class="badge badge-rumor">
          <MessageCircle :size="12" /> Rumor
        </span>
      </div>

      <!-- Selos de Origem da Imagem e IA na base da imagem -->
      <div class="badges-bottom">
        <span class="badge-mini" :class="imageTypeClass" :title="'Imagem: ' + news.imageCredit">
          <ImageIcon :size="10" /> {{ imageLabel }}
        </span>
        <span class="badge-mini" :class="aiStatusClass" :title="'Curadoria IA: ' + news.aiStatus">
          <Bot :size="10" /> {{ aiLabel }}
        </span>
      </div>
    </div>
    
    <div class="card-content">
      <div class="card-meta">
        <span class="source-name">
          <img v-if="sourceIcon" :src="sourceIcon" class="source-icon" />
          {{ news.sourceInfo?.name || 'Desconhecida' }}
        </span>
        <span class="time-ago">{{ timeAgo }}</span>
      </div>
      
      <div class="card-header">
        <h3 class="card-title" :title="displayTitle">{{ displayTitle }}</h3>
      </div>
      
      <div class="card-summary" v-if="!isCompact">
        <p>{{ displaySummary }}</p>
      </div>
      
      <div class="card-footer">
        <div class="tags">
          <span v-if="news.franchise" class="tag">{{ news.franchise }}</span>
        </div>
        
        <div class="card-actions">
          <button @click="copyLink" class="action-btn" title="Copiar Link">
            <Link2 :size="16" />
          </button>
          <a :href="news.link" target="_blank" rel="noopener noreferrer" class="action-btn primary" title="Ler Fonte">
            <ExternalLink :size="16" />
          </a>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Gamepad2, Flame, MessageCircle, ExternalLink, Link2, 
  Image as ImageIcon, Bot
} from 'lucide-vue-next';

const props = defineProps({
  news: {
    type: Object,
    required: true
  },
  isHighlight: {
    type: Boolean,
    default: false
  },
  isCompact: {
    type: Boolean,
    default: false
  }
});

// Lógica de exibição priorizando dados enriquecidos pela IA
const displayTitle = computed(() => props.news.translatedTitle || props.news.title);
const displaySummary = computed(() => props.news.summaryPtBr || props.news.summary);
const imageUrl = computed(() => props.news.imageUrl);

const timeAgo = computed(() => {
  try {
    return formatDistanceToNow(new Date(props.news.pubDate), { addSuffix: true, locale: ptBR });
  } catch (e) {
    return 'Recentemente';
  }
});

const sourceIcon = computed(() => {
  try {
    const url = new URL(props.news.sourceInfo?.url || props.news.link);
    return `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=32`;
  } catch {
    return null;
  }
});

const copyLink = () => {
  navigator.clipboard.writeText(props.news.link);
  // Opcional: mostrar toast
};

// Selos de Imagem
const imageTypeClass = computed(() => {
  if (props.news.imageType === 'real') return 'bg-success';
  if (props.news.imageType === 'og') return 'bg-info';
  return 'bg-warning'; // Fallback
});

const imageLabel = computed(() => {
  if (props.news.imageType === 'real') return 'Real';
  if (props.news.imageType === 'og') return 'Fonte';
  return 'Ilustrativa';
});

// Selos IA
const aiStatusClass = computed(() => {
  if (props.news.aiStatus === 'success') return 'bg-success';
  if (props.news.aiStatus === 'disabled') return 'bg-muted';
  return 'bg-warning';
});

const aiLabel = computed(() => {
  if (props.news.aiStatus === 'success') return 'IA Ativa';
  if (props.news.aiStatus === 'disabled') return 'S/ IA';
  return 'IA Erro';
});

</script>

<style scoped>
.news-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg-card);
  border: 1px solid var(--border-glass);
  transition: all 0.3s ease;
}

.news-card:hover {
  transform: translateY(-4px);
  border-color: rgba(230, 0, 18, 0.4);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.card-image-wrapper {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
  background: var(--bg-hover);
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.news-card:hover .card-image {
  transform: scale(1.05);
}

.card-image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(45deg, var(--bg-main), var(--bg-card));
}

.badges-top {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 8px;
  z-index: 2;
}

.badges-bottom {
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  gap: 6px;
  z-index: 2;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  backdrop-filter: blur(4px);
}

.badge-mini {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 600;
  color: white;
  background: rgba(0,0,0,0.7);
  border: 1px solid rgba(255,255,255,0.1);
}

.bg-success { border-bottom: 2px solid var(--success); }
.bg-warning { border-bottom: 2px solid #f59e0b; }
.bg-info { border-bottom: 2px solid #3b82f6; }
.bg-muted { border-bottom: 2px solid var(--text-muted); }

.badge-impact {
  background: linear-gradient(90deg, var(--primary), var(--secondary));
  color: white;
  box-shadow: 0 2px 10px rgba(230, 0, 18, 0.4);
}

.badge-rumor {
  background: rgba(245, 158, 11, 0.9);
  color: #fff;
}

.pulse {
  animation: gentle-pulse 2s infinite;
}

@keyframes gentle-pulse {
  0% { box-shadow: 0 0 0 0 rgba(230, 0, 18, 0.4); }
  70% { box-shadow: 0 0 0 6px rgba(230, 0, 18, 0); }
  100% { box-shadow: 0 0 0 0 rgba(230, 0, 18, 0); }
}

.card-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.source-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: var(--text-main);
}

.source-icon {
  width: 14px;
  height: 14px;
  border-radius: 2px;
}

.card-title {
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.3;
  margin: 0 0 10px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-summary p {
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--text-muted);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  margin-top: auto;
  padding-top: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tags {
  display: flex;
  gap: 6px;
}

.tag {
  font-size: 0.7rem;
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  color: var(--text-muted);
}

.card-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-main);
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.action-btn.primary {
  background: rgba(230, 0, 18, 0.1);
  color: var(--primary);
}

.action-btn.primary:hover {
  background: var(--primary);
  color: white;
}

/* Modificadores */
.news-card.highlight {
  grid-row: span 2;
}

.news-card.highlight .card-image-wrapper {
  height: 280px;
}

.news-card.highlight .card-title {
  font-size: 1.4rem;
  -webkit-line-clamp: 3;
}

.news-card.highlight .card-summary p {
  font-size: 0.95rem;
  -webkit-line-clamp: 4;
}

.news-card.compact {
  flex-direction: row;
  height: 100px;
}

.news-card.compact .card-image-wrapper {
  width: 120px;
  height: 100%;
  min-width: 120px;
}

.news-card.compact .card-content {
  padding: 12px;
}

.news-card.compact .card-meta {
  margin-bottom: 4px;
}

.news-card.compact .card-title {
  font-size: 0.9rem;
  -webkit-line-clamp: 2;
  margin-bottom: 0;
}

.news-card.compact .card-footer {
  display: none;
}
</style>
