<template>
  <div class="app-layout">
    <!-- LEFT SIDEBAR -->
    <aside class="sidebar-left">
      <div class="brand">
        <div class="brand-logo"><Gamepad2 class="text-white" :size="20"/></div>
        <div class="brand-text">
          <h1>Nintendo Pulse</h1>
          <span>Premium OS</span>
        </div>
      </div>
      
      <nav class="nav-menu">
        <button class="nav-item" :class="{active: currentFilter === 'All' && !typeFilter}" @click="setFilter('All')">
          <LayoutDashboard :size="18" /> Todos <span class="count">{{ filterCounts['All'] }}</span>
        </button>
        <button class="nav-item" :class="{active: currentFilter === 'Switch 2'}" @click="setFilter('Switch 2')">
          <Gamepad2 :size="18" /> Switch 2 <span class="count" v-if="filterCounts['Switch 2']">{{ filterCounts['Switch 2'] }}</span>
        </button>
        <button class="nav-item" :class="{active: currentFilter === 'Switch'}" @click="setFilter('Switch')">
          <Gamepad2 :size="18" /> Switch <span class="count" v-if="filterCounts['Switch']">{{ filterCounts['Switch'] }}</span>
        </button>
        <button class="nav-item" :class="{active: currentFilter === 'Pokémon'}" @click="setFilter('Pokémon')">
          <Activity :size="18" /> Pokémon <span class="count" v-if="filterCounts['Pokémon']">{{ filterCounts['Pokémon'] }}</span>
        </button>
        <button class="nav-item" :class="{active: currentFilter === 'Mario'}" @click="setFilter('Mario')">
          <Rocket :size="18" /> Mario <span class="count" v-if="filterCounts['Mario']">{{ filterCounts['Mario'] }}</span>
        </button>
        <button class="nav-item" :class="{active: currentFilter === 'Zelda'}" @click="setFilter('Zelda')">
          <Flame :size="18" /> Zelda <span class="count" v-if="filterCounts['Zelda']">{{ filterCounts['Zelda'] }}</span>
        </button>
        <button class="nav-item" :class="{active: currentFilter === 'Brasil'}" @click="setFilter('Brasil')">
          <MapPin :size="18" /> Brasil <span class="count" v-if="filterCounts['Brasil']">{{ filterCounts['Brasil'] }}</span>
        </button>
        <button class="nav-item rumor" :class="{active: typeFilter === 'Rumor'}" @click="setTypeFilter('Rumor')">
          <MessageCircle :size="18" /> Rumores <span class="count" v-if="filterCounts['Rumores']">{{ filterCounts['Rumores'] }}</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <a href="https://github.com/luisdalmora/Noticias" target="_blank" class="footer-link">
          <Github :size="16" /> v1.0 Serverless
        </a>
      </div>
    </aside>

    <!-- MAIN CONTENT -->
    <main class="main-content">
      <!-- TOPBAR -->
      <header class="topbar">
        <div class="search-container glass">
          <Search :size="18" class="text-muted" />
          <input type="text" placeholder="Buscar no Nintendo Pulse..." v-model="searchQuery" />
        </div>
        
        <div class="topbar-right">
          <div class="status-widget">
            <span class="status-dot" :class="{'bg-danger pulse': error}"></span>
            <div class="status-text">
              <span class="status-main">{{ error ? 'Erro na API' : 'Atualizado' }}</span>
              <span class="status-sub" v-if="!error">{{ lastUpdated }}</span>
            </div>
          </div>
          
          <button class="btn-refresh button-primary" @click="forceUpdate" :disabled="isProcessing">
            <RefreshCw :size="16" :class="{'spin': loading || isProcessing}" /> 
            {{ isProcessing ? 'Processando...' : 'Forçar Atualização' }}
          </button>
        </div>
      </header>

      <!-- CONTENT SCROLL AREA (Internal Scroll) -->
      <div class="content-scroll">
        
        <!-- Status Panel -->
        <StatusPanel :status="systemStatus" v-if="systemStatus && !loading" />

        <!-- Error State -->
        <div v-if="error" class="empty-state glass">
          <AlertTriangle :size="48" class="text-danger mb-4"/>
          <h3>Erro ao carregar notícias</h3>
          <p class="text-muted">{{ error }}</p>
          <button class="btn mt-4" @click="fetchData">Tentar Novamente</button>
        </div>

        <!-- Loading Skeletons -->
        <div v-else-if="loading" class="pulse-dashboard">
          <div class="top-row">
            <div class="hero-container">
              <SkeletonNewsCard class="hero-card" />
            </div>
            <div class="destaques-container">
              <SkeletonNewsCard v-for="i in 4" :key="i" class="compact" />
            </div>
          </div>
          <div class="feed-container">
            <SkeletonNewsCard v-for="i in 6" :key="i" />
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredNews.length === 0" class="empty-state glass">
          <SearchX :size="48" class="text-muted mb-4"/>
          <h3>Nenhuma notícia encontrada</h3>
          <p class="text-muted">Tente ajustar seus filtros ou termos de busca.</p>
        </div>

        <!-- Data Dashboard -->
        <div v-else class="pulse-dashboard">
          <!-- TOP ROW: Hero + Destaques -->
          <div class="top-row" v-if="heroNews">
            <div class="hero-container">
              <NewsCard :news="heroNews" :isHighlight="true" class="hero-card" />
            </div>
            <div class="destaques-container" v-if="destaquesNews.length > 0">
              <NewsCard v-for="item in destaquesNews" :key="item.id" :news="item" :isCompact="true" />
            </div>
          </div>

          <!-- BOTTOM ROW: Feed -->
          <div class="feed-container" v-if="feedNews.length > 0">
            <NewsCard v-for="item in feedNews" :key="item.id" :news="item" />
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { format } from 'date-fns';
import { 
  Gamepad2, LayoutDashboard, Activity, Rocket, Flame, MapPin, Github, AlertTriangle,
  MessageCircle, Search, RefreshCw, SearchX
} from 'lucide-vue-next';
import NewsCard from './components/NewsCard.vue';
import SkeletonNewsCard from './components/SkeletonNewsCard.vue';
import StatusPanel from './components/StatusPanel.vue';
import { fetchLatestNews, forceProcessNews } from './services/api';
import { useFilters } from './composables/useFilters';

