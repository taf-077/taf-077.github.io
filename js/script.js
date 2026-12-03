// =========================================================
// CONFIGURAÇÕES
// =========================================================
var semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var celular = window.innerWidth < 800;
var email = "mat.fsantos07@gmail.com";

// Avisa o CSS que o JavaScript está funcionando
document.documentElement.classList.add("js");
// A abertura com contador só aparece no início, e uma vez por visita
var temIntro = document.getElementById("intro") != null;
var introJaVista = false;
try {
  if (sessionStorage.getItem("introVista") == "sim") {
    introJaVista = true;
  }
} catch (erro) {}
var mostrarIntro = temIntro && semAnimacao == false && introJaVista == false;
if (mostrarIntro) {
  document.body.classList.add("carregando");
}

// Cortina entre as páginas: abre assim que a página carrega
var transicao = document.getElementById("transicao");
requestAnimationFrame(function () {
  transicao.classList.add("aberta");
});
window.addEventListener("pageshow", function () {
  transicao.classList.add("aberta");
});

// =========================================================
// 1. AURORA EM CANVAS
// =========================================================
var canvas = document.getElementById("aurora");
var ctx = canvas.getContext("2d");

var escala = 8;      // 1 pixel do canvas = 8 pixels da tela
if (celular) {
  escala = 10;
}

var largura = 0;
var altura = 0;

function ajustarAurora() {
  largura = Math.ceil(window.innerWidth / escala);
  altura = Math.ceil(window.innerHeight / escala);
  canvas.width = largura;
  canvas.height = altura;
}
ajustarAurora();

var faixas = [
  { cor: 155, posicao: 0.30, onda: 0.07, frequencia: 0.0025, velocidade: 0.00035, forca: 1.0 },
  { cor: 270, posicao: 0.40, onda: 0.05, frequencia: 0.0032, velocidade: 0.00025, forca: 0.75 },
  { cor: 195, posicao: 0.20, onda: 0.06, frequencia: 0.0019, velocidade: 0.00045, forca: 0.6 }
];

var mouseX = 0.5;
var mouseY = 0.5;
var alvoX = 0.5;
var alvoY = 0.5;

function desenharAurora(tempo) {
  ctx.clearRect(0, 0, largura, altura);
  ctx.globalCompositeOperation = "lighter";

  mouseX = mouseX + (alvoX - mouseX) * 0.04;
  mouseY = mouseY + (alvoY - mouseY) * 0.04;

  var giroCor = Math.sin(tempo * 0.00006) * 25;

  for (var f = 0; f < faixas.length; f++) {
    var faixa = faixas[f];
    ctx.fillStyle = "hsl(" + (faixa.cor + giroCor) + ", 100%, 62%)";

    for (var x = 0; x < largura; x++) {
      var xTela = x * escala;

      var onda1 = Math.sin(xTela * faixa.frequencia + tempo * faixa.velocidade);
      var onda2 = Math.sin(xTela * faixa.frequencia * 2.7 - tempo * faixa.velocidade * 1.6);
      var y = faixa.posicao + onda1 * faixa.onda + onda2 * faixa.onda * 0.35;
      y = y + (mouseY - 0.5) * 0.06;
      y = y * altura;

      var brilho = 0.5 + 0.5 * Math.sin(xTela * 0.012 + tempo * 0.0011 + f * 2);
      brilho = brilho * brilho;

      var distancia = Math.abs(x / largura - mouseX);
      if (distancia < 0.25) {
        brilho = brilho + (0.25 - distancia) * 1.6;
      }

      var alturaRaio = altura * (0.12 + 0.16 * brilho);

      ctx.globalAlpha = 0.065 * brilho * faixa.forca;
      for (var camada = 1; camada <= 4; camada++) {
        var h = alturaRaio * camada / 4;
        ctx.fillRect(x, y - h, 1, h);
      }

      ctx.globalAlpha = 0.45 * brilho * faixa.forca;
      ctx.fillRect(x, y - 2, 1, 3);
    }
  }

  ctx.globalAlpha = 1;
}

var ultimoQuadro = 0;

function animar(tempo) {
  if (tempo - ultimoQuadro > 33) {
    ultimoQuadro = tempo;
    desenharAurora(tempo);
    if (valeVisivel) {
      desenharReflexo(tempo);
    }
  }
  requestAnimationFrame(animar);
}

if (semAnimacao) {
  desenharAurora(0);
} else {
  requestAnimationFrame(animar);
}

// =========================================================
// 2. MONTANHAS
// Cada camada é uma cordilheira gerada por "deslocamento do
// ponto médio": parte de uma linha e vai quebrando ao meio,
// subindo ou descendo cada ponto um pouco. Depois pinta a
// rocha com luz e sombra, coloca neve nos picos, neblina nos
// vales e pinheiros na frente.
// =========================================================
var telasMontanha = document.querySelectorAll(".camada-montanha");

var SUBIDA_VALE = 0.70;  // quanto o vale sobe até o fim da página
var MARGEM_LONGE = 0.10; // onde fica a outra margem do lago (dentro do vale)
var FIM_LAGO = 0.50;     // onde o lago termina
var CHAO = 0.47;         // onde começa o chão de perto

// Da mais longe (0) para a mais perto (3)
var camadasMontanha = [
  { nivel: 0.22, tamanho: 0.27, rugosidade: 0.56, cor: [32, 48, 78], neve: 0.42, nevoa: [44, 70, 98], forcaNevoa: 0.6,  brilhoBorda: 0.4,  arvores: 0,   semente: 13, subida: 0.10 },
  { nivel: 0.14, tamanho: 0.2,  rugosidade: 0.55, cor: [18, 29, 50], neve: 0.58, nevoa: [28, 48, 72], forcaNevoa: 0.55, brilhoBorda: 0.28, arvores: 0,   semente: 41, subida: 0.17 },
  { nivel: 0.07, tamanho: 0.12, rugosidade: 0.5,  cor: [9, 15, 28],  neve: 0,    nevoa: [16, 30, 46], forcaNevoa: 0.5,  brilhoBorda: 0.14, arvores: 0.6, semente: 77, subida: 0.26 },
  { nivel: 0.0,  tamanho: 0.07, rugosidade: 0.45, cor: [3, 6, 12],   neve: 0,    nevoa: [6, 12, 20],  forcaNevoa: 0.15, brilhoBorda: 0.08, arvores: 1,   semente: 97, subida: 0.36 }
];

// Número aleatório que sempre sai igual para a mesma semente
var semente = 1;
function aleatorio() {
  semente = (semente * 9301 + 49297) % 233280;
  return semente / 233280;
}

