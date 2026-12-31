# Rocha Mármores e Interiores — LP v0.7

Landing page estática responsiva, preparada para hospedagem no GitHub Pages. Não requer instalação de dependências nem build. Abra `index.html` ou execute `python -m http.server 8000` nesta pasta para desenvolvimento local.

## Alterações da versão 0.2

- Cozinha 3D reconstruída com arestas bisotadas, painéis e frentes de gavetas individuais, ilha com painel ripado, cuba, metais, bancos acolchoados, eletrodomésticos e acessórios. Mapas de textura (cor, normais e rugosidade quando disponíveis), ambiente de reflexo, sombreamento e iluminação de LED e pendentes.
- Seleção inicial: quartzito e carvalho; 12 combinações continuam disponíveis.
- Favicon redondo com transparência externa, símbolo ampliado, logotipo com subtítulo legível e dimensões proporcionais no rodapé.
- Ícones sociais, Instagram na seção de contato, rotas do Google Maps de ambas as unidades e títulos maiores.
- Galeria com imagens oficiais em melhor resolução quando disponíveis. Duas fotografias originais continuam com a resolução publicada pela empresa, para não inventar detalhes de projetos reais.

## Organização

- `index.html`: conteúdo, navegação, SEO inicial, FAQ, galeria e contatos.
- `assets/css/style.css`: interface responsiva e identidade visual.
- `assets/js/app.js`: menu, contatos, filtros, modal das imagens e combinação do orçamento.
- `assets/js/studio.js`: ambiente 3D, controles de câmera, iluminação e materiais.
- `assets/materials/`: mapas PBR e amostras conceituais, otimizados em WebP.
- `assets/js/texture-data.js`: cópia embutida das texturas para compatibilidade ao abrir o HTML localmente. Após editar as texturas, execute `node tools/embed-textures.mjs` para regenerar o arquivo.
- `assets/img/`: logotipos e fotografias publicadas no site oficial, amostras de pedras.
- `assets/fonts/`: fontes Manrope e Playfair Display hospedadas localmente, licenças SIL OFL.
- `assets/vendor/`: Three.js r160 e licença MIT.
- `assets/icons/`: símbolos das redes sociais (Simple Icons; marcas permanecem de seus titulares).

## Materiais, créditos e fontes

As texturas constituem amostras conceituais de visualização; não representam chapas ou acabamentos disponíveis no estoque da Rocha.

