/* ====== Общие функции ====== */
function checkField(rule) {
  var span = document.getElementById(rule.err);
  var key = null;
  for (var k in rule.msg) {
    if (rule.el.validity[k]) { key = k; break; }
  }
  if (span) span.textContent = key ? rule.msg[key] : "";
  rule.el.classList.toggle("invalid", key !== null);
  return key === null;
}

function validateForm(form, rules, okId) {
  var ok = true;
  rules.forEach(function (rule) {
    if (!checkField(rule)) ok = false;
  });
  if (ok) {
    var okEl = document.getElementById(okId);
    if (okEl) okEl.hidden = false;
  }
  return ok;
}

/* ====== Простая форма: подписка ====== */
(function () {
  var form = document.getElementById("form-simple");
  if (!form) return;

  var rules = [
    { el: form.elements.email, err: "err-s-email",
      msg: { valueMissing: "Укажите e-mail.",
             typeMismatch: "Проверьте формат e-mail." } },
    { el: form.elements.name, err: "err-s-name",
      msg: { valueMissing: "Введите имя.",
             tooShort: "Имя не короче 2 символов." } },
    { el: form.elements.agree, err: "err-s-agree",
      msg: { valueMissing: "Нужно согласие на обработку данных." } }
  ];

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    validateForm(form, rules, "ok-simple");
  });
})();

/* ====== Средняя форма: регистрация ====== */
(function () {
  var form = document.getElementById("form-medium");
  if (!form) return;

  var rules = [
    { el: form.elements.fio, err: "err-m-fio",
      msg: { valueMissing: "Введите ФИО.",
             tooShort: "ФИО не короче 3 символов." } },
    { el: form.elements.email, err: "err-m-email",
      msg: { valueMissing: "Укажите e-mail.",
             typeMismatch: "Проверьте формат e-mail." } },
    { el: form.elements.phone, err: "err-m-phone",
      msg: { valueMissing: "Укажите телефон.",
             patternMismatch: "Формат: +7 (912) 345-67-89." } },
    { el: form.elements.password, err: "err-m-pass",
      msg: { valueMissing: "Введите пароль.",
             tooShort: "Пароль не короче 6 символов." } },
    { el: form.elements.password2, err: "err-m-pass2",
      msg: { valueMissing: "Повторите пароль." } },
    { el: form.elements.birth, err: "err-m-birth",
      msg: { rangeUnderflow: "Дата не раньше 1900 года.",
             rangeOverflow: "Дата не позже 2012 года." } },
    { el: form.elements.site, err: "err-m-site",
      msg: { typeMismatch: "Ссылка должна начинаться с https://." } },
    { el: form.elements.agree, err: "err-m-agree",
      msg: { valueMissing: "Подтвердите согласие с правилами." } }
  ];

  // Проверка совпадения паролей
  var pass2 = form.elements.password2;
  var pass = form.elements.password;
  pass2.addEventListener("input", function () {
    if (pass2.value && pass2.value !== pass.value) {
      pass2.setCustomValidity("Пароли не совпадают.");
    } else {
      pass2.setCustomValidity("");
    }
  });

  // Проверка группы radio: требуется выбор формата
  var formatRadio = form.querySelector('input[name="format"]');
  var formatError = document.getElementById("err-m-format");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var ok = validateForm(form, rules, "ok-medium");

    // radio
    if (formatRadio && !form.querySelector('input[name="format"]:checked')) {
      formatError.textContent = "Выберите формат журнала.";
      ok = false;
    } else {
      formatError.textContent = "";
    }

    // совпадение паролей
    if (pass2.value && pass2.value !== pass.value) {
      document.getElementById("err-m-pass2").textContent = "Пароли не совпадают.";
      pass2.classList.add("invalid");
      ok = false;
    }

    if (ok) document.getElementById("ok-medium").hidden = false;
  });
})();