// Gera o perfil da cordilheira (valores de 0 a 1)
function gerarPerfil(quantidade, rugosidade) {
  var alturas = [];
  for (var i = 0; i < quantidade; i++) {
    alturas.push(0);
  }
  alturas[0] = aleatorio();
  alturas[quantidade - 1] = aleatorio();

  var passo = quantidade - 1;
  var deslocamento = 1;

  while (passo > 1) {
    var metade = passo / 2;
    for (var i = metade; i < quantidade - 1; i = i + passo) {
      var media = (alturas[i - metade] + alturas[i + metade]) / 2;
      alturas[i] = media + (aleatorio() * 2 - 1) * deslocamento;
    }
    deslocamento = deslocamento * rugosidade;
    passo = metade;
  }

  // Deixa tudo entre 0 e 1
  var menor = alturas[0];
  var maior = alturas[0];
  for (var i = 0; i < quantidade; i++) {
    if (alturas[i] < menor) { menor = alturas[i]; }
    if (alturas[i] > maior) { maior = alturas[i]; }
  }
  for (var i = 0; i < quantidade; i++) {
    alturas[i] = (alturas[i] - menor) / (maior - menor);
  }
  return alturas;
}

// Pega a altura do perfil em qualquer ponto (misturando vizinhos)
function alturaNoPonto(perfil, posicao) {
  var ultimo = perfil.length - 1;
  var p = posicao * ultimo;
  if (p < 0) { p = 0; }
  if (p > ultimo) { p = ultimo; }
  var i = Math.floor(p);
  if (i >= ultimo) { return perfil[ultimo]; }
  var resto = p - i;
  return perfil[i] * (1 - resto) + perfil[i + 1] * resto;
}

function limitar(valor, minimo, maximo) {
  if (valor < minimo) { return minimo; }
  if (valor > maximo) { return maximo; }
  return valor;
}

function corTexto(r, g, b) {
  return "rgb(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(b) + ")";
}

// Pinheiro: tronco fino + vários andares de galhos caídos
function desenharPinheiro(c, x, chao, alturaArvore) {
  c.fillRect(x - 0.8, chao - alturaArvore * 0.14, 1.6, alturaArvore * 0.14 + 3);
  var andares = 7;
  for (var k = 0; k < andares; k++) {
    var y = chao - alturaArvore * 0.08 - k * (alturaArvore * 0.8 / andares);
    var larguraAndar = alturaArvore * 0.44 * (1 - k / andares) + 1;
    var ponta = y - alturaArvore * 0.24;
    c.beginPath();
    c.moveTo(x - larguraAndar / 2, y + 1);
    c.quadraticCurveTo(x - larguraAndar * 0.15, y - alturaArvore * 0.04, x, ponta);
    c.quadraticCurveTo(x + larguraAndar * 0.15, y - alturaArvore * 0.04, x + larguraAndar / 2, y + 1);
    c.closePath();
    c.fill();
  }
}

function rgba(cor, alfa) {
  return "rgba(" + Math.round(cor[0]) + "," + Math.round(cor[1]) + "," + Math.round(cor[2]) + "," + alfa + ")";
}

function desenharCamada(numero) {
  var tela = telasMontanha[numero];
  var cfg = camadasMontanha[numero];
  var c = tela.getContext("2d");

  var L = Math.ceil(tela.clientWidth);
  var A = Math.ceil(tela.clientHeight);
  tela.width = L;
  tela.height = A;
  c.clearRect(0, 0, L, A);

  var referencia = window.innerHeight;
  if (window.innerWidth * 0.9 < referencia) {
    referencia = window.innerWidth * 0.9;
  }

  semente = cfg.semente;
  var perfil = gerarPerfil(2049, cfg.rugosidade);
  var perfilNeve = gerarPerfil(129, 0.5);

  var base = A - cfg.nivel * referencia;
  var tamanho = cfg.tamanho * referencia;

  // No fim da página, a base desta montanha deve parar na margem do lago
  var baseNaTela = window.innerHeight - cfg.nivel * referencia;
  var margemNoFim = window.innerHeight * (1 - SUBIDA_VALE + MARGEM_LONGE);
  var destino = margemNoFim + (numero + 1) * window.innerHeight * 0.012;
  cfg.subidaPx = limitar(baseNaTela - destino, 0, window.innerHeight * 0.62);

  // Guarda a altura, o topo e a luz de cada coluna
  var alturas = [];
  var topos = [];
  var luzes = [];
  var topoMaisAlto = A;
  var janela = 25; // distância usada para medir a inclinação (maior = mais suave)

  for (var x = 0; x <= L; x++) {
    var h = alturaNoPonto(perfil, x / L);
    var topo = base - h * tamanho;
    var hAntes = alturaNoPonto(perfil, (x - janela) / L);
    var hDepois = alturaNoPonto(perfil, (x + janela) / L);
    var inclinacao = (hDepois - hAntes) * tamanho / (janela * 2);

    alturas.push(h);
    topos.push(topo);
    luzes.push(limitar(inclinacao * 1.3, -1, 1));
    if (topo < topoMaisAlto) { topoMaisAlto = topo; }
  }

  // 1) Faixa de neblina atrás desta camada (fica na frente das mais longe)
  if (numero > 0) {
    var alturaFaixa = tamanho * 1.1;
    var faixa = c.createLinearGradient(0, base - alturaFaixa, 0, base);
    faixa.addColorStop(0, rgba(cfg.nevoa, 0));
    faixa.addColorStop(0.65, rgba(cfg.nevoa, 0.3));
    faixa.addColorStop(1, rgba(cfg.nevoa, 0));
    c.fillStyle = faixa;
    c.fillRect(0, base - alturaFaixa, L, alturaFaixa);
  }

  // 2) Silhueta da montanha com degradê (mais clara em cima)
  c.beginPath();
  c.moveTo(0, A);
  for (var x = 0; x <= L; x++) {
    c.lineTo(x, topos[x]);
  }
  c.lineTo(L, A);
  c.closePath();
  var corpo = c.createLinearGradient(0, topoMaisAlto, 0, A);
  corpo.addColorStop(0, rgba([cfg.cor[0] * 1.2, cfg.cor[1] * 1.2, cfg.cor[2] * 1.2], 1));
  corpo.addColorStop(1, rgba([cfg.cor[0] * 0.5, cfg.cor[1] * 0.5, cfg.cor[2] * 0.5], 1));
  c.fillStyle = corpo;
  c.fill();

  // A partir daqui, tudo é pintado só dentro da montanha
  c.globalCompositeOperation = "source-atop";

  // 3) Encosta iluminada pela aurora e encosta na sombra
  for (var x = 0; x < L; x++) {
    var luz = luzes[x];
    var alturaLuz = tamanho * 0.9;
    if (luz > 0) {
      var claro = c.createLinearGradient(0, topos[x], 0, topos[x] + alturaLuz);
      claro.addColorStop(0, "rgba(150, 210, 235, " + luz * 0.1 + ")");
      claro.addColorStop(1, "rgba(150, 210, 235, 0)");
      c.fillStyle = claro;
    } else {
      c.fillStyle = "rgba(0, 0, 0, " + (-luz) * 0.3 + ")";
    }
    c.fillRect(x, topos[x], 1, alturaLuz);
  }

  // 4) Neve nos picos
  if (cfg.neve > 0) {
    for (var x = 0; x < L; x++) {
      var linhaNeve = cfg.neve + (alturaNoPonto(perfilNeve, x / L) - 0.5) * 0.3;
      if (alturas[x] > linhaNeve) {
        var fimNeve = base - linhaNeve * tamanho;
        var brilho = limitar(0.5 + luzes[x] * 0.3, 0.2, 0.85);
        var corNeve = [42 + brilho * 125, 58 + brilho * 140, 84 + brilho * 135];

        var neve = c.createLinearGradient(0, topos[x], 0, fimNeve + 18);
        neve.addColorStop(0, rgba(corNeve, 0.82));
        neve.addColorStop(0.75, rgba(corNeve, 0.55));
        neve.addColorStop(1, rgba(corNeve, 0));
        c.fillStyle = neve;
        c.fillRect(x, topos[x], 1, fimNeve - topos[x] + 18);
      }
    }
  }

  // 5) Sulcos diagonais descendo pelas encostas (dá textura de rocha)
  if (numero < 3) {
    var totalSulcos = Math.floor(L / (10 + numero * 6));
    for (var k = 0; k < totalSulcos; k++) {
      var xs = aleatorio() * L;
      var coluna = Math.floor(xs);
      var ys = topos[coluna] + 2;

      // Desce para o lado onde a encosta cai
      var direcao = 1;
      if (luzes[coluna] > 0) {
        direcao = -1;
      }

      var comprimento = (0.15 + aleatorio() * 0.55) * tamanho;
      if (aleatorio() < 0.7) {
        c.strokeStyle = "rgba(4, 8, 18, " + (0.18 + aleatorio() * 0.25) + ")";
      } else {
        c.strokeStyle = "rgba(170, 205, 225, " + (0.06 + aleatorio() * 0.1) + ")";
      }
      c.lineWidth = 0.6 + aleatorio() * 1.2;

      c.beginPath();
      c.moveTo(xs, ys);
      var passos = 10;
      for (var p = 0; p < passos; p++) {
        xs = xs + direcao * (0.3 + aleatorio() * 0.9) * (comprimento / passos);
        ys = ys + comprimento / passos;
        c.lineTo(xs, ys);
      }
      c.stroke();
    }
  }

  // 6) Contorno brilhando com a luz da aurora (por dentro da montanha)
  c.beginPath();
  c.moveTo(0, topos[0]);
  for (var x = 1; x <= L; x++) {
    c.lineTo(x, topos[x]);
  }
  c.strokeStyle = "rgba(110, 255, 205, " + cfg.brilhoBorda * 0.3 + ")";
  c.lineWidth = 10;
  c.stroke();
  c.strokeStyle = "rgba(150, 255, 220, " + cfg.brilhoBorda + ")";
  c.lineWidth = 1.5;
  c.stroke();

  // 7) Pinheiros (por cima do contorno)
  c.globalCompositeOperation = "source-over";
  if (cfg.arvores > 0) {
    c.fillStyle = rgba([cfg.cor[0] * 0.75, cfg.cor[1] * 0.75, cfg.cor[2] * 0.75], 1);
    var escalaArvore = referencia / 900;
    var x = 0;
    while (x < L) {
      var coluna = Math.floor(x);
      var chao = topos[coluna] + 4;
      var alturaArvore = (14 + aleatorio() * 44) * escalaArvore * cfg.arvores;
      desenharPinheiro(c, x, chao, alturaArvore);

      // Às vezes deixa uma clareira, às vezes as árvores ficam juntinhas
      if (aleatorio() < 0.06) {
        x = x + 30 * escalaArvore;
      } else {
        x = x + (3 + aleatorio() * 8) * escalaArvore * cfg.arvores + 2;
      }
    }
  }

  // 8) Neblina subindo dos vales (pinta só por cima do que já existe)
  c.globalCompositeOperation = "source-atop";
  var nevoa = c.createLinearGradient(0, topoMaisAlto, 0, A);
  nevoa.addColorStop(0, rgba(cfg.nevoa, 0));
  nevoa.addColorStop(0.55, rgba(cfg.nevoa, cfg.forcaNevoa * 0.3));
  nevoa.addColorStop(1, rgba(cfg.nevoa, cfg.forcaNevoa));
  c.fillStyle = nevoa;
  c.fillRect(0, 0, L, A);
  c.globalCompositeOperation = "source-over";
}

