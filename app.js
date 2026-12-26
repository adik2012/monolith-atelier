"use strict";

const CONFIG = { orderMode: "demo" };

const TARIFFS = {
  layouts: {
    L_STRAIGHT: { name: "Прямая кухня", K_layout_pct: 100, A_layout: 0, lead_time_days: 20 },
    L_CORNER: { name: "Угловая Г-образная", K_layout_pct: 108, A_layout: 12000, lead_time_days: 24 },
    L_USHAPE: { name: "П-образная кухня", K_layout_pct: 112, A_layout: 22000, lead_time_days: 26 },
    L_ISLAND: { name: "Кухня с островом", K_layout_pct: 115, A_layout: 35000, lead_time_days: 28 },
    L_WARDROBE: { name: "Встроенный шкаф / Гардеробная в потолок", K_layout_pct: 100, A_layout: 0, lead_time_days: 18 }
  },
  height_tiers: {
    H_STD: { name: "Стандартная двухъярусная (до 2400 мм)", K_height_pct: 100 },
    H_CEILING: { name: "В потолок с 3-м ярусом антресолей (до 2950 мм, +35% полезного объема)", K_height_pct: 122 }
  },
  facades: {
    F_SOFT: { name: "МДФ Soft-Touch с лазерной PUR-кромкой", R_facade: 44000 },
    F_ENAMEL: { name: "Многослойная матовая эмаль (7 слоев RAL/NCS с ручной полировкой)", R_facade: 56000 },
    F_FENIX: { name: "Итальянский нано-пластик Fenix NTM & натуральный шпон американского ореха", R_facade: 68000 }
  },
  tops: {
    T_HPL: { name: "Влагостойкий HPL-компакт с еврозапилом", R_top: 14000 },
    T_ACRYLIC: { name: "Искусственный акриловый камень Grandex (бесшовная склейка)", R_top: 24000 },
    T_QUARTZ: { name: "Кварцевый агломерат (защита от порезов ножом и горячей посуды до 280°C)", R_top: 34000 },
    T_NONE: { name: "Без столешницы (для гардеробных, шкафов или под столешницу заказчика)", R_top: 0 }
  },
  hardware: {
    H_COMFORT: { name: "Комплект «Инженерный Комфорт» (скрытые направляющие с доводчиками, нагрузка до 30 кг)", R_hw: 11000 },
    H_BLUM: { name: "Комплект «Премиум Австрия/Германия» (Blum Legrabox / Aventos HF, Hettich, нагрузка до 50 кг, 100 000 циклов)", R_hw: 22000 }
  },
  addons: {
    OPT_LED: { name: "Врезная теплая LED-подсветка 3000K в алюминиевом профиле с бесконтактным ИК-датчиком взмаха", price: 18000 },
    OPT_GLASS: { name: "Витрина в черном анодированном профиле со стеклом Stopsol / рифленым стеклом Flutes", price: 28000 },
    OPT_SINK_UNDER: { name: "Узел подстольного монтажа мойки с герметизацией и гигиеническим алюминиевым поддоном в базу", price: 14000 }
  },
  gifts: {
    GIFT_BLUEPRINT: {
      name: "Инженерная схема разводки электрики, розеток и водорозеток для ваших строителей",
      specName: "Инженерная схема разводки электрики, розеток и водорозеток"
    },
    GIFT_SINK: {
      name: "Глубокая кварцевая мойка подстольного монтажа в цвет столешницы",
      specName: "Глубокая кварцевая мойка подстольного монтажа в цвет столешницы"
    },
    GIFT_ORGANIZER: {
      name: "Металлический лоток-органайзер антрацит в ящик 600–800 мм",
      specName: "Металлический лоток-органайзер антрацит в ящик 600–800 мм"
    }
  }
};

const PROJECTS = {
  "M-01": {
    badgeLabel: "М-01 «Базальт & Американский орех»",
    payload: {
      layout: "L_ISLAND",
      length_dm: 40,
      height_tier: "H_CEILING",
      facade: "F_FENIX",
      top: "T_QUARTZ",
      hardware: "H_BLUM",
      addons: ["OPT_LED", "OPT_GLASS"]
    }
  },
  "M-02": {
    badgeLabel: "М-02 «Кашемир & Темный кварц»",
    payload: {
      layout: "L_CORNER",
      length_dm: 35,
      height_tier: "H_CEILING",
      facade: "F_ENAMEL",
      top: "T_ACRYLIC",
      hardware: "H_BLUM",
      addons: ["OPT_LED", "OPT_SINK_UNDER"]
    }
  },
  "M-03": {
    badgeLabel: "М-03 «Графит Софт & Дуб Табак»",
    payload: {
      layout: "L_STRAIGHT",
      length_dm: 30,
      height_tier: "H_CEILING",
      facade: "F_SOFT",
      top: "T_HPL",
      hardware: "H_COMFORT",
      addons: ["OPT_LED"]
    }
  },
  "M-04": {
    badgeLabel: "М-04 «Терракота & Сланец»",
    payload: {
      layout: "L_USHAPE",
      length_dm: 45,
      height_tier: "H_CEILING",
      facade: "F_FENIX",
      top: "T_QUARTZ",
      hardware: "H_BLUM",
      addons: ["OPT_LED", "OPT_GLASS", "OPT_SINK_UNDER"]
    }
  },
  "M-05": {
    badgeLabel: "М-05 «Монолит Glass»",
    payload: {
      layout: "L_WARDROBE",
      length_dm: 35,
      height_tier: "H_CEILING",
      facade: "F_FENIX",
      top: "T_NONE",
      hardware: "H_BLUM",
      addons: ["OPT_LED", "OPT_GLASS"]
    }
  },
  "M-06": {
    badgeLabel: "М-06 «Орех & Черный мат»",
    payload: {
      layout: "L_WARDROBE",
      length_dm: 25,
      height_tier: "H_CEILING",
      facade: "F_SOFT",
      top: "T_NONE",
      hardware: "H_COMFORT",
      addons: ["OPT_LED"]
    }
  }
};