const rawNews = ref([]);
const systemStatus = ref(null);
const loading = ref(true);
const isProcessing = ref(false);
const error = ref(null);
const lastUpdated = ref(format(new Date(), 'HH:mm aa'));

const { 
  currentFilter, typeFilter, searchQuery, filterCounts, filteredNews, 
  setFilter, setTypeFilter 
} = useFilters(rawNews);

const fetchData = async () => {
  loading.value = true;
  error.value = null;
  const result = await fetchLatestNews();
  
  if (result.success) {
    rawNews.value = result.items || [];
    systemStatus.value = result.status;
    lastUpdated.value = format(new Date(), 'HH:mm aa');
  } else {
    error.value = result.error;
    systemStatus.value = result.status; // Pode ter status mesmo com erro
  }
  loading.value = false;
};

const forceUpdate = async () => {
  if (isProcessing.value) return;
  const token = prompt("Insira o CRON_SECRET para forçar a atualização manual:");
  if (!token) return;

  isProcessing.value = true;
  try {
    await forceProcessNews(token);
    await fetchData();
  } catch (err) {
    alert(err.message);
  } finally {
    isProcessing.value = false;
  }
};

onMounted(fetchData);

// Paginação local da view (Dashboard style)
const dashboardView = computed(() => filteredNews.value.slice(0, 15));
const heroNews = computed(() => dashboardView.value[0] || null);
const destaquesNews = computed(() => dashboardView.value.slice(1, 5));
const feedNews = computed(() => dashboardView.value.slice(5, 15));

</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: var(--bg-main);
}

/* SIDEBAR */
.sidebar-left {
  width: 250px;
  min-width: 250px;
  background: rgba(7, 7, 10, 0.95);
  border-right: 1px solid var(--border-glass);
  display: flex;
  flex-direction: column;
  padding: 24px 20px;
  z-index: 20;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 40px;
  padding-left: 8px;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 15px rgba(230, 0, 18, 0.4);
}

.brand-text h1 {
  font-size: 1.1rem;
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
  letter-spacing: -0.5px;
}

.brand-text span {
  font-size: 0.7rem;
  color: var(--primary);
  font-weight: 600;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-grow: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: var(--font-inter);
  font-size: 0.95rem;
  font-weight: 500;
  padding: 10px 16px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.03);
  color: var(--text-main);
}

.nav-item.active {
  background: linear-gradient(90deg, rgba(230, 0, 18, 0.15), rgba(255, 51, 68, 0.05));
  color: var(--primary);
  border: 1px solid rgba(230, 0, 18, 0.3);
}

.nav-item.rumor.active {
  background: linear-gradient(90deg, rgba(245, 158, 11, 0.15), transparent);
  color: #f59e0b;
  border-color: rgba(245, 158, 11, 0.3);
}

.count {
  margin-left: auto;
  font-size: 0.7rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid var(--border-glass);
}

.footer-link {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 0.8rem;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-link:hover {
  color: var(--text-main);
}

/* MAIN CONTENT */
.main-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: radial-gradient(circle at top right, rgba(230, 0, 18, 0.03) 0%, transparent 50%);
}

.topbar {
  height: 70px;
  min-height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid var(--border-glass);
}

.search-container {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 10px;
  width: 350px;
}

.search-container input {
  background: transparent;
  border: none;
  color: white;
  margin-left: 10px;
  flex-grow: 1;
  outline: none;
  font-family: var(--font-inter);
  font-size: 0.9rem;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.status-widget {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-text {
  display: flex;
  flex-direction: column;
}

.status-main { font-size: 0.85rem; font-weight: 600; }
.status-sub { font-size: 0.75rem; color: var(--text-muted); }

.status-dot {
  width: 8px;
  height: 8px;
  background: var(--success);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--success);
}
.status-dot.bg-danger {
  background: var(--primary);
  box-shadow: 0 0 10px var(--primary);
}

.btn-refresh {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn {
  background: rgba(255,255,255,0.1);
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}

.spin { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }

.content-scroll {
  flex-grow: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
}

/* PULSE DASHBOARD GRID */
.pulse-dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.top-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  min-height: 380px;
}

.hero-container { height: 100%; }
.hero-card { height: 100%; }

.destaques-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

.feed-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.empty-state {
  text-align: center;
  padding: 60px;
  border-radius: 16px;
  margin: auto;
}

/* MOBILE RESPONSIVE */
@media (max-width: 1024px) {
  .top-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .app-layout {
    flex-direction: column;
  }
  
  .sidebar-left {
    width: 100%;
    min-width: 100%;
    height: auto;
    padding: 16px;
    border-right: none;
    border-bottom: 1px solid var(--border-glass);
  }

  .nav-menu {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 8px;
  }
  
  .nav-item {
    white-space: nowrap;
  }
  
  .search-container {
    width: 200px;
  }
}
</style>