// =========================================================
// 2b. O VALE: lago congelado, margem com neve, pedras,
//     pinheiros grandes e uma cabana com a janela acesa
// =========================================================
var vale = document.getElementById("vale");
var lua = document.getElementById("lua");
var telaVale = document.getElementById("telaVale");
var telaReflexo = document.getElementById("reflexo");
var ctxReflexo = telaReflexo.getContext("2d");
var fumaca = document.getElementById("fumaca");
var valeVisivel = false;

var linhasReflexo = 0;

function ajustarReflexo() {
  telaReflexo.width = largura;
  linhasReflexo = Math.ceil(window.innerHeight * (FIM_LAGO - MARGEM_LONGE) / escala);
  telaReflexo.height = linhasReflexo;
}

// Copia a aurora de cabeça para baixo, linha por linha, com ondinhas
function desenharReflexo(tempo) {
  ctxReflexo.clearRect(0, 0, largura, linhasReflexo);
  var origem = Math.floor(altura * 0.6);
  for (var linha = 0; linha < linhasReflexo; linha++) {
    var fonte = origem - Math.floor(linha * origem / linhasReflexo);
    if (fonte < 0) { fonte = 0; }
    var ondinha = Math.sin(linha * 0.55 + tempo * 0.002) * (0.4 + linha * 0.05);
    ctxReflexo.globalAlpha = 0.75 - (linha / linhasReflexo) * 0.45;
    ctxReflexo.drawImage(canvas, 0, fonte, largura, 1, ondinha, linha, largura, 1);
  }
  ctxReflexo.globalAlpha = 1;
}

