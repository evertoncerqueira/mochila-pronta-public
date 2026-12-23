/*
 * Mochila Pronta — dicas contextuais de segurança (B2–B6, B8, B10, B11).
 *
 * Camada de orientação comportamental ligada às condições que o app já tem.
 * Não cria item, categoria nem pergunta nova. Os textos vêm da pesquisa de
 * lacunas (2026-12-10) e da validação oficial (2026-12-09); são versões
 * curtas para o fluxo — o painel de ajuda mantém as versões completas.
 *
 * B9 (tábua de marés) ficou de fora de propósito: o app não tem condição de
 * praia/litoral, e "vou entrar na água" na maioria dos casos é cachoeira.
 * Forçar o gatilho ensinaria errado. Entra quando existir condição de praia.
 */
(function (global) {
  'use strict';

  var PHASE_ORDER = { antes: 0, durante: 1, depois: 2 };
  var PHASE_LABEL = {
    antes: 'Antes de sair',
    durante: 'Durante o passeio',
    depois: 'Ao voltar'
  };

  function cond(state, key) {
    return !!(state && state.conds && state.conds[key]);
  }
  function longTrip(state) {
    return state && (state.duration === 'long' || state.duration === 'fullday');
  }
  function nearWater(state) {
    return cond(state, 'waterNearby') || cond(state, 'swim') ||
      cond(state, 'crossing') || (state && state.activity === 'waterfall');
  }

  var TIPS = [
    {
      id: 'B11',
      phase: 'antes',
      icon: '🌦️',
      title: 'Previsão, alertas e horário do parque',
      text: 'Na véspera e na manhã, confira a previsão e os avisos do INMET para a região da trilha — não só para a cidade. Alerta laranja ou vermelho: adie. E confira o horário-limite de entrada e saída do parque: depois dele, não entra.',
      source: 'INMET · ICMBio',
      when: function () { return true; }
    },
    {
      id: 'B2',
      phase: 'durante',
      icon: '⛈️',
      title: 'Ouviu trovão? Abrigue-se na hora',
      text: 'Não espere a chuva. Desça de cume e crista, saia de área aberta e nunca fique sob árvore isolada. Barraca não protege de raio; abrigo é construção ou carro fechado. Só volte 30 minutos depois do último trovão.',
      source: 'NPS · INPE/ELAT · INMET',
      when: function (state) { return cond(state, 'rain'); }
    },
    {
      id: 'B3',
      phase: 'durante',
      icon: '🌊',
      title: 'Cabeça d’água: choveu na véspera, não entre',
      text: 'A cabeça d’água chega mesmo sem chuva onde você está. Sinais de alerta: água ficando barrenta, galhos e folhas descendo, barulho e nível subindo. Viu isso, saia da água e do leito na hora e suba para lugar alto. Com correnteza, não entre com água acima do joelho.',
      source: 'Corpo de Bombeiros · ICMBio',
      when: function (state) { return nearWater(state); }
    },
    {
      id: 'B4',
      phase: 'durante',
      icon: '🧭',
      title: 'Se perder: pare, fique, apite',
      text: 'Pare onde está e fique por perto da trilha — não tente “achar um atalho”, andar é o que afasta da busca. Apite 3 vezes, espere, repita: 3 apitos é pedido de socorro. Poupe a bateria do celular e use roupa viva para ser visto.',
      source: 'REI · NPS',
      when: function (state) { return cond(state, 'remote'); }
    },
    {
      id: 'B5',
      phase: 'durante',
      icon: '💧',
      title: 'Beba conforme a sede, sem forçar',
      text: 'Beba aos poucos, antes de sentir muita sede — mas não force litros além da sede: beber água demais por horas seguidas também adoece. Em trilha longa e quente, leve um lanche salgado ou isotônico junto com a água.',
      source: 'Wilderness Medical Society · NPS',
      when: function (state) { return cond(state, 'sun') || longTrip(state); }
    },
    {
      id: 'B6',
      phase: 'durante',
      icon: '🚰',
      title: 'Filtro não tira vírus',
      text: 'Água límpida não é água segura. Filtro comum tira parasitas, mas não vírus: combine filtro + pastilha de cloro, ou ferva por 1 minuto. Água com cheiro estranho ou suspeita de químico não se bebe — fervura não resolve. Nunca conte com o rio como plano principal.',
      source: 'CDC · Ministério da Saúde',
      when: function (state) {
        return (cond(state, 'remote') && nearWater(state)) ||
          (nearWater(state) && state && state.duration === 'fullday');
      }
    },
    {
      id: 'B10',
      phase: 'durante',
      icon: '🧥',
      title: 'Hipotermia não precisa de frio extremo',
      text: 'Basta estar molhado, com vento, a uns 5 °C. Tremor sem parar, confusão ou mãos desajeitadas são sinais de alerta: troque a roupa molhada por seca, aqueça-se e procure atendimento (SAMU 192). Leve sempre uma camada seca reserva.',
      source: 'CDC · Ministério da Saúde',
      when: function (state) {
        return cond(state, 'rain') && (cond(state, 'overnight') || cond(state, 'remote'));
      }
    },
    {
      id: 'B8',
      phase: 'depois',
      icon: '🕷️',
      title: 'Cheque o corpo por carrapatos ao voltar',
      text: 'Examine o corpo inteiro — atrás das orelhas, pescoço, axilas, virilha e couro cabeludo. Achou um grudado? Tire com pinça, sem apertar ou esmagar, e lave com álcool ou água e sabão. Febre até 14 dias depois da trilha: procure atendimento e diga que você esteve em mata.',
      source: 'Ministério da Saúde',
      when: function (state) {
        return !!state && ['hike', 'waterfall', 'camp'].indexOf(state.activity) !== -1;
      }
    }
  ];

  function tipsFor(state) {
    var seen = {};
    return TIPS.filter(function (tip) {
      if (seen[tip.id] || !tip.when(state || {})) return false;
      seen[tip.id] = true;
      return true;
    }).sort(function (a, b) {
      return PHASE_ORDER[a.phase] - PHASE_ORDER[b.phase];
    });
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cardHtml(tip) {
    return '<article class="safety-tip" data-safety-tip="' + esc(tip.id) + '">' +
      '<span class="safety-tip-icon" aria-hidden="true">' + tip.icon + '</span>' +
      '<div class="safety-tip-copy">' +
      '<span class="safety-tip-phase">' + esc(PHASE_LABEL[tip.phase]) + '</span>' +
      '<h3>' + esc(tip.title) + '</h3>' +
      '<p>' + esc(tip.text) + '</p>' +
      '<small>Fonte: ' + esc(tip.source) + '</small>' +
      '</div></article>';
  }

  function render(container, state) {
    if (!container) return;
    var tips = tipsFor(state);
    if (!tips.length) {
      container.innerHTML = '';
      container.hidden = true;
      return;
    }
    container.hidden = false;
    container.innerHTML =
      '<div class="safety-tips-head">' +
      '<strong>🦉 Dicas de segurança para este passeio</strong>' +
      '<span>Conforme as condições que você marcou — sem item novo na mochila.</span>' +
      '</div>' +
      '<div class="safety-tips-grid">' + tips.map(cardHtml).join('') + '</div>';
  }

  var api = { TIPS: TIPS, tipsFor: tipsFor, render: render, PHASE_LABEL: PHASE_LABEL };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MochilaSafetyTips = api;
})(typeof window !== 'undefined' ? window : globalThis);
