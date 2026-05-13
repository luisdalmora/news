export const categoryService = {
  classify(title, summary, sourceInfo) {
    const text = `${title} ${summary}`.toLowerCase();
    
    const classification = {
      category: "Outros",
      topics: [],
      franchise: null,
      platform: "Indefinida",
      contentType: "Notícia",
      impactLevel: "Baixo",
      isRumor: false
    };

    // Platform
    if (text.includes('switch 2') || text.includes('next gen') || text.includes('sucessor')) {
      classification.platform = "Nintendo Switch 2";
      classification.topics.push("Switch 2");
    } else if (text.includes('switch')) {
      classification.platform = "Nintendo Switch";
      classification.topics.push("Switch");
    }

    // Franchise / Category
    if (text.includes('pokemon') || text.includes('pokémon')) {
      classification.category = "Pokémon";
      classification.franchise = "Pokémon";
      classification.topics.push("Pokémon");
    } else if (text.includes('mario') || text.includes('luigi') || text.includes('peach') || text.includes('bowser')) {
      classification.category = "Nintendo";
      classification.franchise = "Mario";
      classification.topics.push("Mario");
    } else if (text.includes('zelda') || text.includes('link') || text.includes('hyrule')) {
      classification.category = "Nintendo";
      classification.franchise = "Zelda";
      classification.topics.push("Zelda");
    } else if (text.includes('donkey kong')) {
      classification.category = "Nintendo";
      classification.franchise = "Donkey Kong";
    } else if (text.includes('kirby')) {
      classification.category = "Nintendo";
      classification.franchise = "Kirby";
    } else if (sourceInfo?.category === 'Nintendo' || text.includes('nintendo')) {
      classification.category = "Nintendo";
    }

    // Tipo de Conteúdo
    if (text.includes('rumor') || text.includes('leak') || text.includes('vazamento')) {
      classification.contentType = "Rumor";
      classification.isRumor = true;
      classification.topics.push("Rumor");
      
      // REGRA: Se for rumor mas não tiver nada de nintendo/switch/franquias, rebaixar ou remover
      if (classification.category === "Outros" && !classification.platform.includes('Switch')) {
        classification.category = "Lixo"; // Marca para ser ignorado depois
      }
    } else if (text.includes('review') || text.includes('análise')) {
      classification.contentType = "Review";
    } else if (text.includes('update') || text.includes('atualização') || text.includes('patch')) {
      classification.contentType = "Atualização";
    } else if (text.includes('trailer') || text.includes('teaser')) {
      classification.contentType = "Trailer";
    } else if (text.includes('nintendo direct') || text.includes('evento')) {
      classification.contentType = "Evento";
    }

    // Impact Level
    if (
      classification.platform === "Nintendo Switch 2" || 
      text.includes('nintendo direct') || 
      sourceInfo?.type === 'official' ||
      (classification.contentType === "Rumor" && classification.franchise)
    ) {
      classification.impactLevel = "Alto";
    } else if (classification.franchise || classification.contentType === "Trailer") {
      classification.impactLevel = "Médio";
    }

    return classification;
  }
};
