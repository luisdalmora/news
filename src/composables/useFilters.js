import { ref, computed } from 'vue';

export function useFilters(newsRef) {
  const currentFilter = ref('All');
  const typeFilter = ref('');
  const searchQuery = ref('');

  const filterCounts = computed(() => {
    const items = newsRef.value || [];
    
    // Counts ignoring search to show potential
    return {
      'All': items.length,
      'Switch 2': items.filter(n => n.topics?.includes('Switch 2')).length,
      'Switch': items.filter(n => n.topics?.includes('Switch')).length,
      'Pokémon': items.filter(n => n.franchise === 'Pokémon').length,
      'Mario': items.filter(n => n.franchise === 'Mario').length,
      'Zelda': items.filter(n => n.franchise === 'Zelda').length,
      'Rumores': items.filter(n => n.isRumor).length,
      'Brasil': items.filter(n => n.sourceInfo?.country === 'Brasil').length,
    };
  });

  const filteredNews = computed(() => {
    let result = newsRef.value || [];

    // Busca
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase();
      result = result.filter(n => 
        (n.title && n.title.toLowerCase().includes(q)) ||
        (n.translatedTitle && n.translatedTitle.toLowerCase().includes(q)) ||
        (n.summaryPtBr && n.summaryPtBr.toLowerCase().includes(q))
      );
    }

    // Filtros principais
    if (currentFilter.value === 'Switch 2') {
      result = result.filter(n => n.topics?.includes('Switch 2'));
    } else if (currentFilter.value === 'Switch') {
      result = result.filter(n => n.topics?.includes('Switch'));
    } else if (['Pokémon', 'Mario', 'Zelda'].includes(currentFilter.value)) {
      result = result.filter(n => n.franchise === currentFilter.value);
    } else if (currentFilter.value === 'Brasil') {
      result = result.filter(n => n.sourceInfo?.country === 'Brasil');
    }

    // Filtro de Rumor/Tipo
    if (typeFilter.value === 'Rumor') {
      result = result.filter(n => n.isRumor);
    }

    return result;
  });

  const setFilter = (filter) => {
    currentFilter.value = filter;
    typeFilter.value = '';
  };

  const setTypeFilter = (type) => {
    typeFilter.value = type;
    currentFilter.value = 'All';
  };

  return {
    currentFilter,
    typeFilter,
    searchQuery,
    filterCounts,
    filteredNews,
    setFilter,
    setTypeFilter
  };
}