/* ====== Сложная форма: заявка на статью ====== */
(function () {
  var form = document.getElementById("form-hard");
  if (!form) return;

  var rules = [
    { el: form.elements.author, err: "err-h-author",
      msg: { valueMissing: "Введите автора.",
             tooShort: "ФИО не короче 3 символов." } },
    { el: form.elements.email, err: "err-h-email",
      msg: { valueMissing: "Укажите e-mail.",
             typeMismatch: "Проверьте формат e-mail." } },
    { el: form.elements.title, err: "err-h-title",
      msg: { valueMissing: "Введите название статьи.",
             tooShort: "Название не короче 5 символов." } },
    { el: form.elements.rubric, err: "err-h-rubric",
      msg: { valueMissing: "Выберите рубрику." } },
    { el: form.elements.pages, err: "err-h-pages",
      msg: { valueMissing: "Укажите объём.",
             rangeUnderflow: "Минимум 3 страницы.",
             rangeOverflow: "Максимум 40 страниц.",
             stepMismatch: "Только целое число страниц." } },
    { el: form.elements.date, err: "err-h-date",
      msg: { valueMissing: "Укажите дату сдачи.",
             rangeUnderflow: "Дата не раньше 01.01.2026." } },
    { el: form.elements.time, err: "err-h-time",
      msg: { valueMissing: "Укажите время звонка.",
             rangeUnderflow: "Не раньше 09:00.",
             rangeOverflow: "Не позже 20:00." } },
    { el: form.elements.promo, err: "err-h-code",
      msg: { patternMismatch: "Промокод: 4–8 заглавных букв и цифр." } },
    { el: form.elements.about, err: "err-h-about",
      msg: { valueMissing: "Напишите аннотацию.",
             tooShort: "Аннотация не короче 50 символов.",
             tooLong: "Аннотация не длиннее 600 символов." } },
    { el: form.elements.agree, err: "err-h-agree",
      msg: { valueMissing: "Нужно подтвердить согласие." } }
  ];

  // Условно обязательный телефон, если выбран способ связи «Телефон»
  var contactRadios = form.querySelectorAll('input[name="contact"]');
  var phoneBlock = document.getElementById("phone-block");
  var phone = form.elements.phone;

  function syncPhone() {
    var chosen = form.querySelector('input[name="contact"]:checked');
    var isPhone = chosen && chosen.value === "phone";
    phoneBlock.hidden = !isPhone;
    phone.required = isPhone;
  }
  contactRadios.forEach(function (r) { r.addEventListener("change", syncPhone); });
  syncPhone();

  // Промокод: необязательный, но если заполнен — проверяется по pattern (встроенно)

  // Файл: расширение и размер ≤ 2 МБ
  var file = form.elements.manuscript;
  var errFile = document.getElementById("err-h-file");

  file.addEventListener("change", function () {
    errFile.textContent = "";
    file.classList.remove("invalid");
    if (!file.files.length) return;

    var f = file.files[0];
    var okExt = /\.(pdf|doc|docx)$/i.test(f.name);
    var okSize = f.size <= 2 * 1024 * 1024;

    if (!okExt) {
      errFile.textContent = "Допустимы только PDF, DOC, DOCX.";
      file.classList.add("invalid");
    } else if (!okSize) {
      errFile.textContent = "Файл больше 2 МБ.";
      file.classList.add("invalid");
    }
  });

  // Ползунок уровня сложности: показываем значение
  var level = form.elements.level;
  var levelVal = document.getElementById("h-level-val");
  level.addEventListener("input", function () {
    levelVal.textContent = level.value;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var ok = validateForm(form, rules, "ok-hard");

    // radio «Способ связи»
    var contactError = document.getElementById("err-h-contact");
    var chosen = form.querySelector('input[name="contact"]:checked');
    if (!chosen) {
      contactError.textContent = "Выберите способ связи.";
      ok = false;
    } else {
      contactError.textContent = "";
    }

    // телефон, если выбран
    if (phone.required) {
      if (!checkField({ el: phone, err: "err-h-phone",
        msg: { valueMissing: "Укажите телефон.",
               patternMismatch: "Формат: +7 (912) 345-67-89." } })) {
        ok = false;
      }
    } else {
      phone.classList.remove("invalid");
      document.getElementById("err-h-phone").textContent = "";
    }

    // файл
    if (!file.files.length) {
      errFile.textContent = "Выберите файл рукописи.";
      file.classList.add("invalid");
      ok = false;
    } else {
      var f = file.files[0];
      var okExt = /\.(pdf|doc|docx)$/i.test(f.name);
      var okSize = f.size <= 2 * 1024 * 1024;
      if (!okExt || !okSize) {
        if (!okExt) errFile.textContent = "Допустимы только PDF, DOC, DOCX.";
        else errFile.textContent = "Файл больше 2 МБ.";
        file.classList.add("invalid");
        ok = false;
      }
    }

    if (ok) document.getElementById("ok-hard").hidden = false;
  });
})();