- Mármore: [ambientCG Marble021](https://ambientcg.com/a/Marble021), CC0.
- Granito: [ambientCG Granite007A](https://ambientcg.com/a/Granite007A), CC0.
- Carvalho: [Poly Haven Oak Veneer 01](https://polyhaven.com/a/oak_veneer_01), CC0.
- Nogueira: [Poly Haven Walnut Veneer](https://polyhaven.com/a/walnut_veneer), CC0.
- Areia: [Poly Haven White Oak Veneer](https://polyhaven.com/a/white_oak_veneer), CC0, amostra de madeira clara.
- Quartzito e lâmina ultracompacta: texturas conceituais originais geradas para este projeto.
- Ícones: [Simple Icons](https://simpleicons.org/), CC0 (marcas sujeitas aos direitos de seus titulares).
- Perfil: https://www.instagram.com/rochamarmoreseinteriores/
- Contatos: https://linktr.ee/MarmoreseInteriores
- Página anterior (conteúdo e imagens): https://rochamarmores.com.br/
- Marcelândia: https://maps.app.goo.gl/nPrEuaBNaa7fFhjc6
- Sinop: endereço de referência publicado no site anterior, Av. Sen. Jonas Pinheiro. Botão de rota utiliza a pesquisa pelo nome da empresa; confirmar a localização exata com o cliente antes de publicar.

## Publicação

Copie o conteúdo para a raiz do repositório. No GitHub, Settings > Pages > Deploy from a branch > main > /(root). Depois da aprovação do cliente, configure o domínio oficial e o DNS. Não foi realizado deploy nem alteração de DNS.

## Próximas validações

- Aprovação do layout, identidade e textos.
- Confirmação da unidade de Sinop e do acervo de projetos.
- Teste de WebGL em aparelhos reais; fallback fotográfico para dispositivos incompatíveis.
- Ajustar metadados sociais, sitemap, domínio e analytics após homologação.

## Versão 0.3 — refinamento e publicação

- Cuba 3D com abertura na bancada, paredes arredondadas, fundo rebaixado e ralo modelado. Decoração com vasos ocos de cerâmica, fruteira e folhas com geometria curvada, nervuras e textura.
- Acabamento Areia mais claro, com Off-white como quarta opção (16 combinações). As cores são referências conceituais, não catálogo oficial de laminados.
- Dez projetos no portfólio; rolagem horizontal com setas, contador, toque, teclado e filtros. Fundo com mármore sutil.
- Quatro novas imagens retiradas do perfil oficial, sem reconstrução artificial dos projetos:
  - [Cozinha contemporânea](https://www.instagram.com/rochamarmoreseinteriores/p/DcRhqIqoP3W/)
  - [Adega e espaço gourmet](https://www.instagram.com/rochamarmoreseinteriores/p/Db_iOw9ICCG/)
  - [Lavabo em mármore Guatemala](https://www.instagram.com/rochamarmoreseinteriores/p/DbsqfO4DMCK/)
  - [Closet planejado](https://www.instagram.com/rochamarmoreseinteriores/p/DbobBzyoHq4/)
- Imagens em WebP, dimensões explícitas e carregamento tardio fora da primeira tela. Three.js e as texturas só são carregados quando a experiência 3D se aproxima da área visível; em HTTP/HTTPS as texturas externas são carregadas diretamente, sem duplicação base64. O arquivo embutido continua disponível para abrir localmente.
- SEO técnico: canonical, descrição, Open Graph, Twitter Card, JSON-LD (organização, duas unidades e serviços), sitemap.xml, robots.txt e página 404.

### Publicar a v0.3 com GitHub Actions

1. Crie um repositório e coloque todo o conteúdo deste ZIP na raiz da branch **main**, incluindo a pasta oculta `.github` e o arquivo `.nojekyll`.
2. Em Settings > Pages > Build and deployment, escolha **GitHub Actions** (substitui a instrução de deploy por branch das versões anteriores).
3. Abra Actions e execute o workflow **Validação e publicação no GitHub Pages** manualmente, se necessário. A cada push em main, o workflow valida o projeto e publica o conteúdo estático.
4. Faça a homologação no endereço temporário do Pages. O domínio canônico da página é **https://rochamarmores.com.br/**, utilizado pelo site anterior. Se o cliente escolher outro domínio, substitua a URL em index.html, robots.txt, sitemap.xml, 404.html e no validador.
5. Depois da aprovação, configure o domínio personalizado em Settings > Pages e verifique a propriedade e os registros DNS segundo a documentação oficial. Preserve todos os registros que não estejam relacionados à hospedagem do site. Ative Enforce HTTPS assim que a opção estiver disponível.
6. No Google Search Console, valide a propriedade e envie `https://rochamarmores.com.br/sitemap.xml`; inspecione a URL inicial. Revise a ficha das duas unidades no Google Business Profile. Confirme especialmente endereço completo e pin de Sinop antes de anunciar a nova página.
7. Utilize PageSpeed Insights na URL publicada para medir desktop/mobile e o teste de resultados avançados do Google para verificar os dados estruturados. Não há pontuação de desempenho medida em produção nesta versão.

Antes de enviar um commit, execute `node tools/verify-site.mjs` (Node.js 24 recomendado). Não é necessário instalar pacotes. O workflow de PR valida sem publicar. A ação de deploy depende da configuração do repositório.

Documentação: [GitHub Pages, configuração de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Google, dados estruturados de empresas locais](https://developers.google.com/search/docs/appearance/structured-data/local-business?hl=pt-BR).

## Versão 0.4 — ajustes de apresentação

- Textura de mármore do portfólio mais visível; as quatro publicações recentes do Instagram aparecem primeiro.
- Navegação por setas com animação contínua de 620 ms e curva de suavização, sem interferência do encaixe automático; toque e preferência por movimento reduzido mantidos.
- Favicon utiliza diretamente o símbolo R do cabeçalho, sem o círculo da versão anterior.
- Câmera inicial e botão de restaurar a visão equivalem a três cliques em aproximar (distância 9,7), mantendo a possibilidade de afastar e girar.
- Misturador da pia com conexão física de metal entre a alavanca e o corpo da torneira.
- Dois botões por unidade: traçar rota e abrir a empresa no Google Maps. Para Sinop foi localizado o identificador de lugar ChIJsaXwCKyBp5MRyQnHnT9iDpQ; Marcelândia utiliza o link fornecido pelo cliente.

## Versão 0.5 — apresentação e interface responsiva

- Textura exclusiva de veios finos em carvão, translúcida sobre marfim, distribuída pela seção de portfólio.
- Galeria infinita: avanço automático a cada ~4,65 s (3,4 s de pausa e 1,25 s de transição), uma imagem por vez. Setas manuais, pausa/reprodução, filtros, toque e ampliação da foto permanecem disponíveis. A reprodução para ao focar com teclado, ao passar o cursor pela galeria e ao abrir uma imagem, e respeita a preferência por movimento reduzido. Interações manuais aguardam aproximadamente 11 s antes da retomada automática.
- Ícones lineares de rota e localização, controles de toque e mapas responsivos.
- Testes em navegador Chromium: desktop e larguras de 320, 390, 430 e 768 px. Verificado o layout dos iframes por substituição de conteúdo externo durante o teste; mapas reais dependem da disponibilização do Google Maps no navegador.

## Versão 0.6 — transições e acessibilidade

- A galeria passa a animar o trilho com transformações da Web Animations API, processadas pelo compositor, em desktop e mobile. A rolagem nativa permanece disponível para gestos horizontais. O cursor sobre as imagens e a rolagem vertical não bloqueiam mais a reprodução.
- Reprodução automática ativa por padrão, respeitando a preferência do sistema por movimento reduzido. O botão de play/pausa foi removido; a caixa discreta "Movimento automático" permite desativar a reprodução quando necessário. As setas, os filtros e o loop infinito foram mantidos.
- Rodapé: removida a seta do crédito de desenvolvimento.
- Acessibilidade: contraste do subtítulo "Do primeiro contato à instalação" aumentado de 4,44:1 (#906023 sobre #EEE8DF) para 5,49:1 (#80521D sobre #EEE8DF). O texto secundário da mesma seção também recebeu a cor de contraste reforçado.
- Diálogos e controles do menu e do visualizador 3D receberam melhorias de identificação, instruções de teclado e alvos de toque. As cópias visuais de projetos do loop não aparecem duplicadas na navegação por teclado.

### Validação local de acessibilidade
Lighthouse 12.8.2, Chromium 131, categoria Accessibility:
- Mobile (v0.5): 96/100, falha `color-contrast` no subtítulo da seção de processo.
- Mobile (v0.6): 100/100.
- Desktop (v0.6): 100/100.

Os mapas externos foram bloqueados durante essa auditoria local. O axe-core (regras WCAG 2 A/AA, WCAG 2.1 A/AA e boas práticas) não apontou violações na página após revelar as seções ou no modal de foto. Testes funcionais em larguras de 1440 e 390 px confirmaram a animação intermediária, o loop, as setas, os filtros, a abertura da imagem e ausência de erros JS; a preferência de movimento reduzido também foi verificada. A nota em produção deve ser medida novamente no PageSpeed Insights após publicar o código.

## Versão 0.7 — carrossel com deslocamento contínuo

- Movimento automático ativo por padrão, sem caixa de seleção ou botão de play.
- Translação animada da faixa de fotografias, sem salto por rolagem nativa, com repetição circular e setas para navegação manual.
- Início em aproximadamente 400 ms após a galeria entrar na área visível; transição automática de 1,15 s entre projetos.
- O contador de projetos permite pausar e retomar a apresentação sem controles adicionais visíveis. Respeita a preferência de movimento reduzido e pausa para navegação por teclado.
- Verificação em Chromium: posições intermediárias e deslocamento geométrico confirmados em 1440 px e 390 px, incluindo navegação, repetição circular, filtros, modal, abertura local e movimento reduzido.
- Lighthouse 12.8.2 local: acessibilidade 100/100 no mobile e desktop. O mapa externo foi isolado durante a auditoria; repetir PageSpeed Insights na URL de produção após publicação.