function desenharVale() {
  var L = window.innerWidth;
  var H = window.innerHeight;
  telaVale.width = L;
  telaVale.height = H;
  var c = telaVale.getContext("2d");
  var tamanhoBase = H / 900;
  if (L * 0.9 < H) {
    tamanhoBase = L * 0.9 / 900;
  }

  semente = 211;
  var margemLonge = H * MARGEM_LONGE;
  var fimLago = H * FIM_LAGO;

  // --- Névoa em cima da outra margem ---
  var nevoaTopo = c.createLinearGradient(0, 0, 0, margemLonge + 10);
  nevoaTopo.addColorStop(0, "rgba(40, 70, 98, 0)");
  nevoaTopo.addColorStop(0.75, "rgba(40, 70, 98, 0.3)");
  nevoaTopo.addColorStop(1, "rgba(40, 70, 98, 0)");
  c.fillStyle = nevoaTopo;
  c.fillRect(0, 0, L, margemLonge + 10);

  // --- Água: um véu escuro por cima do reflexo ---
  var agua = c.createLinearGradient(0, margemLonge, 0, fimLago);
  agua.addColorStop(0, "rgba(10, 22, 40, 0.3)");
  agua.addColorStop(1, "rgba(3, 8, 16, 0.78)");
  c.fillStyle = agua;
  c.fillRect(0, margemLonge, L, fimLago - margemLonge + 60);

  // Riscos de luz na água (mais compridos perto de quem olha)
  for (var i = 0; i < 160; i++) {
    var y = margemLonge + aleatorio() * (fimLago - margemLonge);
    var perto = (y - margemLonge) / (fimLago - margemLonge);
    var comprimento = (20 + aleatorio() * 160) * (0.4 + perto);
    c.fillStyle = "rgba(160, 230, 255, " + (0.03 + aleatorio() * 0.08) + ")";
    c.fillRect(aleatorio() * L, y, comprimento, 1);
  }

  // --- A outra margem: faixa escura com pinheirinhos ---
  var perfilMargem = gerarPerfil(513, 0.5);
  c.fillStyle = "rgb(5, 10, 19)";
  c.beginPath();
  c.moveTo(0, margemLonge + 5);
  for (var x = 0; x <= L; x = x + 4) {
    c.lineTo(x, margemLonge - alturaNoPonto(perfilMargem, x / L) * H * 0.025);
  }
  c.lineTo(L, margemLonge + 5);
  c.closePath();
  c.fill();

  var x = 0;
  while (x < L) {
    var chaoLonge = margemLonge - alturaNoPonto(perfilMargem, x / L) * H * 0.025 + 2;
    desenharPinheiro(c, x, chaoLonge, (6 + aleatorio() * 14) * tamanhoBase);
    x = x + 3 + aleatorio() * 7;
  }

  // Reflexo escuro da margem na água
  var reflexoMargem = c.createLinearGradient(0, margemLonge, 0, margemLonge + H * 0.05);
  reflexoMargem.addColorStop(0, "rgba(5, 10, 19, 0.85)");
  reflexoMargem.addColorStop(1, "rgba(5, 10, 19, 0)");
  c.fillStyle = reflexoMargem;
  c.fillRect(0, margemLonge, L, H * 0.05);

  // --- Chão de perto, coberto de neve ---
  var perfilChao = gerarPerfil(257, 0.5);
  var topoChao = H * CHAO;

  function chaoEm(posX) {
    return topoChao + (alturaNoPonto(perfilChao, posX / L) - 0.5) * H * 0.05;
  }

  c.beginPath();
  c.moveTo(0, H);
  for (var x = 0; x <= L; x = x + 3) {
    c.lineTo(x, chaoEm(x));
  }
  c.lineTo(L, H);
  c.closePath();
  var neveChao = c.createLinearGradient(0, topoChao - H * 0.03, 0, H * 0.75);
  neveChao.addColorStop(0, "rgb(56, 76, 104)");
  neveChao.addColorStop(0.35, "rgb(26, 38, 58)");
  neveChao.addColorStop(1, "rgb(6, 10, 20)");
  c.fillStyle = neveChao;
  c.fill();

  // Contorno do chão com um brilho leve da aurora
  c.beginPath();
  c.moveTo(0, chaoEm(0));
  for (var x = 3; x <= L; x = x + 3) {
    c.lineTo(x, chaoEm(x));
  }
  c.strokeStyle = "rgba(150, 255, 220, 0.25)";
  c.lineWidth = 1.5;
  c.stroke();

  // Brilhinhos na neve
  for (var i = 0; i < 160; i++) {
    var bx = aleatorio() * L;
    var by = chaoEm(bx) + 4 + aleatorio() * H * 0.12;
    c.fillStyle = "rgba(210, 235, 255, " + (0.15 + aleatorio() * 0.45) + ")";
    c.fillRect(bx, by, 1, 1);
  }

  // --- Pedras com neve em cima ---
  for (var i = 0; i < 10; i++) {
    var px = aleatorio() * L;
    var py = chaoEm(px) + H * 0.015 + aleatorio() * H * 0.07;
    var raio = (10 + aleatorio() * 26) * tamanhoBase;
    c.fillStyle = "rgb(9, 15, 27)";
    c.beginPath();
    c.ellipse(px, py, raio * 1.4, raio, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgb(72, 94, 124)";
    c.beginPath();
    c.ellipse(px, py - raio * 0.4, raio * 1.15, raio * 0.5, 0, Math.PI, Math.PI * 2);
    c.fill();
  }

  // --- Cabana com a janela acesa ---
  var cx = L * 0.7;
  if (L < 800) {
    cx = L * 0.6;
  }
  var tam = 72 * tamanhoBase;
  var chaoCabana = chaoEm(cx) + H * 0.02;

  // Luz quente espalhada na neve e no lago
  c.globalCompositeOperation = "lighter";
  var luzCasa = c.createRadialGradient(cx - tam * 0.1, chaoCabana - tam * 0.3, 0, cx - tam * 0.1, chaoCabana - tam * 0.3, tam * 2.6);
  luzCasa.addColorStop(0, "rgba(255, 170, 80, 0.35)");
  luzCasa.addColorStop(1, "rgba(255, 170, 80, 0)");
  c.fillStyle = luzCasa;
  c.fillRect(cx - tam * 3, chaoCabana - tam * 3, tam * 6, tam * 6);
  c.globalCompositeOperation = "source-over";

  // Paredes
  c.fillStyle = "rgb(10, 15, 26)";
  c.fillRect(cx - tam / 2, chaoCabana - tam * 0.6, tam, tam * 0.6);
  // Chaminé
  c.fillRect(cx + tam * 0.2, chaoCabana - tam * 1.02, tam * 0.11, tam * 0.3);
  // Telhado
  c.fillStyle = "rgb(13, 19, 32)";
  c.beginPath();
  c.moveTo(cx - tam * 0.64, chaoCabana - tam * 0.56);
  c.lineTo(cx, chaoCabana - tam * 1.05);
  c.lineTo(cx + tam * 0.64, chaoCabana - tam * 0.56);
  c.closePath();
  c.fill();
  // Neve no telhado
  c.strokeStyle = "rgb(110, 135, 165)";
  c.lineWidth = tam * 0.07;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(cx - tam * 0.62, chaoCabana - tam * 0.58);
  c.lineTo(cx, chaoCabana - tam * 1.04);
  c.lineTo(cx + tam * 0.62, chaoCabana - tam * 0.58);
  c.stroke();
  // Janela acesa
  c.fillStyle = "#ffc46b";
  c.shadowColor = "rgba(255, 170, 80, 0.9)";
  c.shadowBlur = 18;
  c.fillRect(cx - tam * 0.3, chaoCabana - tam * 0.42, tam * 0.2, tam * 0.17);
  c.shadowBlur = 0;
  c.fillStyle = "rgb(10, 15, 26)";
  c.fillRect(cx - tam * 0.205, chaoCabana - tam * 0.42, tam * 0.012 + 1, tam * 0.17);
  c.fillRect(cx - tam * 0.3, chaoCabana - tam * 0.34, tam * 0.2, tam * 0.012 + 1);
  // Porta com uma frestinha de luz
  c.fillStyle = "rgb(6, 10, 18)";
  c.fillRect(cx + tam * 0.1, chaoCabana - tam * 0.36, tam * 0.16, tam * 0.36);
  c.fillStyle = "rgba(255, 180, 90, 0.7)";
  c.fillRect(cx + tam * 0.25, chaoCabana - tam * 0.34, 1.5, tam * 0.32);

  // A fumaça (feita em CSS) sai da chaminé
  fumaca.style.left = cx + tam * 0.255 - 20 + "px";
  fumaca.style.top = chaoCabana - tam * 1.02 - 130 + "px";

  // --- Pinheiros grandes nas laterais (emolduram a cena) ---
  c.fillStyle = "rgb(3, 6, 12)";
  var x = -20;
  while (x < L * 0.2) {
    var alturaGrande = (0.16 + aleatorio() * 0.22) * H;
    desenharPinheiro(c, x, chaoEm(Math.max(x, 0)) + H * 0.09, alturaGrande);
    x = x + (25 + aleatorio() * 45) * tamanhoBase;
  }
  x = L * 0.86;
  while (x < L + 20) {
    var alturaGrande = (0.16 + aleatorio() * 0.22) * H;
    desenharPinheiro(c, x, chaoEm(Math.min(x, L)) + H * 0.09, alturaGrande);
    x = x + (25 + aleatorio() * 45) * tamanhoBase;
  }
  // Alguns pinheiros médios espalhados
  for (var i = 0; i < 7; i++) {
    var tx = L * 0.22 + aleatorio() * L * 0.6;
    if (Math.abs(tx - cx) > tam * 1.4) {
      desenharPinheiro(c, tx, chaoEm(tx) + 6, (30 + aleatorio() * 50) * tamanhoBase);
    }
  }
}

// =========================================================
// 2c. NEVE CAINDO
// =========================================================
var areaNeve = document.getElementById("neveCaindo");
var totalFlocos = 28;
if (celular) {
  totalFlocos = 14;
}
if (semAnimacao == false) {
  for (var i = 0; i < totalFlocos; i++) {
    var floco = document.createElement("span");
    floco.className = "floco";
    var tamanhoFloco = 1 + Math.random() * 2.5;
    floco.style.width = tamanhoFloco + "px";
    floco.style.height = tamanhoFloco + "px";
    floco.style.left = Math.random() * 100 + "%";
    floco.style.opacity = 0.2 + Math.random() * 0.5;
    floco.style.setProperty("--deriva", (Math.random() * 80 - 40) + "px");
    var duracaoFloco = 12 + Math.random() * 14;
    floco.style.animationDuration = duracaoFloco + "s";
    floco.style.animationDelay = -Math.random() * duracaoFloco + "s";
    areaNeve.appendChild(floco);
  }
}

var larguraMontanhas = 0;
var alturaMontanhas = 0;

function desenharMontanhas() {
  var mudouLargura = window.innerWidth != larguraMontanhas;
  var mudouAltura = Math.abs(window.innerHeight - alturaMontanhas) > 150;

  // No celular a barra do navegador muda a altura: só redesenha se mudar bastante
  if (mudouLargura || mudouAltura) {
    larguraMontanhas = window.innerWidth;
    alturaMontanhas = window.innerHeight;
    for (var i = 0; i < telasMontanha.length; i++) {
      desenharCamada(i);
    }
    desenharVale();
    ajustarReflexo();
  }
}
desenharMontanhas();

window.addEventListener("resize", function () {
  ajustarAurora();
  desenharMontanhas();
});

// =========================================================
// 3. ESTRELAS E ESTRELAS CADENTES
// =========================================================
var areaEstrelas = document.getElementById("estrelas");
var totalEstrelas = 80;
if (celular) {
  totalEstrelas = 40;
}

for (var i = 0; i < totalEstrelas; i++) {
  var estrela = document.createElement("div");
  estrela.className = "estrela";
  var tamanhoEstrela = 0.5 + Math.random() * 2;
  estrela.style.width = tamanhoEstrela + "px";
  estrela.style.height = tamanhoEstrela + "px";
  estrela.style.left = Math.random() * 100 + "%";
  estrela.style.top = Math.random() * 75 + "%";
  estrela.style.animationDuration = 2 + Math.random() * 5 + "s";
  estrela.style.animationDelay = Math.random() * 6 + "s";
  areaEstrelas.appendChild(estrela);
}

var coresCadente = ["#ffffff", "#c8fff0", "#bcdcff", "#e6d6ff"];
var coresMeteorito = ["#ffcf8a", "#7dffcf", "#9fd0ff"];

// grande = false: estrela cadente comum | grande = true: meteorito
function criarCadente(grande) {
  var cadente = document.createElement("div");
  cadente.className = "cadente";

  var angulo = 15 + Math.random() * 28;           // inclinação em graus
  var distancia = 300 + Math.random() * 500;      // quanto ela anda
  var comprimento = 90 + Math.random() * 170;     // tamanho do rastro
  var espessura = 1 + Math.random() * 0.8;
  var duracao = 0.8 + Math.random() * 0.8;
  var cor = coresCadente[Math.floor(Math.random() * coresCadente.length)];

  if (grande) {
    distancia = 700 + Math.random() * 400;
    comprimento = 280 + Math.random() * 160;
    espessura = 2.4;
    duracao = 2 + Math.random() * 0.8;
    cor = coresMeteorito[Math.floor(Math.random() * coresMeteorito.length)];
  }

  // Direção: desce para a esquerda
  var radianos = angulo * Math.PI / 180;
  var dx = -Math.cos(radianos) * distancia;
  var dy = Math.sin(radianos) * distancia;

  cadente.style.setProperty("--angulo", -angulo + "deg");
  cadente.style.setProperty("--dx", dx + "px");
  cadente.style.setProperty("--dy", dy + "px");
  cadente.style.setProperty("--comprimento", comprimento + "px");
  cadente.style.setProperty("--espessura", espessura + "px");
  cadente.style.setProperty("--duracao", duracao + "s");
  cadente.style.setProperty("--cor", cor);
  cadente.style.left = 25 + Math.random() * 75 + "%";
  cadente.style.top = Math.random() * 40 + "%";
  areaEstrelas.appendChild(cadente);

  setTimeout(function () {
    cadente.remove();
  }, duracao * 1000 + 200);
}

// Uma estrela cadente a cada 1,5 a 4,5 segundos
function agendarCadente() {
  criarCadente(false);
  setTimeout(agendarCadente, 1500 + Math.random() * 3000);
}

// De vez em quando, um meteorito grande e colorido
function agendarMeteorito() {
  criarCadente(true);
  setTimeout(agendarMeteorito, 12000 + Math.random() * 10000);
}

// De vez em quando, uma chuva de meteoros (várias seguidas)
function chuvaDeMeteoros() {
  var quantidade = 4 + Math.floor(Math.random() * 3);
  for (var i = 0; i < quantidade; i++) {
    setTimeout(function () {
      criarCadente(false);
    }, i * 220);
  }
  setTimeout(chuvaDeMeteoros, 18000 + Math.random() * 12000);
}

if (semAnimacao == false) {
  setTimeout(agendarCadente, 2500);
  setTimeout(agendarMeteorito, 6000);
  setTimeout(chuvaDeMeteoros, 10000);
}

// =========================================================
// 4. MOUSE: aurora, luz, cursor, prévia e botões
// =========================================================
var luzMouse = document.getElementById("luzMouse");
var cursorPonto = document.getElementById("cursorPonto");
var cursorAnel = document.getElementById("cursorAnel");
var previa = document.getElementById("previa");
var previaDentro = document.getElementById("previaDentro");
var previaLetra = document.getElementById("previaLetra");
var previaRotulo = document.getElementById("previaRotulo");

var luzAlvoX = 0;
var luzAlvoY = 0;
var luzX = 0;
var luzY = 0;
var anelX = 0;
var anelY = 0;
var previaX = 0;
var previaY = 0;

function moverLuz() {
  var parado = Math.abs(luzAlvoX - previaX) < 0.5 && Math.abs(luzAlvoY - previaY) < 0.5;
  if (parado) {
    requestAnimationFrame(moverLuz);
    return;
  }
  luzX = luzX + (luzAlvoX - luzX) * 0.12;
  luzY = luzY + (luzAlvoY - luzY) * 0.12;
  luzMouse.style.transform = "translate(" + luzX + "px, " + luzY + "px)";

  cursorPonto.style.transform = "translate(" + luzAlvoX + "px, " + luzAlvoY + "px)";
  anelX = anelX + (luzAlvoX - anelX) * 0.2;
  anelY = anelY + (luzAlvoY - anelY) * 0.2;
  cursorAnel.style.transform = "translate(" + anelX + "px, " + anelY + "px)";

  previaX = previaX + (luzAlvoX - previaX) * 0.1;
  previaY = previaY + (luzAlvoY - previaY) * 0.1;
  var inclinar = (luzAlvoX - previaX) * 0.04;
  if (inclinar > 10) { inclinar = 10; }
  if (inclinar < -10) { inclinar = -10; }
  previa.style.transform = "translate(" + previaX + "px, " + previaY + "px) rotate(" + inclinar + "deg)";

  requestAnimationFrame(moverLuz);
}

if (semAnimacao == false && celular == false) {
  document.body.classList.add("cursor-proprio");

  document.addEventListener("mousemove", function (evento) {
    alvoX = evento.clientX / window.innerWidth;
    alvoY = evento.clientY / window.innerHeight;
    luzAlvoX = evento.clientX;
    luzAlvoY = evento.clientY;
    luzMouse.style.opacity = 1;
    cursorPonto.style.opacity = 1;
    cursorAnel.style.opacity = 1;
  });
  moverLuz();

  var clicaveis = document.querySelectorAll("a, button");
  for (var k = 0; k < clicaveis.length; k++) {
    clicaveis[k].addEventListener("mouseenter", function () {
      cursorAnel.classList.add("ativo");
    });
    clicaveis[k].addEventListener("mouseleave", function () {
      cursorAnel.classList.remove("ativo");
    });
  }

  var projetos = document.querySelectorAll(".projeto");
  for (var k = 0; k < projetos.length; k++) {
    projetos[k].addEventListener("mouseenter", function () {
      var cor1 = this.getAttribute("data-cor1");
      var cor2 = this.getAttribute("data-cor2");
      previaLetra.textContent = this.getAttribute("data-letra");
      previaRotulo.textContent = this.getAttribute("data-rotulo");
      previaDentro.style.background =
        "radial-gradient(circle at 25% 20%, " + cor1 + ", transparent 60%), " +
        "radial-gradient(circle at 85% 90%, " + cor2 + ", transparent 55%), #070d1c";
      previa.classList.add("visivel");
    });
    projetos[k].addEventListener("mouseleave", function () {
      previa.classList.remove("visivel");
    });
  }

  var botoes = document.querySelectorAll(".botao");
  for (var k = 0; k < botoes.length; k++) {
    botoes[k].addEventListener("mousemove", function (evento) {
      var caixa = this.getBoundingClientRect();
      var distX = evento.clientX - (caixa.left + caixa.width / 2);
      var distY = evento.clientY - (caixa.top + caixa.height / 2);
      this.style.transform = "translate(" + distX * 0.3 + "px, " + distY * 0.4 + "px)";
    });
    botoes[k].addEventListener("mouseleave", function () {
      this.style.transform = "";
    });
  }

  // Cards de atuação: o brilho segue o mouse dentro do card
  var servicos = document.querySelectorAll(".servico");
  for (var k = 0; k < servicos.length; k++) {
    servicos[k].addEventListener("mousemove", function (evento) {
      var caixa = this.getBoundingClientRect();
      this.style.setProperty("--x", evento.clientX - caixa.left + "px");
      this.style.setProperty("--y", evento.clientY - caixa.top + "px");
    });
  }
}

// =========================================================
// 5. NOME: cada letra sobe
// =========================================================
var linhasNome = document.querySelectorAll(".letras");
var atraso = 0;

if (semAnimacao == false) {
  for (var l = 0; l < linhasNome.length; l++) {
    var textoLinha = linhasNome[l].textContent;
    linhasNome[l].textContent = "";

    for (var c = 0; c < textoLinha.length; c++) {
      var span = document.createElement("span");
      span.className = "letra";
      if (textoLinha[c] == " ") {
        span.innerHTML = "&nbsp;";
      } else {
        span.textContent = textoLinha[c];
      }
      span.style.animationDelay = 0.2 + atraso * 0.045 + "s";
      linhasNome[l].appendChild(span);
      atraso = atraso + 1;
    }
  }
}

// =========================================================
// 6. DIGITAÇÃO + ABERTURA
// =========================================================
// Escreve uma frase, espera, apaga e escreve a próxima
var frases = ["Desenvolvedor de Software", "Robótica Física", "Estudante de Ciência da Computação"];
var areaDigitar = document.getElementById("digitando");
var fraseAtual = 0;
var letraAtual = 0;
var apagando = false;

function digitar() {
  var frase = frases[fraseAtual];

  if (apagando == false) {
    letraAtual = letraAtual + 1;
    areaDigitar.textContent = frase.substring(0, letraAtual);

    if (letraAtual == frase.length) {
      apagando = true;
      setTimeout(digitar, 2400); // pausa com a frase completa
    } else {
      setTimeout(digitar, 55 + Math.random() * 60);
    }
  } else {
    letraAtual = letraAtual - 1;
    areaDigitar.textContent = frase.substring(0, letraAtual);

    if (letraAtual == 0) {
      apagando = false;
      fraseAtual = fraseAtual + 1;
      if (fraseAtual >= frases.length) {
        fraseAtual = 0;
      }
      setTimeout(digitar, 400);
    } else {
      setTimeout(digitar, 28);
    }
  }
}

var intro = document.getElementById("intro");
var introNum = document.getElementById("introNum");
var introBarra = document.getElementById("introBarra");
var contagem = 0;
var introTerminou = false;

function contar() {
  contagem = contagem + 1 + Math.floor(Math.random() * 4);
  if (contagem > 100) {
    contagem = 100;
  }
  introNum.textContent = contagem;
  introBarra.style.width = contagem + "%";

  if (contagem < 100) {
    setTimeout(contar, 28);
  } else {
    setTimeout(terminarIntro, 350);
  }
}

function comecarDigitacao() {
  if (areaDigitar != null) {
    setTimeout(digitar, 900);
  }
}

function terminarIntro() {
  if (introTerminou) {
    return;
  }
  introTerminou = true;
  try {
    sessionStorage.setItem("introVista", "sim");
  } catch (erro) {}
  intro.classList.add("saiu");
  setTimeout(function () {
    document.body.classList.remove("carregando");
    comecarDigitacao();
  }, 450);
}

if (areaDigitar != null && semAnimacao) {
  areaDigitar.textContent = frases[0];
}

if (mostrarIntro) {
  setTimeout(contar, 300);
  intro.addEventListener("click", terminarIntro);
  setTimeout(terminarIntro, 5000); // segurança: sai sozinha
} else {
  if (intro != null) {
    intro.style.display = "none";
  }
  if (semAnimacao == false) {
    comecarDigitacao();
  }
}

// =========================================================
// 7. TEXTOS QUE ACENDEM PALAVRA POR PALAVRA
// =========================================================
var textosAcender = document.querySelectorAll(".acender");
var listasPalavras = [];

for (var t = 0; t < textosAcender.length; t++) {
  var texto = textosAcender[t];
  var pedacos = [];
  for (var p = 0; p < texto.childNodes.length; p++) {
    pedacos.push(texto.childNodes[p]);
  }
  texto.innerHTML = "";

  for (var p = 0; p < pedacos.length; p++) {
    var pedaco = pedacos[p];
    if (pedaco.nodeType == 3) {
      var palavrasTexto = pedaco.textContent.split(/\s+/);
      for (var w = 0; w < palavrasTexto.length; w++) {
        if (palavrasTexto[w] != "") {
          var spanPalavra = document.createElement("span");
          spanPalavra.className = "palavra";
          spanPalavra.textContent = palavrasTexto[w];
          texto.appendChild(spanPalavra);
          texto.appendChild(document.createTextNode(" "));
        }
      }
    } else {
      pedaco.classList.add("palavra");
      texto.appendChild(pedaco);
      texto.appendChild(document.createTextNode(" "));
    }
  }
  listasPalavras.push(texto.querySelectorAll(".palavra"));
}

function acenderPalavras() {
  var alturaTela = window.innerHeight;
  for (var t = 0; t < textosAcender.length; t++) {
    var caixa = textosAcender[t].getBoundingClientRect();
    var progresso = (alturaTela * 0.85 - caixa.top) / (caixa.height + alturaTela * 0.2);
    progresso = limitar(progresso, 0, 1);

    var palavras = listasPalavras[t];
    var acesas = Math.floor(progresso * palavras.length);
    if (semAnimacao) {
      acesas = palavras.length;
    }
    for (var i = 0; i < palavras.length; i++) {
      if (i < acesas) {
        palavras[i].classList.add("acesa");
      } else {
        palavras[i].classList.remove("acesa");
      }
    }
  }
}

// =========================================================
// 7b. TÍTULOS QUE SOBEM PALAVRA POR PALAVRA
// Cada palavra fica dentro de uma "máscara" e sobe de baixo.
// =========================================================
var titulosSobe = document.querySelectorAll(".titulo-sobe");

function criarSobe(conteudo, ordem) {
  var mascara = document.createElement("span");
  mascara.className = "mascara";
  var sobe = document.createElement("span");
  sobe.className = "sobe";
  sobe.style.transitionDelay = ordem * 0.07 + "s";
  sobe.appendChild(conteudo);
  mascara.appendChild(sobe);
  return mascara;
}

for (var t = 0; t < titulosSobe.length; t++) {
  var titulo = titulosSobe[t];
  var partes = [];
  for (var p = 0; p < titulo.childNodes.length; p++) {
    partes.push(titulo.childNodes[p]);
  }
  titulo.innerHTML = "";
  var ordem = 0;

  for (var p = 0; p < partes.length; p++) {
    var parte = partes[p];

    if (parte.nodeType == 3) {
      var palavrasTitulo = parte.textContent.split(/\s+/);
      for (var w = 0; w < palavrasTitulo.length; w++) {
        if (palavrasTitulo[w] != "") {
          titulo.appendChild(criarSobe(document.createTextNode(palavrasTitulo[w]), ordem));
          titulo.appendChild(document.createTextNode(" "));
          ordem = ordem + 1;
        }
      }
    } else if (parte.tagName == "BR") {
      titulo.appendChild(parte);
    } else {
      titulo.appendChild(criarSobe(parte, ordem));
      titulo.appendChild(document.createTextNode(" "));
      ordem = ordem + 1;
    }
  }
}

// Cards lado a lado aparecem um depois do outro (cascata)
var grades = document.querySelectorAll(".servicos, .grupos");
for (var g = 0; g < grades.length; g++) {
  var filhos = grades[g].children;
  for (var i = 0; i < filhos.length; i++) {
    filhos[i].style.transitionDelay = (i % 3) * 0.15 + "s";
  }
}

// =========================================================
// 8. CONTADORES DOS NÚMEROS
// =========================================================
var contadores = document.querySelectorAll(".contador");
var contadoresComecaram = false;

function rodarContadores() {
  for (var i = 0; i < contadores.length; i++) {
    var alvo = Number(contadores[i].getAttribute("data-alvo"));
    if (semAnimacao) {
      contadores[i].textContent = alvo;
    } else {
      subirNumero(contadores[i], alvo);
    }
  }
}

function subirNumero(elemento, alvo) {
  var atual = 0;
  var relogioNumero = setInterval(function () {
    atual = atual + 1;
    elemento.textContent = atual;
    if (atual >= alvo) {
      clearInterval(relogioNumero);
    }
  }, 1200 / alvo);
}

// =========================================================
// 9. AO ROLAR A PÁGINA
// =========================================================
var elementos = document.querySelectorAll(".revelar, .titulo-sobe");

// Mostra o elemento e, depois que ele chegou, tira o atraso da cascata
// (para o efeito de passar o mouse não ficar lento)
function mostrar(elemento) {
  elemento.classList.add("visivel");
  setTimeout(function () {
    elemento.style.transitionDelay = "";
  }, 1600);
}
var menu = document.getElementById("menu");
var tempo = document.getElementById("tempo");
var tempoProgresso = document.getElementById("tempoProgresso");
var marcos = document.querySelectorAll(".marco");
var blocoNumeros = document.querySelector(".numeros");

// =========================================================
// 8b. A PAISAGEM ATRAVÉS DAS PÁGINAS
// Cada página guarda onde a câmera começa e termina
// (1 = lá embaixo no vale, 0 = lá em cima no céu).
// =========================================================
var cenaInicio = Number(document.body.getAttribute("data-cena-inicio"));
var cenaFim = Number(document.body.getAttribute("data-cena-fim"));
var ajusteCena = 0;  // usado para deslizar da página anterior até esta
var cenaAtual = cenaInicio;

function aplicarCena() {
  var alturaTela = window.innerHeight;
  var totalPagina = document.documentElement.scrollHeight - alturaTela;
  var progresso = 0;
  if (totalPagina > 0) {
    progresso = limitar(window.scrollY / totalPagina, 0, 1);
  }

  var cena = cenaInicio + (cenaFim - cenaInicio) * progresso + ajusteCena;
  cena = limitar(cena, 0, 1);
  cenaAtual = cena;

  if (semAnimacao == false) {
    for (var i = 0; i < telasMontanha.length; i++) {
      var subir = cena * camadasMontanha[i].subidaPx;
      telasMontanha[i].style.transform = "translateY(" + (-subir) + "px)";
    }
    vale.style.transform = "translateY(" + (-cena * SUBIDA_VALE * alturaTela) + "px)";
    lua.style.transform = "translateY(" + (-cena * 0.06 * alturaTela) + "px)";
  }
  valeVisivel = cena > 0.01;
}

// Guarda onde a câmera está, para a próxima página continuar daqui
function salvarCena() {
  try {
    sessionStorage.setItem("cena", String(cenaAtual));
  } catch (erro) {}
}

// Desliza a paisagem do ponto da página anterior até o desta página
function deslizarCena(diferenca) {
  var comeco = performance.now();
  var duracao = 1500;

  function passo(agora) {
    var t = (agora - comeco) / duracao;
    if (t > 1) {
      t = 1;
    }
    var suave = 1 - (1 - t) * (1 - t) * (1 - t); // começa rápido e freia
    ajusteCena = diferenca * (1 - suave);
    aplicarCena();
    if (t < 1) {
      requestAnimationFrame(passo);
    }
  }
  requestAnimationFrame(passo);
}

function aoRolar() {
  var alturaTela = window.innerHeight;
  var rolagem = window.scrollY;

  // Elementos aparecendo
  for (var i = 0; i < elementos.length; i++) {
    var topo = elementos[i].getBoundingClientRect().top;
    if (topo < alturaTela - 60) {
      if (elementos[i].classList.contains("visivel") == false) {
        mostrar(elementos[i]);
      }
    }
  }

  // Menu ganha fundo
  if (rolagem > 40) {
    menu.classList.add("rolou");
  } else {
    menu.classList.remove("rolou");
  }

  aplicarCena();

  // Aurora fica um pouco mais fraca lá embaixo
  var fracao = rolagem / alturaTela;
  if (fracao > 1) { fracao = 1; }
  canvas.style.opacity = 0.95 - fracao * 0.3;

  // Linha do tempo enchendo (só na página de Trajetória)
  if (tempo != null) {
    var caixaTempo = tempo.getBoundingClientRect();
    var progressoTempo = (alturaTela * 0.6 - caixaTempo.top) / caixaTempo.height;
    progressoTempo = limitar(progressoTempo, 0, 1);
    tempoProgresso.style.height = progressoTempo * 100 + "%";
  }

  for (var i = 0; i < marcos.length; i++) {
    var topoMarco = marcos[i].getBoundingClientRect().top;
    if (topoMarco < alturaTela * 0.6) {
      marcos[i].classList.add("aceso");
    } else {
      marcos[i].classList.remove("aceso");
    }
  }

  // Contadores começam quando aparecem
  if (contadoresComecaram == false && blocoNumeros != null) {
    if (blocoNumeros.getBoundingClientRect().top < alturaTela - 80) {
      contadoresComecaram = true;
      rodarContadores();
    }
  }

  acenderPalavras();
}

var esperandoQuadro = false;
window.addEventListener("scroll", function () {
  if (esperandoQuadro == false) {
    esperandoQuadro = true;
    requestAnimationFrame(function () {
      aoRolar();
      esperandoQuadro = false;
    });
  }
}, { passive: true });
aoRolar();

// Se veio de outra página, a paisagem desliza de lá até aqui
var cenaAnterior = -1;
try {
  var guardada = sessionStorage.getItem("cena");
  if (guardada != null) {
    cenaAnterior = Number(guardada);
  }
} catch (erro) {}

if (cenaAnterior >= 0 && semAnimacao == false) {
  var diferenca = cenaAnterior - cenaAtual;
  if (Math.abs(diferenca) > 0.01) {
    ajusteCena = diferenca;
    aplicarCena();
    deslizarCena(diferenca);
  }
}
window.addEventListener("pagehide", salvarCena);

// =========================================================
// 10. RELÓGIO DE RECIFE
// =========================================================
var relogio = document.getElementById("relogio");

function atualizarRelogio() {
  var agora = new Date();
  var horas = agora.getUTCHours() - 3; // Recife = UTC-3
  if (horas < 0) {
    horas = horas + 24;
  }
  var minutos = agora.getUTCMinutes();
  var textoHoras = horas;
  var textoMinutos = minutos;
  if (horas < 10) { textoHoras = "0" + horas; }
  if (minutos < 10) { textoMinutos = "0" + minutos; }
  relogio.textContent = textoHoras + ":" + textoMinutos;
}
atualizarRelogio();
setInterval(atualizarRelogio, 10000);

// =========================================================
// 11. COPIAR E-MAIL
// =========================================================
var botaoEmail = document.getElementById("botaoEmail");

if (botaoEmail != null) botaoEmail.addEventListener("click", function () {
  try {
    navigator.clipboard.writeText(email);
    botaoEmail.textContent = "E-mail copiado ✓";
  } catch (erro) {
    botaoEmail.textContent = email;
  }
  setTimeout(function () {
    botaoEmail.textContent = "Copiar e-mail";
  }, 2500);
});

// =========================================================
// 12. MENU DO CELULAR
// =========================================================
var botaoMenu = document.getElementById("botaoMenu");
var menuCelular = document.getElementById("menuCelular");

function fecharMenuCelular() {
  menuCelular.classList.remove("aberto");
  botaoMenu.textContent = "Menu";
}

botaoMenu.addEventListener("click", function () {
  if (menuCelular.classList.contains("aberto")) {
    fecharMenuCelular();
  } else {
    menuCelular.classList.add("aberto");
    botaoMenu.textContent = "Fechar";
  }
});

// =========================================================
// 13. TROCA DE PÁGINA COM A CORTINA
// =========================================================
var links = document.querySelectorAll("a");

for (var i = 0; i < links.length; i++) {
  var destino = links[i].getAttribute("href");
  var paginaDoSite = destino != null && destino.indexOf(".html") != -1 && destino.indexOf("http") != 0;

  if (paginaDoSite) {
    links[i].addEventListener("click", function (evento) {
      // Ctrl/Cmd + clique abre em outra aba normalmente
      if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
        return;
      }
      var alvo = this.getAttribute("href");
      evento.preventDefault();
      salvarCena();
      fecharMenuCelular();

      if (semAnimacao) {
        window.location.href = alvo;
        return;
      }
      transicao.classList.remove("aberta");
      setTimeout(function () {
        window.location.href = alvo;
      }, 500);
    });
  }
}

// =========================================================
// FOTO: se a imagem não existir, some e aparece a moldura vazia
// =========================================================
var fotosOpcionais = document.querySelectorAll("img.foto-opcional");
for (var f = 0; f < fotosOpcionais.length; f++) {
  var imagem = fotosOpcionais[f];
  if (imagem.complete && imagem.naturalWidth == 0) {
    imagem.remove();
  } else {
    imagem.addEventListener("error", function () { this.remove(); });
  }
}
