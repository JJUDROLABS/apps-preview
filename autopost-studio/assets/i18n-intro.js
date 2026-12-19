/* AutoPost Studio — intro offer strings + first-2-month prices (10 languages).
   Loaded right after i18n-b.js and before app.js; merges into AP_I18N_A / AP_I18N_B.
   Intro offer: first 2 months 30% off on monthly billing, then the regular price. */
(function () {
  var extra = {
    ko: {
      pricing: {
        introBadge: "🎉 첫 가입 2개월 30% 할인",
        introNote: "첫 2개월 {intro}/월, 이후 {regular}/월",
        introAnnualNote: "연간 결제는 20% 할인 · 첫 2개월 할인은 월간 결제에만 적용돼요",
        introTitle: "첫 가입 2개월 30% 할인"
      },
      intro: { starter: "₩17,400", pro: "₩34,900", agency: "₩90,300" }
    },
    en: {
      pricing: {
        introBadge: "🎉 First 2 months 30% off",
        introNote: "{intro}/mo for the first 2 months, then {regular}/mo",
        introAnnualNote: "Annual billing saves 20% · the first-2-months offer applies to monthly billing only",
        introTitle: "First 2 months 30% off"
      },
      intro: { starter: "$13.30", pro: "$27.30", agency: "$69.30" }
    },
    ja: {
      pricing: {
        introBadge: "🎉 初回2か月 30%オフ",
        introNote: "最初の2か月は{intro}/月、その後は{regular}/月",
        introAnnualNote: "年払いは20%オフ · 初回2か月割引は月払いのみ",
        introTitle: "初回2か月 30%オフ"
      },
      intro: { starter: "¥2,030", pro: "¥4,130", agency: "¥10,430" }
    },
    "zh-CN": {
      pricing: {
        introBadge: "🎉 首次订阅前2个月7折",
        introNote: "前2个月每月{intro}，之后每月{regular}",
        introAnnualNote: "年付省20% · 首2个月优惠仅适用于月付",
        introTitle: "首次订阅前2个月7折"
      },
      intro: { starter: "¥97", pro: "¥195", agency: "¥489" }
    },
    "zh-TW": {
      pricing: {
        introBadge: "🎉 首次訂閱前2個月7折",
        introNote: "前2個月每月{intro}，之後每月{regular}",
        introAnnualNote: "年付省20% · 首2個月優惠僅適用於月付",
        introTitle: "首次訂閱前2個月7折"
      },
      intro: { starter: "NT$410", pro: "NT$830", agency: "NT$2,090" }
    },
    es: {
      pricing: {
        introBadge: "🎉 Primeros 2 meses 30 % de descuento",
        introNote: "{intro}/mes los 2 primeros meses; luego {regular}/mes",
        introAnnualNote: "El pago anual ahorra un 20 % · la oferta de 2 meses solo aplica al pago mensual",
        introTitle: "Primeros 2 meses 30 % de descuento"
      },
      intro: { starter: "12 €", pro: "25 €", agency: "62 €" }
    },
    de: {
      pricing: {
        introBadge: "🎉 Erste 2 Monate 30 % Rabatt",
        introNote: "Erste 2 Monate {intro}/Monat, danach {regular}/Monat",
        introAnnualNote: "Jährliche Zahlung spart 20 % · das Angebot für 2 Monate gilt nur monatlich",
        introTitle: "Erste 2 Monate 30 % Rabatt"
      },
      intro: { starter: "12 €", pro: "25 €", agency: "62 €" }
    },
    fr: {
      pricing: {
        introBadge: "🎉 2 premiers mois : -30 %",
        introNote: "{intro}/mois les 2 premiers mois, puis {regular}/mois",
        introAnnualNote: "Le paiement annuel économise 20 % · l'offre 2 mois ne vaut que pour le mensuel",
        introTitle: "2 premiers mois : -30 %"
      },
      intro: { starter: "12 €", pro: "25 €", agency: "62 €" }
    },
    pt: {
      pricing: {
        introBadge: "🎉 Primeiros 2 meses com 30% de desconto",
        introNote: "{intro}/mês nos 2 primeiros meses, depois {regular}/mês",
        introAnnualNote: "O pagamento anual economiza 20% · a oferta de 2 meses vale para pagamento mensal",
        introTitle: "Primeiros 2 meses com 30% de desconto"
      },
      intro: { starter: "R$69", pro: "R$139", agency: "R$349" }
    },
    vi: {
      pricing: {
        introBadge: "🎉 2 tháng đầu giảm 30%",
        introNote: "2 tháng đầu {intro}/tháng, sau đó {regular}/tháng",
        introAnnualNote: "Thanh toán theo năm tiết kiệm 20% · ưu đãi 2 tháng chỉ áp dụng cho gói tháng",
        introTitle: "2 tháng đầu giảm 30%"
      },
      intro: { starter: "335.000₫", pro: "685.000₫", agency: "1.735.000₫" }
    }
  };
  ["AP_I18N_A", "AP_I18N_B"].forEach(function (g) {
    var o = window[g];
    if (!o) return;
    Object.keys(o).forEach(function (lang) {
      var e = extra[lang];
      if (!e || !o[lang]) return;
      o[lang].pricing = Object.assign({}, o[lang].pricing, e.pricing);
      if (o[lang].meta) o[lang].meta.intro = e.intro;
    });
  });
})();
