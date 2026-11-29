/* ==========================================================================
   DIVINA PELE — CONTEÚDO EDITÁVEL (fonte única de dados do site)
   Nada foi inventado: campos vazios simplesmente não aparecem no site.
   ========================================================================== */
window.DP_CONTENT = {

  /* ---------------- CONTATOS ---------------- */
  contato: {
    whatsapp: "5548988097020",          // só dígitos: país + DDD + número
    whatsappExibicao: "(48) 98809-7020",
    instagram: "draleticiasebem",       // sem @
    site: "https://draleticiasebem.com"
  },

  /* ---------------- ENDEREÇO (a confirmar) ----------------
     Preencha quando confirmado; enquanto vazio, nada aparece. */
  endereco: {
    linha: "",        // Ex.: "Rua X, 123 — Sala 4 — Bairro"
    cidade: "",       // Ex.: "Cidade/SC"
    cep: "",
    referencia: "",   // opcional. Ex.: "Edifício X, 2º andar"
    horario: "",      // opcional. Ex.: "Segunda a sexta, 9h às 19h"
    mapa: "",         // link "Como chegar" do Google Maps (Compartilhar → Copiar link)
    mapaEmbed: ""     // opcional: endereço do mapa incorporado (Compartilhar → Incorporar um mapa → só o valor de src="...")
  },

  /* ---------------- MENSAGENS DE WHATSAPP POR ORIGEM ---------------- */
  mensagens: {
    hero: "Olá! Vim pelo site da Divina Pele e gostaria de agendar uma avaliação com a Dra. Letícia Sebem.",
    doutora: "Olá, Dra. Letícia! Conheci seu trabalho pelo site e gostaria de agendar uma avaliação.",
    tratamento: "Olá! Gostaria de saber mais sobre {item} e agendar uma avaliação.",
    experiencia: "Olá! Vi os espaços da Divina Pele pelo site e gostaria de agendar uma avaliação.",
    resultados: "Olá! Vi o resultado de {item} no site e gostaria de agendar uma avaliação.",
    cursos: "Olá! Gostaria de receber informações sobre os cursos da Dra. Letícia Sebem.",
    curso: "Olá! Gostaria de informações sobre o curso {item} da Dra. Letícia Sebem.",
    local: "Olá! Vi o endereço da Divina Pele no site e gostaria de agendar uma avaliação.",
    final: "Olá! Quero agendar minha avaliação na Divina Pele.",
    flutuante: "Olá! Vim pelo site da Divina Pele e gostaria de mais informações."
  },

  /* ---------------- PROCEDIMENTOS ----------------
     A lista poderá ser ampliada. Campos: nome, subtitulo, resumo, detalhes[], imagem (base sem
     extensão gera versões responsivas; ou caminho completo do arquivo), w, h, alt. */
  tratamentos: [
    {
      nome: "Full Face",
      subtitulo: "Harmonização e reestruturação facial.",
      item: "Full Face (harmonização facial)",
      resumo: "Planejamento facial individualizado que busca recuperar a harmonia e a sustentação do rosto, trabalhando pontos estratégicos de suporte, projeção e refinamento, respeitando as características naturais de cada paciente.",
      detalhes: [],
      imagem: "assets/img/sala-tratamento", w: 941, h: 1672,
      alt: "Sala de procedimentos da Divina Pele."
    },
    {
      nome: "Preenchimento Labial",
      subtitulo: "Definição de contorno, volume e equilíbrio dos lábios.",
      item: "preenchimento labial",
      resumo: "Procedimento estético voltado à valorização dos lábios, buscando melhorar o contorno, a definição e o volume, respeitando a harmonia facial e as características individuais de cada paciente.",
      detalhes: [],
      imagem: "assets/img/dra-leticia-sebem", w: 1443, h: 1090,
      posicao: "44% 18%",   // enquadramento da foto (mantém o rosto visível em recortes verticais)
      alt: "Dra. Letícia Sebem no consultório da Divina Pele."
    }
  ],

  /* ---------------- CURSOS (a levantar) ----------------
     Modelo:
     { nome: "", publico: "", modalidade: "Presencial" | "Online" | "Híbrido",
       descricao: "", duracao: "", proximaTurma: "", link: "" }
     - link (opcional): página de inscrição; sem link, o botão abre o WhatsApp sobre o curso.
     Vazio = seção editorial sem nomes de cursos. */
  cursos: [],

  /* ---------------- DEPOIMENTOS (sem autorização ainda) ----------------
     Modelo:
     { texto: "", autor: "", tipo: "Paciente" | "Aluna", procedimento: "", autorizado: true }
     - Só aparece se "autorizado: true" (autorização da pessoa para publicar texto e nome).
     - autor pode ser só o primeiro nome ou iniciais, conforme a autorização.
     Sem depoimentos autorizados = seção oculta. */
  depoimentos: [],

  /* ---------------- RESULTADOS (antes e depois) ----------------
     Somente fotos reais e autorizadas. "antes" e "depois" devem ter o mesmo
     enquadramento; "original" é o registro completo do caso (exibido ao ampliar). */
  resultados: [
    {
      procedimento: "Full Face",
      item: "Full Face",
      profissional: "Dra. Letícia Sebem",
      descricao: "Planejamento facial individualizado, com pontos estratégicos de suporte, projeção e refinamento para recuperar a harmonia e a sustentação do rosto — respeitando as características naturais da paciente.",
      antes: "assets/resultados/full-face-antes.jpg",
      depois: "assets/resultados/full-face-depois.jpg",
      original: "assets/resultados/full-face-antes-depois.png",
      w: 536, h: 1000,
      altAntes: "Perfil esquerdo da paciente antes do Full Face.",
      altDepois: "Perfil esquerdo da mesma paciente depois do Full Face."
    }
  ]
};