function calculateEstimate(params) {
  if (params === null || typeof params !== "object" || Array.isArray(params)) {
    throw new TypeError("Estimate parameters must be an object.");
  }

  const { layout, length_dm, height_tier, facade, top, hardware, addons, promo_code } = params;
  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  if (!hasOwn(TARIFFS.layouts, layout)) {
    throw new RangeError("Invalid layout code.");
  }
  if (!Number.isInteger(length_dm) || length_dm < 15 || length_dm > 80 || length_dm % 5 !== 0) {
    throw new RangeError("length_dm must be an integer from 15 to 80 in steps of 5.");
  }
  if (!hasOwn(TARIFFS.height_tiers, height_tier)) {
    throw new RangeError("Invalid height_tier code.");
  }
  if (!hasOwn(TARIFFS.facades, facade)) {
    throw new RangeError("Invalid facade code.");
  }
  if (!hasOwn(TARIFFS.tops, top)) {
    throw new RangeError("Invalid top code.");
  }
  if (!hasOwn(TARIFFS.hardware, hardware)) {
    throw new RangeError("Invalid hardware code.");
  }
  if (!Array.isArray(addons)) {
    throw new TypeError("addons must be an array.");
  }
  if (typeof promo_code !== "string") {
    throw new TypeError("promo_code must be a string.");
  }

  const uniqueAddons = Array.from(new Set(addons));

  if (uniqueAddons.some((code) => typeof code !== "string" || !hasOwn(TARIFFS.addons, code))) {
    throw new RangeError("Invalid addon code.");
  }

  const normalizedPromo = promo_code.trim().toUpperCase();
  const layoutTariff = TARIFFS.layouts[layout];
  const corpus_cost = Math.round(
    (length_dm
      * TARIFFS.facades[facade].R_facade
      * TARIFFS.height_tiers[height_tier].K_height_pct
      * layoutTariff.K_layout_pct) / 10000000
  ) * 100 + layoutTariff.A_layout;
  const top_cost = (length_dm * TARIFFS.tops[top].R_top) / 10;
  const hardware_cost = (length_dm * TARIFFS.hardware[hardware].R_hw) / 10;
  const addons_cost = uniqueAddons.reduce((sum, code) => sum + TARIFFS.addons[code].price, 0);
  const total_price = corpus_cost + top_cost + hardware_cost + addons_cost;
  const discount_amount = normalizedPromo === "MONOLITH5"
    ? Math.round((corpus_cost * 5) / 10000) * 100
    : 0;
  const final_price = total_price - discount_amount;

  return {
    layout,
    length_dm,
    height_tier,
    facade,
    top,
    hardware,
    addons: uniqueAddons,
    promo_code: normalizedPromo,
    corpus_cost,
    top_cost,
    hardware_cost,
    addons_cost,
    total_price,
    discount_amount,
    final_price,
    lead_time_days: layoutTariff.lead_time_days
  };
}

globalThis.MonolithCalc = { CONFIG, TARIFFS, PROJECTS, calculateEstimate };

if (typeof module !== "undefined" && module.exports) {
  module.exports = globalThis.MonolithCalc;
}

