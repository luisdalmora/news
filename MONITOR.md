# Nintendo Pulse

O site [Nintendo Pulse](https://news-iota-lemon.vercel.app) reúne o catálogo, as notícias e o acompanhamento de versões. A rota /?classico preserva o painel Vue anterior. O relatório de 16/09/2026 em /arquivo.html é um arquivo histórico, sem revalidação das notícias. A seção Histórico inclui também as publicações originais de maio.

## Coleção e privacidade

catalog.js registra títulos, links, origem e endereços de capas da lista pública do perfil Dalmoras importada em 31/12/2026. As 183 entradas foram agrupadas por endereço em 168 fichas. O catálogo é uma fotografia dessa data. Para acrescentar um jogo, adicione um registro com id único, name, url, img e records e ajuste os valores esperados em teste.mjs. As preferências e versões ficam no navegador, vinculadas ao domínio. Limpar os dados locais remove essas marcações. Não há sincronização de progresso entre aparelhos. As capas são carregadas à medida que aparecem e dependem do serviço de origem no primeiro acesso.

## Coleta diária

O fluxo Boletim Nintendo Pulse executa na main diariamente às 10h35 UTC, com possibilidade de atraso na fila. O GitHub Actions instala as dependências, executa node teste.mjs, chama node collect.mjs e grava boletim.json. O deploy da Vercel acompanha a main. O coletor retém até 2.500 notícias dos últimos 90 dias e acrescenta o histórico de versões. Os links das notas de atualização levam ao suporte original. A coleta só reconhece páginas cadastradas em referencias.js e datas compatíveis. Confira o log do passo de coleta para identificar fontes indisponíveis. Nenhum resultado nos feeds não comprova que um jogo esteja atualizado.

A classificação usa título, resumo, apelidos e termos de franquias. A data futura é uma menção na fonte, sujeita a confirmação. A aba Desempenho reúne matérias técnicas. O filtro Todas as fontes amplia o recorte para a coleta geral. A aba Atualizações compara a versão salva de cada plataforma com a publicação oficial correspondente. Favoritos e regras individuais controlam o recorte local, sem alterar a coleta compartilhada.

## Integrações opcionais

Para tradução de notícias novas configure GEMINI_API_KEY como segredo do GitHub Actions. O padrão é de 25 tentativas por execução do coletor. As publicações restantes mantêm o original. A rotina legada da Vercel, separada do boletim, exige CRON_SECRET e armazenamento persistente (STORAGE_DRIVER=vercel-blob e BLOB_READ_WRITE_TOKEN). GEMINI_API_KEY e DISCORD_WEBHOOK_URL são opcionais na Vercel. O Discord depende de notícias elegíveis processadas pela IA. Nunca salve valores secretos no repositório. Não compartilhe o token de atualização manual.

## Verificação

Use Node 22, npm install, node teste.mjs e npm run build. Para testar a coleta com rede use node collect.mjs. O Vite oferece a interface com npm run dev. A API requer o ambiente de funções da Vercel. Após a primeira visita o serviço de cache mantém o aplicativo e capas já consultadas, sujeito ao espaço disponível. As fontes externas e a atualização do feed dependem da rede.

## Atualização 2.1

O perfil público é conferido pela tarefa **Sincronizar jogos do Dalmoras** antes do boletim. A página não aceitou requisições do GitHub Actions, por isso a coleta da lista ocorre separadamente. O script perfil.mjs é opcional para uso local com Playwright e Chromium. O catálogo mantém os links originais e todas as origens repetidas. O total de fichas acompanha a lista verificada.

A aba Versões separa as notas oficiais, o índice Perfectly Nintendo, os códigos internos de atualização do TitleDB e os registros históricos. A pesquisa abrange todo o catálogo. Uma coincidência de nome não garante a edição e a região do usuário. O código interno não identifica a versão comercial e não entra na comparação. Referências de imprensa e do arquivo podem ficar desatualizadas. A tela exibe também a origem efetiva das 18 fontes e o resultado da coleta.

O tradutor local usa o modelo Argos de inglês para português com ajustes de vocabulário brasileiro e mantém o original. O boletim traduz títulos e resumos em inglês. Não é preciso fornecer uma chave Gemini. O segredo DISCORD_WEBHOOK_URL fica no GitHub Actions. A integração envia um teste no primeiro uso e depois até um resumo por dia apenas com artigos da coleção, sem rumores ou repetições do resumo anterior. Não envia se não houver novidades. envios.json registra o último dia e os links usados para impedir duplicidade. Não publicar credenciais ou URLs de webhook.
