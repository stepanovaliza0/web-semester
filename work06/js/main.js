/* =========================================================
   Киноафиша — вариант 9 (А, В, С)
   Все обработчики подключаются через addEventListener.
   ========================================================= */

/* ---------- Учебные данные: 8 фильмов ---------- */
const MOVIES = [
  { id: 1, title: "Весёлая смена",   genre: "Комедия",         duration: 95,  hall: "Зал 1", session: "2026-11-20T18:00" },
  { id: 2, title: "Тихий вечер",     genre: "Драма",           duration: 118, hall: "Зал 2", session: "2026-11-20T20:30" },
  { id: 3, title: "Планета океанов", genre: "Документальный",  duration: 72,  hall: "Зал 3", session: "2026-11-21T12:00" },
  { id: 4, title: "В поисках севера",genre: "Приключения",     duration: 132, hall: "Зал 1", session: "2026-11-21T16:15" },
  { id: 5, title: "Сигнал из тьмы",  genre: "Фантастика",      duration: 110, hall: "Зал 2", session: "2026-11-22T19:00" },
  { id: 6, title: "Три подруги",     genre: "Комедия",         duration: 88,  hall: "Зал 3", session: "2026-11-22T17:30" },
  { id: 7, title: "Дом у реки",      genre: "Драма",           duration: 104, hall: "Зал 1", session: "2026-11-23T20:00" },
  { id: 8, title: "Ледяной маршрут", genre: "Приключения",     duration: 124, hall: "Зал 2", session: "2026-11-23T18:45" }
];

/* =========================================================
   СЦЕНАРИЙ А. Фильтрация по жанру и максимальной длительности
   ========================================================= */
function initFilter() {
  const genreSelect = document.querySelector("#genre");
  const maxInput     = document.querySelector("#maxDuration");
  const list         = document.querySelector("#movieList");
  const status       = document.querySelector("#filterStatus");

  // Текущее состояние выбора для сценария С
  let selectedId = null;
  const state = { selectedId: null };

  function render() {
    const genre = genreSelect.value;
    const raw = maxInput.value.trim();
    const max = Number(raw);

    // Проверки: пусто/не число/вне диапазона
    if (raw === "" || !Number.isInteger(max) || max < 30 || max > 240) {
      list.replaceChildren();
      status.textContent = "Укажите длительность целым числом от 30 до 240 минут.";
      return;
    }

    const visible = MOVIES
      .filter(m => (genre === "" || m.genre === genre) && m.duration <= max)
      .sort((a, b) => a.duration - b.duration);

    list.replaceChildren();
    if (visible.length === 0) {
      status.textContent = "Фильмов по заданным условиям не найдено.";
      return;
    }

    for (const m of visible) {
      const li = document.createElement("li");
      li.dataset.id = String(m.id);
      if (m.id === state.selectedId) li.classList.add("selected");

      const left = document.createElement("span");
      left.textContent = `${m.title} — ${m.genre}, ${m.duration} мин, ${m.hall}`;

      const right = document.createElement("span");
      right.textContent = new Date(m.session).toLocaleString("ru-RU", {
        day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
      });

      li.append(left, right);
      li.addEventListener("click", () => {
        state.selectedId = m.id;
        // обновить подсветку
        list.querySelectorAll("li").forEach(el =>
          el.classList.toggle("selected", el.dataset.id === String(m.id))
        );
        // сообщить сценарию С о выборе
        document.dispatchEvent(new CustomEvent("movie:selected", { detail: m }));
      });

      list.append(li);
    }

    status.textContent = `Найдено фильмов: ${visible.length}`;
  }

  genreSelect.addEventListener("change", render);
  maxInput.addEventListener("input", render);
  render(); // первичный вывод

  return state;
}

/* =========================================================
   СЦЕНАРИЙ В. Таймер до выбранного сеанса
   ========================================================= */
function initTimer() {
  const select  = document.querySelector("#sessionSelect");
  const timeInp = document.querySelector("#sessionTime");
  const start   = document.querySelector("#startTimer");
  const stop    = document.querySelector("#stopTimer");
  const out     = document.querySelector("#timerOutput");

  // Заполнить список сеансов из MOVIES
  for (const m of MOVIES) {
    const opt = document.createElement("option");
    opt.value = String(m.id);
    opt.textContent = `${m.title} — ${m.hall}`;
    select.append(opt);
  }

  // Выбор сеанса подставляет время
  select.addEventListener("change", () => {
    const m = MOVIES.find(x => String(x.id) === select.value);
    if (m) timeInp.value = m.session;
  });

  let timerId = null;
  let target  = null;

  function parts(ms) {
    let s = Math.max(0, Math.ceil(ms / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600);  s %= 3600;
    const mi = Math.floor(s / 60);
    return `${d} д ${h} ч ${mi} мин ${s % 60} с`;
  }

  function tick() {
    const left = target - Date.now();
    if (left <= 0) {
      out.textContent = "Событие наступило";
      clearInterval(timerId);
      timerId = null;
      return;
    }
    out.textContent = parts(left);
  }

  start.addEventListener("click", () => {
    // Повторный запуск заменяет старый таймер
    if (timerId !== null) { clearInterval(timerId); timerId = null; }

    const v = timeInp.value;
    if (!v) { out.textContent = "Укажите дату и время сеанса"; return; }

    const t = new Date(v).getTime();
    if (!Number.isFinite(t)) { out.textContent = "Некорректная дата"; return; }
    if (t <= Date.now()) { out.textContent = "Событие наступило"; return; }

    target = t;
    tick();                            // сразу показать остаток
    timerId = setInterval(tick, 1000); // хранить id!
  });

  stop.addEventListener("click", () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
      out.textContent = "Таймер остановлен";
    }
  });
}

/* =========================================================
   СЦЕНАРИЙ С. Копирование названия, времени и зала
   ========================================================= */
function initCopy() {
  const info   = document.querySelector("#selectedInfo");
  const btn    = document.querySelector("#copyBtn");
  const status = document.querySelector("#copyStatus");

  let current = null;
  btn.disabled = true; // пока фильм не выбран

  document.addEventListener("movie:selected", (e) => {
    current = e.detail;
    info.textContent = `Выбран: ${current.title} — ${current.hall}, ${new Date(current.session).toLocaleString("ru-RU")}`;
    btn.disabled = false;
    status.textContent = "";
  });

  btn.addEventListener("click", async () => {
    if (!current) {
      status.textContent = "Сначала выберите фильм в списке.";
      return;
    }

    const text =
      `Фильм: ${current.title}\n` +
      `Сеанс: ${new Date(current.session).toLocaleString("ru-RU")}\n` +
      `Зал: ${current.hall}\n` +
      `Длительность: ${current.duration} мин\n` +
      `Жанр: ${current.genre}`;

    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        throw new Error("Clipboard API недоступен");
      }
      await navigator.clipboard.writeText(text);
      status.textContent = "Данные фильма скопированы в буфер обмена.";
    } catch (err) {
      status.textContent = "Скопируйте вручную: " + text;
    }
  });
}

/* =========================================================
   Инициализация всех трёх сценариев после загрузки DOM
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  initFilter();
  initTimer();
  initCopy();
});