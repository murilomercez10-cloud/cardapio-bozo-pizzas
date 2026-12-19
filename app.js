/* Cardápio Bozó Pizzas — lê os preços da planilha do Google e monta a página
   no visual do trailer (fundo marrom, toldo listrado, quadros creme).
   Seções da planilha:
     "Pizzas · tamanhos"   -> etiquetas de preço (Mini, P, M, G). Item com Sabores vira destaque (borda).
     "Pizzas · sabores"    -> lista de sabores (sem preço = segue a tabela de tamanhos).
     "Bebidas"             -> lista normal com preço.
   O que vem antes do "·" junta tudo no mesmo quadro. */
(function () {
  "use strict";
  var CFG = window.CARDAPIO_CONFIG;

  // Foto que aparece no quadro de cada grupo (nome em minúsculas e sem acento).
  var FOTOS = {
    "calzones": ["assets/img/calzone-aberto.jpg", "assets/img/calzone-inteiro.jpg"]
  };

  /* Cópia de segurança: usada só se a planilha não responder e não houver
     nenhuma versão guardada no aparelho do cliente.
     Formato: [seção, item, detalhe, sabores, preço, disponível] */
  var RESERVA_ITENS = [
    ["Pizzas · tamanhos", "Mini (4 fatias)", "", "", 30, "SIM"],
    ["Pizzas · tamanhos", "P (6 fatias)", "", "", 40, "SIM"],
    ["Pizzas · tamanhos", "M (8 fatias)", "", "", 53, "SIM"],
    ["Pizzas · tamanhos", "G (10 fatias)", "", "", 66, "SIM"],
    ["Pizzas · tamanhos", "Borda recheada", "", "Catupiry, Cheddar, Muçarela", 10, "SIM"],
    ["Pizzas · sabores", "", "Todos os sabores têm o mesmo preço. Todas levam molho e muçarela.", "", null, "SIM"],
    ["Pizzas · sabores", "Atum", "Atum, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Presunto", "Presunto, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Bacon", "Bacon, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Calabresa", "Calabresa, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Frango c/ catupiry", "Frango desfiado, catupiry, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Franbacon", "Frango desfiado, bacon, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Francesa", "Presunto, calabresa, creme de leite, azeite, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Havaiana", "Lombo canadense e abacaxi.", "", null, "SIM"],
    ["Pizzas · sabores", "Marguerita", "Tomate, manjericão, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Moda", "Presunto, calabresa, ovo, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Muçarela", "Tomate, cebola e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Napolitana", "Palmito, azeite, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Carne seca", "Carne seca desfiada, catupiry, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Portuguesa", "Presunto, ovo, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Pepperoni", "Pepperoni, tomate, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Quatro queijos", "Provolone, catupiry, cheddar, azeitona e orégano.", "", null, "SIM"],
    ["Pizzas · sabores", "Vegetariana", "Palmito, milho, ervilha, tomate, cebola e orégano.", "", null, "SIM"],
    ["Calzones · tamanhos", "P (4 fatias)", "", "", 43, "SIM"],
    ["Calzones · tamanhos", "M (6 fatias)", "", "", 55, "SIM"],
    ["Calzones · tamanhos", "G (8 fatias)", "", "", 69, "SIM"],
    ["Calzones · sabores", "", "Todos levam molho e muçarela.", "", null, "SIM"],
    ["Calzones · sabores", "Calabresa", "Calabresa, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Calzones · sabores", "Frango c/ catupiry", "Frango desfiado, catupiry, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Calzones · sabores", "Franbacon", "Frango desfiado, bacon, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Calzones · sabores", "Carne seca", "Carne seca desfiada, catupiry, tomate, cebola, azeitona e orégano.", "", null, "SIM"],
    ["Calzones · sabores", "Quatro queijos", "Provolone, catupiry, cheddar, azeitona e orégano.", "", null, "SIM"],
    ["Bebidas", "Refrigerante 600 ml", "", "", 8, "SIM"],
    ["Bebidas", "Refrigerante 1 L", "", "", 10, "SIM"],
    ["Bebidas", "Refrigerante 1,5 L", "", "", 13, "SIM"],
    ["Bebidas", "Refrigerante 2 L", "", "", 15, "SIM"],
    ["Bebidas", "Água mineral", "", "", 3, "SIM"],
    ["Bebidas", "Cerveja lata", "", "", 5, "SIM"]
  ];
  var RESERVA_INFO = {
      "WhatsApp": "62 99306-4135",
      "Instagram": "@bozo_pizza",
      "Endereço": "Rótula do Goiânia 2, com a Av. Boulevard",
      "Frase abaixo do nome": "TRAILER DA PIZZA"
  };

  var CHAVE_LOCAL = "bozo-pizzas-cardapio-v1";

  /* ---------- leitura da planilha (JSONP do Google, sem servidor) ---------- */
  function lerAba(gid) {
    return new Promise(function (ok, falha) {
      var nome = "__cb_" + gid + "_" + Date.now();
      var s = document.createElement("script");
      var timer = setTimeout(function () { limpar(); falha(new Error("tempo esgotado")); }, 9000);
      function limpar() { clearTimeout(timer); try { delete window[nome]; } catch (e) { window[nome] = undefined; } s.remove(); }
      window[nome] = function (resp) {
        limpar();
        if (!resp || resp.status === "error" || !resp.table) return falha(new Error("planilha indisponível"));
        ok(resp.table);
      };
      s.onerror = function () { limpar(); falha(new Error("falha de rede")); };
      s.src = "https://docs.google.com/spreadsheets/d/" + CFG.planilhaId +
        "/gviz/tq?gid=" + gid + "&headers=1&tqx=out:json;responseHandler:" + nome +
        "&_=" + Date.now();
      document.head.appendChild(s);
    });
  }

  function valor(cel) { return (!cel || cel.v === null || cel.v === undefined) ? null : cel.v; }
  function texto(cel) { var v = valor(cel); return v === null ? "" : String(v).trim(); }

  function tabelaParaItens(t) {
    return t.rows.map(function (r) {
      var c = r.c || [];
      var preco = valor(c[4]);
      if (typeof preco === "string") preco = parseFloat(preco.replace(/[^\d,.-]/g, "").replace(",", "."));
      if (typeof preco !== "number" || isNaN(preco)) preco = null;
      return [texto(c[0]), texto(c[1]), texto(c[2]), texto(c[3]), preco, texto(c[5]) || "SIM"];
    }).filter(function (i) { return i[0] && (i[1] || i[2]); });
  }
  function tabelaParaInfo(t) {
    var info = {};
    t.rows.forEach(function (r) {
      var c = r.c || [], k = texto(c[0]);
      if (k) info[k] = texto(c[1]);
    });
    return info;
  }

  /* ---------- montagem ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }
  function chave(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
  function dinheiro(n) { return "R$ " + n.toFixed(2).replace(".", ","); }
  function disponivel(v) { var s = chave(String(v || "")); return s !== "nao" && s !== "n"; }
  function partes(sec) {
    var p = sec.split(/[·|]/);
    return { grupo: p[0].trim(), tipo: chave(p[1] || "") };
  }
  function ancora(s) { return "g-" + chave(s).replace(/[^a-z0-9]+/g, "-"); }

  function etiqueta(i) {
    var m = i[1].match(/^(.*?)\s*\((.*)\)\s*$/);
    var box = el("div", "tag");
    box.appendChild(el("b", null, m ? m[1] : i[1]));
    if (m) box.appendChild(el("span", null, m[2]));
    box.appendChild(el("i", null, i[4] === null ? "Consulte" : dinheiro(i[4])));
    return box;
  }
  function destaque(i) {
    var box = el("div", "destaque");
    var t = el("div", "d-tit");
    t.appendChild(el("b", null, i[1]));
    if (i[4] !== null) t.appendChild(el("em", null, dinheiro(i[4])));
    box.appendChild(t);
    var txt = i[3] ? i[3].split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean).join(" · ") : i[2];
    if (txt) box.appendChild(el("span", null, txt));
    return box;
  }
  function item(i, comPreco) {
    if (!i[1]) return el("p", "recado", i[2]);
    var box = el("div", "item");
    var linha = el("div", "linha");
    linha.appendChild(el("span", "nome", i[1]));
    if (comPreco || i[4] !== null) {
      linha.appendChild(el("span", "pontos"));
      linha.appendChild(i[4] === null ? el("span", "preco consulte", "Consulte") : el("span", "preco", dinheiro(i[4])));
    }
    box.appendChild(linha);
    if (i[2]) box.appendChild(el("div", "det", i[2]));
    if (i[3]) {
      var selos = el("div", "selos");
      i[3].split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean)
        .forEach(function (s) { selos.appendChild(el("span", null, s)); });
      box.appendChild(selos);
    }
    return box;
  }

  function montar(itens, info) {
    var ordem = [], grupos = {};
    itens.forEach(function (i) {
      if (!disponivel(i[5])) return;
      var p = partes(i[0]);
      if (!grupos[p.grupo]) { grupos[p.grupo] = { tamanhos: [], sabores: [], outros: [] }; ordem.push(p.grupo); }
      var g = grupos[p.grupo];
      if (p.tipo.indexOf("tamanho") === 0) g.tamanhos.push(i);
      else if (p.tipo.indexOf("sabor") === 0) g.sabores.push(i);
      else g.outros.push(i);
    });

    var main = document.getElementById("quadros");
    var nav = document.getElementById("nav");
    main.textContent = "";
    nav.querySelectorAll("a.dinamico").forEach(function (a) { a.remove(); });
    var navFim = document.getElementById("nav-onde");

    ordem.forEach(function (nome) {
      var g = grupos[nome];
      var temItem = g.tamanhos.concat(g.sabores, g.outros).some(function (i) { return i[1]; });
      if (!temItem) return;
      var k = chave(nome);
      var sec = el("section", "quadro");
      sec.id = ancora(nome);

      var tit = el("div", "tit");
      tit.appendChild(el("h2", null, nome.toUpperCase()));
      tit.appendChild(el("span", "lin"));
      sec.appendChild(tit);

      var tags = g.tamanhos.filter(function (i) { return i[1] && !i[3]; });
      if (tags.length) {
        var t = el("div", "tags");
        tags.forEach(function (i) { t.appendChild(etiqueta(i)); });
        sec.appendChild(t);
      }
      g.tamanhos.filter(function (i) { return !i[1]; }).forEach(function (i) { sec.appendChild(item(i)); });

      var corpo = el("div", "corpo");
      var lista = el("div", g.sabores.length > 6 ? "lista duas" : "lista");
      g.sabores.forEach(function (i) { (i[1] ? lista : sec).appendChild(item(i, false)); });
      g.outros.forEach(function (i) { (i[1] ? lista : sec).appendChild(item(i, true)); });
      corpo.appendChild(lista);
      if (FOTOS[k]) {
        var f = el("div", "fotos-quadro");
        FOTOS[k].forEach(function (src) {
          var img = el("img"); img.src = src; img.alt = ""; img.loading = "lazy"; f.appendChild(img);
        });
        corpo.appendChild(f);
      }
      sec.appendChild(corpo);
      g.tamanhos.filter(function (i) { return i[1] && i[3]; }).forEach(function (i) { sec.appendChild(destaque(i)); });

      main.appendChild(sec);
      var a = el("a", "chip dinamico", nome); a.href = "#" + sec.id;
      nav.insertBefore(a, navFim);
    });

    var selo = document.getElementById("frase");
    selo.textContent = info["Frase abaixo do nome"] || "TRAILER DA PIZZA";

    var aviso = document.getElementById("aviso");
    aviso.textContent = info["Aviso do dia"] || "";
    aviso.hidden = !info["Aviso do dia"];

    var ad = info["Adicional"] || "", adEl = document.getElementById("adicional");
    adEl.textContent = ad; adEl.hidden = !ad;

    var zap = (info["WhatsApp"] || "").replace(/\D/g, "");
    var botoesZap = document.querySelectorAll(".bt-zap");
    botoesZap.forEach(function (bz) {
      if (zap.length >= 10) {
        var local = zap.length > 11 ? zap.slice(-11) : zap;
        bz.querySelector("span").textContent = "(" + local.slice(0, 2) + ") " + local.slice(2, -4) + "-" + local.slice(-4);
        bz.href = "https://wa.me/" + (zap.length <= 11 ? "55" + zap : zap) +
          "?text=" + encodeURIComponent("Olá! Vi o cardápio e quero fazer um pedido.");
        bz.hidden = false;
      } else bz.hidden = true;
    });

    var insta = (info["Instagram"] || "").replace(/^@/, "").replace(/[^\w.]/g, ""), bi = document.getElementById("bt-insta");
    if (insta) {
      bi.querySelector("span").textContent = "@" + insta;
      bi.href = "https://instagram.com/" + insta;
      bi.hidden = false;
    } else bi.hidden = true;

    var hor = info["Horário"] || "", end = info["Endereço"] || "";
    document.getElementById("tx-horario").textContent = hor;
    document.getElementById("li-horario").hidden = !hor;
    var te = document.getElementById("tx-endereco");
    te.textContent = end;
    te.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(end);
    document.getElementById("li-endereco").hidden = !end;
    var temOnde = hor || end || zap.length >= 10 || insta;
    document.getElementById("onde").hidden = !temOnde;
    document.getElementById("nav-onde").hidden = !temOnde;
  }

  /* ---------- fluxo: mostra o guardado na hora, depois atualiza ---------- */
  var guardado = null;
  try { guardado = JSON.parse(localStorage.getItem(CHAVE_LOCAL)); } catch (e) {}
  if (guardado && guardado.itens) montar(guardado.itens, guardado.info || {});

  Promise.all([lerAba(CFG.abaCardapio), lerAba(CFG.abaInformacoes).catch(function () { return null; })])
    .then(function (res) {
      var itens = tabelaParaItens(res[0]);
      if (!itens.length) throw new Error("planilha vazia");
      var info = res[1] ? tabelaParaInfo(res[1]) : (guardado && guardado.info) || RESERVA_INFO;
      montar(itens, info);
      try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify({ itens: itens, info: info, em: Date.now() })); } catch (e) {}
    })
    .catch(function () { if (!guardado) montar(RESERVA_ITENS, RESERVA_INFO); });
})();