if (typeof document !== "undefined") {
  const burgerButton = document.querySelector("#burger-btn");
  const mobileNav = document.querySelector("#mobile-nav");

  if (burgerButton && mobileNav) {
    const setMobileNavOpen = (isOpen) => {
      burgerButton.setAttribute("aria-expanded", String(isOpen));
      burgerButton.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
      mobileNav.setAttribute("aria-hidden", String(!isOpen));
      mobileNav.classList.toggle("is-hidden", !isOpen);
    };

    burgerButton.addEventListener("click", () => {
      setMobileNavOpen(burgerButton.getAttribute("aria-expanded") !== "true");
    });

    mobileNav.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        setMobileNavOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && burgerButton.getAttribute("aria-expanded") === "true") {
        setMobileNavOpen(false);
        burgerButton.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 1101px)").matches) {
        setMobileNavOpen(false);
      }
    });
  }

  const projectFilters = document.querySelector(".projects-filters");

  if (projectFilters) {
    projectFilters.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const filterButton = event.target.closest("button[data-filter]");

      if (!(filterButton instanceof HTMLButtonElement) || !projectFilters.contains(filterButton)) {
        return;
      }

      const selectedFilter = filterButton.dataset.filter;

      projectFilters.querySelectorAll("button[data-filter]").forEach((button) => {
        button.classList.toggle("is-active", button === filterButton);
        button.setAttribute("aria-pressed", String(button === filterButton));
      });

      document.querySelectorAll(".project-card[data-category]").forEach((card) => {
        const isVisible = selectedFilter === "all" || card.dataset.category === selectedFilter;
        card.classList.toggle("is-hidden", !isVisible);
      });
    });

    projectFilters.addEventListener("keydown", (event) => {
      if (!(event.target instanceof HTMLButtonElement)) {
        return;
      }

      const buttons = Array.from(projectFilters.querySelectorAll("button[data-filter]"));
      const currentIndex = buttons.indexOf(event.target);

      if (currentIndex < 0) {
        return;
      }

      let nextIndex = currentIndex;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % buttons.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = buttons.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      buttons[nextIndex].focus();
    });
  }

  const qualityTablist = document.querySelector(".quality-tabs");

  if (qualityTablist) {
    const qualityTabs = Array.from(qualityTablist.querySelectorAll('[role="tab"]'));

    if (qualityTabs.length > 0) {
      const activateQualityTab = (activeTab) => {
        qualityTabs.forEach((tab) => {
          const isActive = tab === activeTab;
          const panelId = tab.getAttribute("aria-controls");
          const panel = document.getElementById(panelId);

          if (!panel) {
            throw new Error(`Missing quality tab panel: ${panelId}`);
          }

          tab.classList.toggle("is-active", isActive);
          tab.setAttribute("aria-selected", String(isActive));
          tab.tabIndex = isActive ? 0 : -1;
          panel.classList.toggle("is-active", isActive);
          panel.classList.toggle("is-hidden", !isActive);
          panel.hidden = !isActive;
        });

        activeTab.focus();
      };

      qualityTablist.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
          return;
        }

        const tab = event.target.closest('[role="tab"]');

        if (tab instanceof HTMLButtonElement && qualityTabs.includes(tab)) {
          activateQualityTab(tab);
        }
      });

      qualityTablist.addEventListener("keydown", (event) => {
        if (!(event.target instanceof HTMLButtonElement)) {
          return;
        }

        const currentIndex = qualityTabs.indexOf(event.target);

        if (currentIndex < 0) {
          return;
        }

        let nextIndex = currentIndex;

        if (event.key === "ArrowRight") {
          nextIndex = (currentIndex + 1) % qualityTabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (currentIndex - 1 + qualityTabs.length) % qualityTabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = qualityTabs.length - 1;
        } else {
          return;
        }

        event.preventDefault();
        activateQualityTab(qualityTabs[nextIndex]);
      });
    }
  }

  const compareStage = document.querySelector("#compare-stage");
  const compareRange = document.querySelector("#compare-range");
  const splitPresetButtons = Array.from(document.querySelectorAll("[data-split-preset]"));

  if (compareStage && compareRange instanceof HTMLInputElement) {
    function applySplit(val) {
      const numericValue = Number(val);

      if (!Number.isFinite(numericValue)) {
        return;
      }

      const splitValue = Math.min(100, Math.max(0, Math.round(numericValue)));
      const previousSplitClasses = Array.from(compareStage.classList)
        .filter((className) => /^split-\d+$/.test(className));

      compareStage.classList.remove(...previousSplitClasses);
      compareStage.classList.add(`split-${splitValue}`);
      compareRange.value = String(splitValue);

      splitPresetButtons.forEach((button) => {
        const isActive = Number(button.dataset.splitPreset) === splitValue;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    }

    compareRange.addEventListener("input", () => {
      applySplit(compareRange.value);
    });

    splitPresetButtons.forEach((button) => {
      button.addEventListener("click", () => {
        applySplit(button.dataset.splitPreset);
      });
    });

    applySplit(compareRange.value);
  }

  const faq = document.querySelector("#faq");

  if (faq) {
    faq.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const question = event.target.closest(".faq-question");

      if (!(question instanceof HTMLButtonElement) || !faq.contains(question)) {
        return;
      }

      const targetPanelId = question.getAttribute("aria-controls");
      const targetPanel = targetPanelId ? document.getElementById(targetPanelId) : null;

      if (!(targetPanel instanceof HTMLElement)) {
        throw new Error("The FAQ question is missing its controlled panel.");
      }

      const shouldOpen = question.getAttribute("aria-expanded") !== "true";

      faq.querySelectorAll(".faq-item").forEach((item) => {
        const itemQuestion = item.querySelector(".faq-question");
        const itemPanelId = itemQuestion && itemQuestion.getAttribute("aria-controls");
        const itemPanel = itemPanelId ? document.getElementById(itemPanelId) : null;

        if (!(itemQuestion instanceof HTMLButtonElement) || !(itemPanel instanceof HTMLElement)) {
          throw new Error("The FAQ item markup is incomplete.");
        }

        const isOpen = shouldOpen && itemQuestion === question;
        itemQuestion.setAttribute("aria-expanded", String(isOpen));
        itemPanel.hidden = !isOpen;
        item.classList.toggle("is-open", isOpen);
      });
    });
  }

  const modalFocusableSelector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(", ");
  let activeModal = null;
  let modalOpener = null;

  function getModalFocusableElements(modal) {
    return Array.from(modal.querySelectorAll(modalFocusableSelector))
      .filter((element) => element instanceof HTMLElement
        && !element.hasAttribute("hidden")
        && element.getAttribute("aria-hidden") !== "true"
        && element.getClientRects().length > 0);
  }

  function closeModal(modal, restoreFocus) {
    if (!(modal instanceof HTMLElement)) {
      return;
    }

    modal.classList.add("is-hidden");
    modal.setAttribute("aria-hidden", "true");

    if (activeModal === modal) {
      activeModal = null;
      document.body.classList.remove("modal-open");
    }

    const opener = modalOpener;
    modalOpener = null;

    if (restoreFocus && opener instanceof HTMLElement && opener.isConnected) {
      opener.focus();
    }
  }

  function openModal(modalId, opener) {
    const modal = document.getElementById(modalId);

    if (!(modal instanceof HTMLElement) || !modal.classList.contains("modal-backdrop")) {
      throw new Error(`Missing modal: #${modalId}`);
    }

    if (activeModal && activeModal !== modal) {
      closeModal(activeModal, false);
    }

    modalOpener = opener instanceof HTMLElement
      ? opener
      : document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    activeModal = modal;
    modal.classList.remove("is-hidden");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(() => {
      if (activeModal !== modal) {
        return;
      }

      const focusableElements = getModalFocusableElements(modal);
      const dialog = modal.querySelector(".modal-dialog");

      if (focusableElements.length > 0) {
        focusableElements[0].focus();
      } else if (dialog instanceof HTMLElement) {
        dialog.focus();
      }
    });
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const openButton = event.target.closest("[data-open-modal]");

    if (openButton instanceof HTMLElement) {
      event.preventDefault();
      openModal(openButton.dataset.openModal, openButton);
      return;
    }

    const closeButton = event.target.closest("[data-close-modal]");

    if (closeButton && activeModal && activeModal.contains(closeButton)) {
      closeModal(activeModal, true);
      return;
    }

    if (activeModal && event.target === activeModal) {
      closeModal(activeModal, true);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!activeModal) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal(activeModal, true);
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const focusableElements = getModalFocusableElements(activeModal);
    const dialog = activeModal.querySelector(".modal-dialog");

    if (focusableElements.length === 0) {
      event.preventDefault();
      if (dialog instanceof HTMLElement) {
        dialog.focus();
      }
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && (document.activeElement === firstElement || !activeModal.contains(document.activeElement))) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && (document.activeElement === lastElement || !activeModal.contains(document.activeElement))) {
      event.preventDefault();
      firstElement.focus();
    }
  });

  const calculator = document.querySelector("#calculator");
  const calcControls = calculator && calculator.querySelector(".calc-controls");
  const estimateForm = document.querySelector("#estimate-form");

  if (calculator && calcControls && estimateForm) {
    const storageKey = "mnl_calc_v1";
    const storedFields = ["layout", "length_dm", "height_tier", "facade", "top", "hardware", "addons", "gift", "promo_code"];
    const numberFormat = new Intl.NumberFormat("ru-RU");
    const presetLabel = calculator.querySelector("#calc-active-preset");
    const lengthInput = calculator.querySelector("#calc-length-dm");
    const lengthOutput = calculator.querySelector("#calc-length-output");
    const promoInput = calculator.querySelector("#calc-promo-input");
    const promoStatus = calculator.querySelector("#calc-promo-status");
    const giftSinkInput = calculator.querySelector('input[name="gift"][value="GIFT_SINK"]');
    const estimateValue = document.querySelector("#header-estimate-value");
    const submitButton = estimateForm.querySelector("#form-submit-btn");
    const consentInput = estimateForm.querySelector("#form-consent");
    const phoneInput = estimateForm.querySelector("#form-phone");
    const nameInput = estimateForm.querySelector("#form-name");
    const commentInput = estimateForm.querySelector("#form-comment");
    const websiteInput = estimateForm.querySelector("#form-website");
    const nameError = estimateForm.querySelector("#error-name");
    const phoneError = estimateForm.querySelector("#error-phone");
    const consentError = estimateForm.querySelector("#error-consent");
    const formStatus = estimateForm.querySelector("#form-submit-status");
    const firstStep = calculator.querySelector(".calc-step");
    const projectCards = Array.from(document.querySelectorAll(".project-card[data-project]"));
    const requiredOutputIds = [
      "spec-corpus-cost",
      "spec-top-cost",
      "spec-hardware-cost",
      "spec-addons-cost",
      "spec-total-price",
      "spec-discount-row",
      "spec-discount-amount",
      "spec-final-price",
      "spec-lead-time",
      "spec-gift-name",
      "spec-config-summary"
    ];

    if (!(lengthInput instanceof HTMLInputElement)
      || !(lengthOutput instanceof HTMLOutputElement)
      || !(promoInput instanceof HTMLInputElement)
      || !(promoStatus instanceof HTMLElement)
      || !(giftSinkInput instanceof HTMLInputElement)
      || !(estimateValue instanceof HTMLElement)
      || !(submitButton instanceof HTMLButtonElement)
      || !(consentInput instanceof HTMLInputElement)
      || !(phoneInput instanceof HTMLInputElement)
      || !(nameInput instanceof HTMLInputElement)
      || !(commentInput instanceof HTMLTextAreaElement)
      || !(websiteInput instanceof HTMLInputElement)
      || !(nameError instanceof HTMLElement)
      || !(phoneError instanceof HTMLElement)
      || !(consentError instanceof HTMLElement)
      || !(formStatus instanceof HTMLElement)
      || !(firstStep instanceof HTMLFieldSetElement)
      || !(presetLabel instanceof HTMLElement)) {
      throw new Error("The calculator markup is incomplete.");
    }

    const outputs = Object.fromEntries(requiredOutputIds.map((id) => {
      const element = calculator.querySelector(`#${id}`);

      if (!(element instanceof HTMLElement)) {
        throw new Error(`Missing calculator output: #${id}`);
      }

      return [id, element];
    }));

    const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
    let saveTimer = 0;
    let promoInteracted = false;

    const formatMoney = (amount) => `${numberFormat.format(amount)} ₽`;
    const formatDiscount = (amount) => `−${formatMoney(amount)}`;
    const formatLength = (length_dm) => `${(length_dm / 10).toFixed(1).replace(".", ",")} п.м.`;

    function getCheckedValue(name) {
      const input = calculator.querySelector(`input[name="${name}"]:checked`);

      if (!(input instanceof HTMLInputElement)) {
        throw new Error(`No selected calculator value for ${name}.`);
      }

      return input.value;
    }

    function getCurrentParams() {
      const checkedAddons = Array.from(
        calculator.querySelectorAll('input[name="addons"]:checked')
      ).map((input) => input.value);

      return {
        layout: getCheckedValue("layout"),
        length_dm: Number(lengthInput.value),
        height_tier: getCheckedValue("height_tier"),
        facade: getCheckedValue("facade"),
        top: getCheckedValue("top"),
        hardware: getCheckedValue("hardware"),
        addons: checkedAddons,
        gift: getCheckedValue("gift"),
        promo_code: promoInput.value
      };
    }

    function setRadioValue(name, value) {
      const input = calculator.querySelector(`input[name="${name}"][value="${value}"]`);

      if (!(input instanceof HTMLInputElement)) {
        throw new Error(`Missing calculator control: ${name}=${value}.`);
      }

      input.checked = true;
    }

    function setControls(params) {
      setRadioValue("layout", params.layout);
      lengthInput.value = String(params.length_dm);
      setRadioValue("height_tier", params.height_tier);
      setRadioValue("facade", params.facade);
      setRadioValue("top", params.top);
      setRadioValue("hardware", params.hardware);
      setRadioValue("gift", params.gift);
      promoInput.value = params.promo_code;

      const selectedAddons = new Set(params.addons);
      calculator.querySelectorAll('input[name="addons"]').forEach((input) => {
        input.checked = selectedAddons.has(input.value);
      });
    }

    function syncChoiceCards() {
      calculator.querySelectorAll(".choice-card, .action-card").forEach((card) => {
        const input = card.querySelector("input");

        if (!(input instanceof HTMLInputElement)) {
          return;
        }

        card.classList.toggle("is-selected", input.checked);
        card.classList.toggle("is-disabled", input.disabled);
      });
    }

    function isValidStoredState(value) {
      if (value === null || typeof value !== "object" || Array.isArray(value)) {
        return false;
      }

      if (Object.keys(value).some((key) => !storedFields.includes(key))
        || storedFields.some((key) => !hasOwn(value, key))) {
        return false;
      }

      return hasOwn(TARIFFS.layouts, value.layout)
        && Number.isInteger(value.length_dm)
        && value.length_dm >= 15
        && value.length_dm <= 80
        && value.length_dm % 5 === 0
        && hasOwn(TARIFFS.height_tiers, value.height_tier)
        && hasOwn(TARIFFS.facades, value.facade)
        && hasOwn(TARIFFS.tops, value.top)
        && hasOwn(TARIFFS.hardware, value.hardware)
        && Array.isArray(value.addons)
        && value.addons.every((code) => typeof code === "string" && hasOwn(TARIFFS.addons, code))
        && hasOwn(TARIFFS.gifts, value.gift)
        && (value.promo_code === "" || value.promo_code === "MONOLITH5");
    }

    function clearStoredState() {
      try {
        window.localStorage.removeItem(storageKey);
      } catch (error) {
        console.error("Could not clear the saved calculator state.", error);
      }
    }

    function readStoredState() {
      let serialized;

      try {
        serialized = window.localStorage.getItem(storageKey);
      } catch (error) {
        console.error("Could not read the saved calculator state.", error);
        return null;
      }

      if (serialized === null) {
        return null;
      }

      let parsed;

      try {
        parsed = JSON.parse(serialized);
      } catch (error) {
        console.error("The saved calculator state is invalid JSON; resetting to M-01.", error);
        clearStoredState();
        return null;
      }

      if (!isValidStoredState(parsed)) {
        console.error("The saved calculator state failed whitelist validation; resetting to M-01.");
        clearStoredState();
        return null;
      }

      return {
        layout: parsed.layout,
        length_dm: parsed.length_dm,
        height_tier: parsed.height_tier,
        facade: parsed.facade,
        top: parsed.top,
        hardware: parsed.hardware,
        addons: Array.from(new Set(parsed.addons)),
        gift: parsed.gift,
        promo_code: parsed.promo_code
      };
    }

    function scheduleSave(params) {
      window.clearTimeout(saveTimer);
      const safeState = {
        layout: params.layout,
        length_dm: params.length_dm,
        height_tier: params.height_tier,
        facade: params.facade,
        top: params.top,
        hardware: params.hardware,
        addons: Array.from(new Set(params.addons)),
        gift: params.gift,
        promo_code: params.promo_code === "MONOLITH5" ? "MONOLITH5" : ""
      };

      saveTimer = window.setTimeout(() => {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(safeState));
        } catch (error) {
          console.error("Could not save the calculator state.", error);
        }
      }, 300);
    }

    function matchesProject(params, project) {
      const payload = project.payload;

      return params.layout === payload.layout
        && params.length_dm === payload.length_dm
        && params.height_tier === payload.height_tier
        && params.facade === payload.facade
        && params.top === payload.top
        && params.hardware === payload.hardware
        && params.addons.length === payload.addons.length
        && payload.addons.every((code) => params.addons.includes(code));
    }

    function findMatchingProject(params) {
      return Object.keys(PROJECTS).find((projectId) => matchesProject(params, PROJECTS[projectId])) || null;
    }

    function updatePreset(params) {
      const matchingProjectId = findMatchingProject(params);
      projectCards.forEach((card) => {
        card.classList.toggle("is-active", card.dataset.project === matchingProjectId);
      });

      presetLabel.textContent = matchingProjectId
        ? `Активная конфигурация: Проект ${PROJECTS[matchingProjectId].badgeLabel}`
        : "Индивидуальная конфигурация";
    }

    function updateEstimateUI(estimate, giftCode) {
      outputs["spec-corpus-cost"].textContent = formatMoney(estimate.corpus_cost);
      outputs["spec-top-cost"].textContent = formatMoney(estimate.top_cost);
      outputs["spec-hardware-cost"].textContent = formatMoney(estimate.hardware_cost);
      outputs["spec-addons-cost"].textContent = formatMoney(estimate.addons_cost);
      outputs["spec-total-price"].textContent = formatMoney(estimate.total_price);
      outputs["spec-discount-row"].classList.toggle("is-hidden", estimate.discount_amount === 0);
      outputs["spec-discount-amount"].textContent = formatDiscount(estimate.discount_amount);
      outputs["spec-final-price"].textContent = formatMoney(estimate.final_price);
      outputs["spec-lead-time"].textContent = `${estimate.lead_time_days} раб. дней`;
      outputs["spec-gift-name"].textContent = TARIFFS.gifts[giftCode].specName;
      outputs["spec-config-summary"].textContent = [
        TARIFFS.layouts[estimate.layout].name,
        formatLength(estimate.length_dm),
        TARIFFS.height_tiers[estimate.height_tier].name,
        TARIFFS.facades[estimate.facade].name,
        TARIFFS.tops[estimate.top].name,
        TARIFFS.hardware[estimate.hardware].name,
        ...estimate.addons.map((code) => TARIFFS.addons[code].name)
      ].join(" · ");
      estimateValue.textContent = formatMoney(estimate.final_price);
      lengthOutput.textContent = formatLength(estimate.length_dm);
      promoStatus.textContent = estimate.promo_code === "MONOLITH5"
        ? `Промокод применен: ${formatDiscount(estimate.discount_amount)}`
        : promoInteracted
          ? "Код не найден — смета без скидки"
          : "Привилегия новосела / архитектора: промокод MONOLITH5 (−5% на корпус и фасады)";
    }

    function recalc({ persist = true } = {}) {
      const params = getCurrentParams();
      const estimate = calculateEstimate(params);
      let giftCode = params.gift;

      giftSinkInput.disabled = estimate.total_price < 350000;

      if (giftSinkInput.disabled && giftCode === "GIFT_SINK") {
        setRadioValue("gift", "GIFT_BLUEPRINT");
        giftCode = "GIFT_BLUEPRINT";
      }

      syncChoiceCards();
      updateEstimateUI(estimate, giftCode);
      const state = { ...estimate, gift: giftCode };
      updatePreset(state);

      if (persist) {
        scheduleSave(state);
      }

      return state;
    }

    function scrollToCalculator() {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      calculator.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    function loadProject(projectId, { focus = false, scroll = false } = {}) {
      if (!hasOwn(PROJECTS, projectId)) {
        throw new RangeError(`Unknown project: ${projectId}`);
      }

      const payload = PROJECTS[projectId].payload;
      setControls({
        ...payload,
        gift: "GIFT_BLUEPRINT",
        promo_code: ""
      });
      promoInteracted = false;
      recalc();

      if (scroll) {
        scrollToCalculator();
      }
      if (focus) {
        firstStep.tabIndex = -1;
        firstStep.focus({ preventScroll: true });
      }
    }

    const initialState = readStoredState();
    promoInteracted = Boolean(initialState && initialState.promo_code);
    setControls(initialState || {
      ...PROJECTS["M-01"].payload,
      gift: "GIFT_BLUEPRINT",
      promo_code: ""
    });
    recalc();

    calcControls.addEventListener("input", (event) => {
      if (event.target === lengthInput) {
        recalc();
      }
    });

    calcControls.addEventListener("change", (event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target === lengthInput) {
        return;
      }

      if (event.target.name === "layout" && event.target.value === "L_WARDROBE") {
        setRadioValue("top", "T_NONE");
      }

      recalc();
    });

    const recalcPromo = () => {
      promoInteracted = true;
      promoInput.value = promoInput.value.trim().toUpperCase();
      recalc();
    };

    promoInput.addEventListener("input", recalcPromo);
    promoInput.addEventListener("change", recalcPromo);

    const promoButton = calculator.querySelector("#calc-promo-btn");

    if (!(promoButton instanceof HTMLButtonElement)) {
      throw new Error("Missing calculator promo button.");
    }

    promoButton.addEventListener("click", recalcPromo);

    const resetButton = calculator.querySelector("#calc-reset-btn");

    if (!(resetButton instanceof HTMLButtonElement)) {
      throw new Error("Missing calculator reset button.");
    }

    resetButton.addEventListener("click", () => {
      window.clearTimeout(saveTimer);
      clearStoredState();
      loadProject("M-01");
      window.clearTimeout(saveTimer);
      clearStoredState();
    });

    const projectsGrid = document.querySelector(".projects-grid");

    if (projectsGrid) {
      projectsGrid.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
          return;
        }

        const loadButton = event.target.closest("[data-load-project]");

        if (!(loadButton instanceof HTMLButtonElement) || !projectsGrid.contains(loadButton)) {
          return;
        }

        loadProject(loadButton.dataset.loadProject, { focus: true, scroll: true });
      });
    }

    document.querySelectorAll('[data-select-action="ACT_ENGINEER"]').forEach((actionButton) => {
      actionButton.addEventListener("click", (event) => {
        event.preventDefault();
        setRadioValue("action_type", "ACT_ENGINEER");
        syncChoiceCards();
        scrollToCalculator();
      });
    });

    phoneInput.addEventListener("input", () => {
      let digits = phoneInput.value.replace(/\D/g, "");

      if (digits.startsWith("8")) {
        digits = `7${digits.slice(1)}`;
      } else if (digits.startsWith("9")) {
        digits = `7${digits}`;
      } else if (digits.length > 0 && !digits.startsWith("7")) {
        digits = `7${digits}`;
      }

      digits = digits.slice(0, 11);
      const national = digits.startsWith("7") ? digits.slice(1) : "";
      const area = national.slice(0, 3).padEnd(3, "_");
      const firstPart = national.slice(3, 6).padEnd(3, "_");
      const secondPart = national.slice(6, 8).padEnd(2, "_");
      const thirdPart = national.slice(8, 10).padEnd(2, "_");

      phoneInput.value = digits.length === 0
        ? ""
        : `+7 (${area}) ${firstPart}-${secondPart}-${thirdPart}`;
    });

    document.querySelectorAll("[data-mode]").forEach((element) => {
      element.classList.toggle("is-hidden", element.getAttribute("data-mode") !== CONFIG.orderMode);
    });

    const formDemoWarning = estimateForm.querySelector(".form-demo-warning");

    if (!(formDemoWarning instanceof HTMLElement)) {
      throw new Error("Missing the demo-mode form warning.");
    }

    let formSubmissionPending = false;

    const updateSubmitAvailability = () => {
      submitButton.disabled = formSubmissionPending || !consentInput.checked;
    };

    function setFormStatus(message) {
      formStatus.textContent = message;
      formStatus.classList.toggle("is-hidden", message.length === 0);
    }

    function setFieldError(element, message) {
      element.textContent = message;
    }

    function validateEstimateForm() {
      let firstInvalidField = null;
      const trimmedName = nameInput.value.trim();
      const nameLength = Array.from(trimmedName).length;
      const phoneDigits = phoneInput.value.replace(/\D/g, "");

      setFieldError(nameError, "");
      setFieldError(phoneError, "");
      setFieldError(consentError, "");
      setFormStatus("");

      if (nameLength < 2 || nameLength > 60 || /[\u0000-\u001f\u007f]/.test(trimmedName)) {
        setFieldError(nameError, "Укажите имя длиной от 2 до 60 символов.");
        firstInvalidField = nameInput;
      }

      if (!/^7\d{10}$/.test(phoneDigits)) {
        setFieldError(phoneError, "Укажите корректный номер телефона.");
        firstInvalidField = firstInvalidField || phoneInput;
      }

      if (Array.from(commentInput.value.trim()).length > 200) {
        setFormStatus("Комментарий не должен превышать 200 символов.");
        firstInvalidField = firstInvalidField || commentInput;
      }

      if (websiteInput.value !== "") {
        setFormStatus("Не удалось обработать заявку.");
        return false;
      }

      if (!consentInput.checked) {
        setFieldError(consentError, "Для продолжения необходимо согласие на обработку персональных данных.");
        firstInvalidField = firstInvalidField || consentInput;
      }

      const actionInput = estimateForm.querySelector('input[name="action_type"]:checked');

      if (!(actionInput instanceof HTMLInputElement)) {
        setFormStatus("Выберите формат следующего шага.");
        return false;
      }

      const params = getCurrentParams();
      const estimate = calculateEstimate(params);
      if (params.gift === "GIFT_SINK" && estimate.total_price < 350000) {
        setFormStatus("Подарок «Глубокая кварцевая мойка» доступен при заказе от 350 000 ₽.");
        return false;
      }

      if (firstInvalidField) {
        firstInvalidField.focus();
        return false;
      }

      return true;
    }

    function updateEstimateModal(serverResponse, params, actionType, localDemo = false) {
      const estimate = serverResponse.estimate;
      const validSpecNumber = localDemo
        ? serverResponse.spec_number === "MNL-2026-DEMO"
        : typeof serverResponse.spec_number === "string" && /^MNL-\d{4}-\d{4}$/.test(serverResponse.spec_number);
      const requiredNumbers = [
        "corpus_cost",
        "top_cost",
        "hardware_cost",
        "addons_cost",
        "discount_amount",
        "total_price",
        "final_price",
        "lead_time_days"
      ];

      if (serverResponse.ok !== true
        || !["demo", "production"].includes(serverResponse.mode)
        || (localDemo && serverResponse.mode !== "demo")
        || (!localDemo && serverResponse.mode !== CONFIG.orderMode)
        || !validSpecNumber
        || estimate === null
        || typeof estimate !== "object"
        || requiredNumbers.some((key) => !Number.isSafeInteger(estimate[key]) || estimate[key] < 0)) {
        throw new Error("The server response did not contain a valid estimate.");
      }

      const modal = document.querySelector("#estimate-modal");
      const modalOutputs = {
        specNumber: modal && modal.querySelector("#modal-spec-number"),
        config: modal && modal.querySelector("#modal-config-text"),
        total: modal && modal.querySelector("#modal-total-price"),
        discountRow: modal && modal.querySelector("#modal-discount-row"),
        discountAmount: modal && modal.querySelector("#modal-discount-amount"),
        final: modal && modal.querySelector("#modal-final-price"),
        leadTime: modal && modal.querySelector("#modal-lead-time"),
        gift: modal && modal.querySelector("#modal-gift-text"),
        action: modal && modal.querySelector("#modal-action-text"),
        demoBadge: modal && modal.querySelector(".modal-demo-badge"),
        demoNote: modal && modal.querySelector(".modal-demo-note")
      };

      if (!(modal instanceof HTMLElement)
        || Object.values(modalOutputs).some((output) => !(output instanceof HTMLElement))) {
        throw new Error("The estimate modal markup is incomplete.");
      }

      const actionLabels = {
        ACT_ESTIMATE: "Зафиксировать смету на 30 дней",
        ACT_ENGINEER: "Вызвать инженера-замерщика",
        ACT_SHOWROOM: "Записаться на экскурсию в цех и шоурум"
      };

      if (!hasOwn(actionLabels, actionType)) {
        throw new Error("The selected estimate action is invalid.");
      }

      modalOutputs.specNumber.textContent = serverResponse.spec_number;
      modalOutputs.config.textContent = [
        TARIFFS.layouts[params.layout].name,
        formatLength(params.length_dm),
        TARIFFS.height_tiers[params.height_tier].name,
        TARIFFS.facades[params.facade].name,
        TARIFFS.tops[params.top].name,
        TARIFFS.hardware[params.hardware].name,
        ...params.addons.map((code) => TARIFFS.addons[code].name)
      ].join(" · ");
      modalOutputs.total.textContent = formatMoney(estimate.total_price);
      modalOutputs.discountRow.classList.toggle("is-hidden", estimate.discount_amount === 0);
      modalOutputs.discountAmount.textContent = formatDiscount(estimate.discount_amount);
      modalOutputs.final.textContent = formatMoney(estimate.final_price);
      modalOutputs.leadTime.textContent = `${estimate.lead_time_days} раб. дней`;
      modalOutputs.gift.textContent = TARIFFS.gifts[params.gift].specName;
      modalOutputs.action.textContent = actionLabels[actionType];
      modalOutputs.demoBadge.classList.toggle("is-hidden", serverResponse.mode !== "demo");
      modalOutputs.demoNote.classList.toggle("is-hidden", serverResponse.mode !== "demo");
      openModal("estimate-modal", submitButton);
    }

    estimateForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!validateEstimateForm()) {
        return;
      }

      const isStaticDemoHost = window.location.protocol === "file:"
        || window.location.hostname.toLowerCase().endsWith(".github.io");

      if (CONFIG.orderMode === "demo" && isStaticDemoHost) {
        const params = getCurrentParams();
        const estimate = calculateEstimate(params);
        updateEstimateModal({
          ok: true,
          mode: "demo",
          spec_number: "MNL-2026-DEMO",
          estimate
        }, params, getCheckedValue("action_type"), true);
        return;
      }

      if (CONFIG.orderMode !== "production") {
        setFormStatus("Демо-режим: заявка не отправлена, данные не сохранены.");
        return;
      }

      if (window.location.protocol !== "https:") {
        setFormStatus("Без защищенного соединения отправка заявки недоступна.");
        return;
      }

      const params = getCurrentParams();
      const actionInput = estimateForm.querySelector('input[name="action_type"]:checked');

      if (!(actionInput instanceof HTMLInputElement)) {
        setFormStatus("Выберите формат следующего шага.");
        return;
      }

      const payload = {
        ...params,
        promo_code: params.promo_code.trim().toUpperCase(),
        action_type: actionInput.value,
        name: nameInput.value.trim(),
        phone: phoneInput.value,
        comment: commentInput.value.trim(),
        consent: consentInput.checked,
        website: websiteInput.value
      };
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 10000);
      formSubmissionPending = true;
      updateSubmitAvailability();
      setFormStatus("");

      try {
        const response = await fetch("send.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        let serverResponse;

        try {
          serverResponse = await response.json();
        } catch (error) {
          throw new Error("The server returned an invalid response.");
        }

        if (!response.ok || serverResponse.ok !== true) {
          throw new Error("The estimate was not accepted by the server.");
        }

        updateEstimateModal(serverResponse, params, actionInput.value);
      } catch (error) {
        console.error("Estimate submission failed.", error);
        setFormStatus(error.name === "AbortError"
          ? "Сервер не ответил вовремя. Заявка не зафиксирована."
          : "Не удалось зафиксировать смету. Проверьте соединение и попробуйте позже.");
      } finally {
        window.clearTimeout(timeoutId);
        formSubmissionPending = false;
        updateSubmitAvailability();
      }
    });

    consentInput.addEventListener("change", updateSubmitAvailability);
    consentInput.addEventListener("change", () => {
      if (consentInput.checked) {
        setFieldError(consentError, "");
      }
    });
    nameInput.addEventListener("input", () => setFieldError(nameError, ""));
    phoneInput.addEventListener("input", () => setFieldError(phoneError, ""));
    updateSubmitAvailability();
  }
}
