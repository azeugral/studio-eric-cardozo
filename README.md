# Eric Cardozo — landing page

Site estático de página única para o estúdio de tatuagem do Eric Cardozo
(neo-oriental e blackwork, São Paulo).

HTML, CSS e JavaScript puros. Sem build, sem framework, sem dependências:
o que está no repositório é exatamente o que vai para o ar.

## Rodar localmente

Abrir o `index.html` direto no navegador funciona para uma olhada rápida, mas
o ideal é servir por HTTP, senão as fontes locais e o vídeo podem ser bloqueados
por CORS dependendo do navegador.

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`. Com Node, `npx serve` faz o mesmo.

## Publicar

Qualquer hospedagem de arquivo estático serve. Suba a raiz do repositório.

**GitHub Pages:** em Settings > Pages, escolha a branch e a pasta `/ (root)`.
O `.nojekyll` já está no repositório para o Jekyll não interferir nos assets.

**Netlify ou Vercel:** importe o repositório e deixe o comando de build vazio,
com o diretório de publicação na raiz.

## Estrutura

```
index.html            página inteira, incluindo o SVG dos ícones e da marca
gallery.json          manifesto das peças (categoria, título e dimensões)
assets/
  css/style.css       tokens, layout e animações
  css/fonts.css       @font-face das fontes locais
  js/main.js          carrossel, filtros, visualizador, FAQ, menu
  fonts/              Kaisei Tokumin e Geist (só o subset latino é baixado)
  img/work/           40 peças, cada uma em versão de grade e ampliada
  img/eric.webp       foto do artista
  img/estudio.webp    ambiente do estúdio
  img/og.jpg          imagem de compartilhamento (WhatsApp, Instagram)
  img/favicon.svg     ícone da aba
  video/desenho.*     vídeo vertical do hero (webm, mp4 e poster)
```

## Antes de publicar

Cinco pontos dependem de informação que só o Eric tem. Todos estão marcados no
`index.html` com o comentário `<!-- CONFIRMAR -->`, é só buscar por essa palavra.

1. **Sinal** (FAQ). O texto atual diz que o sinal reserva a data e é abatido do
   valor final. Falta o valor ou percentual e a política de remarcação.
2. **Duração das sessões** (FAQ). Hoje está genérico. Se houver uma faixa real
   (por exemplo, 4 a 6 horas), ela converte melhor do que a resposta vaga.
3. **Endereço** (seção Local). Está escrito que o endereço completo é enviado com
   a confirmação da data, que é como estúdio privado costuma operar. Se puder
   divulgar ao menos o bairro, vale a pena: ajuda muito na busca local.
4. **Dias e horários de atendimento** (seção Local).
5. **Domínio.** As tags `canonical` e `og:url` no topo do `index.html` estão com
   `https://ericcardozo.com.br/`. Troque pelo domínio real antes de publicar,
   senão o compartilhamento no WhatsApp aponta para o lugar errado.

O WhatsApp (`5511912439614`) e o Instagram (`@ericardozoo`) já estão ligados. O
botão do WhatsApp abre a conversa com a mensagem "Oi Eric! Vim pelo site e
queria um orçamento." já preenchida.

## Onde mexer no que

**Cores, tipografia e espaçamento** ficam nas variáveis no topo do `style.css`,
no bloco `:root`. Mudar `--vermilion` troca o acento da página inteira.

**Peças do portfólio.** Cada peça é um `<button class="slide">` dentro de
`#track` no `index.html`, com dois atributos que importam: `data-cat` define em
qual filtro ela aparece (`neo`, `black`, `sketch` ou `fine`) e `data-title` é a
legenda que aparece no hover e no visualizador. Para trocar as imagens, mantenha
o padrão de nomes: `work-NN.webp` para o carrossel e `work-NN-full.webp` para o
visualizador ampliado.

**Estilos.** Os quatro blocos da seção `#estilos` têm `data-style`, que precisa
bater com o `data-style` da imagem correspondente em `#styleStage` e com o
`data-goto` do link "ver peças".

**FAQ.** Cada item é um `<button class="faq__q">` seguido de uma `<div
class="faq__a">`. A altura é animada por JavaScript, então não adicione altura
fixa no CSS.

## Decisões que valem saber antes de mexer

**Tema escuro travado.** A página inteira é escura por coerência com blackwork.
Não há modo claro, e as cores estão calibradas para esse fundo: todas as
combinações de texto passam em contraste WCAG AA. Se clarear `--bone-dim`
ou escurecer os fundos, vale reconferir.

**O hero muda de forma conforme a tela.** O vídeo é vertical (9:16), então no
desktop ele ocupa uma coluna alta à direita e o texto fica à esquerda, costurados
por um gradiente. Abaixo de 900px não há espaço para duas colunas: o vídeo passa
a ocupar o fundo inteiro e o gradiente vira de cima para baixo.

**O véu sobre o vídeo é calibrado pelo quadro mais claro, não pelo mais escuro.**
O papel do caderno é quase branco e o vídeo troca de quadro o tempo todo, então
o gradiente fica praticamente sólido na faixa onde o texto se apoia. Se
suavizá-lo, o texto pode passar em contraste num quadro e falhar no seguinte.

**Tipografia.** O display é Kaisei Tokumin, uma mincho (serifa japonesa): o
contraste entre haste grossa e serifa fina remete a pincel de nanquim sem cair
na caricatura de "fonte oriental". O corpo segue em Geist, uma sans neutra, e é
esse par que impede a página de parecer forçada.

**Cuidado com `line-height` nos títulos.** Esta mincho tem cedilha e til
generosos. Abaixo de 1.14 o "ç" de "traço" começa a ser cortado, e no `.rise`
(a animação de entrada, que usa `overflow: hidden`) o corte é visível. Por isso
o `.rise` carrega `padding-bottom` com margem negativa compensando: abre espaço
para o descendente sem alterar o ritmo entre as linhas.

**Animações desligam sozinhas** quando o visitante tem "reduzir movimento"
ativado no sistema. Ao adicionar movimento novo, mantenha esse comportamento.

**Nada de listener de scroll na janela.** As animações de entrada usam
`IntersectionObserver` e o progresso do carrossel escuta o scroll do próprio
trilho. É o que mantém a rolagem fluida no celular.

**A marca** é um torii dentro de um quadrado, referência ao ⛩️ que o Eric usa na
bio do Instagram. Está em SVG dentro do `index.html` (busque por `i-mark`) e em
`assets/img/favicon.svg`. Se mudar um, mude o outro.

## Verificações feitas

- Contraste WCAG AA em todas as combinações de texto, incluindo o texto
  sobre o vídeo do hero medido no quadro mais claro
- Sem rolagem horizontal em 390px, 768px, 1024px, 1280px e 1440px
- Menu em uma única linha até 960px, hambúrguer abaixo disso
- LCP de 464ms no desktop, CLS praticamente zero
- Primeira carga em torno de 1,9MB (o vídeo do hero é 1MB), demais peças em
  carregamento preguiçoso
- Nenhum erro de JavaScript no console
- Navegação por teclado no menu, no carrossel, no FAQ e no visualizador
