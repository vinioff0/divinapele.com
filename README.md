# Divina Pele · Dra. Letícia Sebem

Site institucional da **Divina Pele**, clínica de estética da Dra. Letícia Sebem: uma experiência de rolagem com motion design, comparador antes/depois e agendamento pelo WhatsApp.

🌐 https://draleticiasebem.com

## Tecnologia

Site estático, sem build: HTML + CSS + JavaScript.

- [GSAP 3.12.5](https://gsap.com) + ScrollTrigger: animações e cenas ligadas à rolagem
- [Lenis 1.1.13](https://github.com/darkroomengineering/lenis): rolagem suave (somente mouse/trackpad)
- Fontes: Cormorant Garamond + Manrope (Google Fonts)

Bibliotecas carregadas por CDN, com versão fixa. Respeita `prefers-reduced-motion`.

## Estrutura

```
index.html                 estrutura e conteúdo semântico
assets/css/main.css        direção de arte (tokens, seções, responsivo, movimento)
assets/js/content.js       ← TODOS os dados editáveis (contatos, endereço, tratamentos, cursos, depoimentos, resultados)
assets/js/app.js           renderização do conteúdo, WhatsApp, navegação, menu
assets/js/before-after.js  componente BeforeAfterSlider (comparador antes/depois)
assets/js/motion.js        sistema de animação (data-reveal, data-split, data-speed, data-zoom)
assets/img/                fotos da clínica otimizadas (inteira + 760px)
assets/resultados/         fotos de resultados reais e autorizadas
robots.txt · sitemap.xml
```

## Como editar o conteúdo

Tudo fica em `assets/js/content.js`. Campo vazio = não aparece no site.

- **Endereço:** preencha `endereco.linha`, `cidade`, `cep` e `mapa` (link do Google Maps).
- **Novo tratamento:** acrescente um item em `tratamentos`.
- **Cursos:** acrescente itens em `cursos` (nome, público, modalidade, descrição, duração).
- **Depoimentos:** só reais e autorizados, em `depoimentos`.
- **Novo caso antes/depois:** coloque as duas fotos (mesmo enquadramento) em `assets/resultados/` e acrescente um item em `resultados`.

## Rodar localmente

Qualquer servidor estático serve. Exemplos:

```bash
npx serve .
# ou
python -m http.server 4600
```

Abra http://localhost:4600

## Publicar

Basta enviar os arquivos para qualquer hospedagem estática (GitHub Pages, Vercel, Netlify, cPanel).
No **GitHub Pages**: Settings → Pages → Branch `main` / pasta raiz.

---

© Divina Pele · Dra. Letícia Sebem. Fotografias de resultados publicadas com autorização da paciente; não reutilizar.
