const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
let demoProfiles = 0;
let toastTimer;

const viewInfo = {
  overview: ["Обзор системы", "Состояние инфраструктуры Sigma VPN в одном месте."],
  servers: ["Серверы", "Планируемые локации и подключение VPN-узлов."],
  profiles: ["Профили", "Демо-профили клиентов. Реальные конфигурации пока не выдаются."],
  users: ["Пользователи", "Раздел управления пользователями появится после подключения API."],
  analytics: ["Статистика", "Метрики появятся после подключения серверов и телеметрии."],
  settings: ["Настройки", "Параметры проекта и будущей серверной интеграции."]
};

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function logActivity(title, detail) {
  const list = $("#activityList");
  const empty = list.querySelector(".empty-activity");
  if (empty) empty.remove();
  const item = document.createElement("div");
  item.className = "activity-entry";
  item.style.cssText = "width:100%;display:flex;gap:10px;align-items:flex-start;padding:11px 0;border-bottom:1px solid #211e30";
  const mark = document.createElement("span");
  mark.textContent = "•";
  mark.style.cssText = "color:#ad8aff;font-size:20px;line-height:12px";
  const copy = document.createElement("span");
  copy.style.cssText = "display:grid;gap:4px";
  const strong = document.createElement("strong");
  strong.textContent = title;
  strong.style.cssText = "font-size:11px";
  const small = document.createElement("small");
  small.textContent = detail + " · только в этой вкладке";
  small.style.cssText = "font-size:10px;color:#817b91";
  copy.append(strong, small);
  item.append(mark, copy);
  list.prepend(item);
}
function openModal(title, body) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = body;
  $("#modalBackdrop").hidden = false;
}
function closeModal() { $("#modalBackdrop").hidden = true; }

function showView(view) {
  const info = viewInfo[view] || viewInfo.overview;
  $("#crumb").textContent = info[0];
  $("#pageTitle").textContent = info[0];
  $("#pageSubtitle").textContent = info[1];
  $$(".nav-item[data-view]").forEach(button => button.classList.toggle("active", button.dataset.view === view));
  const contentGrid = $(".content-grid");
  const bottomGrid = $(".bottom-grid");
  const metricGrid = $(".metric-grid");
  const notice = $(".notice");
  const headingButton = $("#addServerBtn");
  const isOverview = view === "overview";
  [contentGrid, bottomGrid, metricGrid, notice].forEach(el => el.hidden = !isOverview);
  headingButton.hidden = view !== "servers" && view !== "overview";
  if (!isOverview) {
    contentGrid.hidden = false;
    contentGrid.innerHTML = '<article class="panel section-placeholder" style="grid-column:1/-1"><strong>' + info[0] + '</strong><p>' + (view === "servers" ? "Здесь будут реальные VPN-узлы, их регионы, протоколы, доступность и состояние UDP. Пока серверы не подключены." : view === "profiles" ? "Здесь появится список клиентских профилей и управление их сроком действия. Настоящие секреты будут создаваться только на защищённом сервере." : view === "users" ? "Управление аккаунтами будет доступно после появления безопасной авторизации и серверной базы данных." : view === "analytics" ? "Графики трафика, задержки и успешности подключений появятся после интеграции телеметрии." : "Настройки API, политики доступа, ротация секретов и журнал безопасности будут доступны после подключения backend.") + '</p></article>';
    bottomGrid.hidden = true;
    metricGrid.hidden = true;
    notice.hidden = true;
  } else {
    contentGrid.innerHTML = originalContentGrid;
    bottomGrid.hidden = false;
    metricGrid.hidden = false;
    notice.hidden = $("#dismissNotice").dataset.dismissed === "true";
  }
  $("#sidebar").classList.remove("open");
}
const originalContentGrid = $(".content-grid").innerHTML;

$$(".nav-item[data-view]").forEach(button => button.addEventListener("click", () => showView(button.dataset.view)));
$$(".text-button[data-view]").forEach(button => button.addEventListener("click", () => showView(button.dataset.view)));
$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#closeModal").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", event => { if (event.target === $("#modalBackdrop")) closeModal(); });
$("#dismissNotice").addEventListener("click", () => {
  $("#noticeDismissed").hidden = true;
  $("#dismissNotice").dataset.dismissed = "true";
  $(".notice").hidden = true;
});
$("#helpBtn").addEventListener("click", () => openModal("О проекте", '<p class="modal-copy">Sigma VPN Control — демонстрационная панель будущего VPN-сервиса. Сейчас она работает только в браузере и не подключена к VPN-инфраструктуре. Не вводи сюда реальные пароли, приватные ключи или токены.</p><div class="modal-note">Публичный интерфейс не должен содержать административные секреты. Авторизация и API будут реализованы отдельно.</div>'));
$("#addServerBtn").addEventListener("click", () => openModal("Добавить VPN-узел", '<p class="modal-copy">Сейчас серверы не создаются из панели: для этого нужен реальный хост и установленное сетевое ядро. Ниже — только предварительная карточка планирования.</p><form class="form-grid" id="serverForm"><div class="field"><label for="serverCountry">Планируемая страна</label><select id="serverCountry"><option>Германия</option><option>Франция</option><option>Нидерланды</option></select></div><div class="field"><label for="serverRegion">Город / регион</label><input id="serverRegion" placeholder="Например, Frankfurt" required></div><div class="field"><label for="serverProtocol">Планируемый протокол</label><select id="serverProtocol"><option>Hysteria2</option><option>VLESS + REALITY</option><option>Shadowsocks</option></select></div><div class="modal-note">Запись останется только в текущем сеансе браузера. Это не аренда и не запуск сервера.</div><div class="modal-actions"><button type="button" class="secondary-button" id="cancelServer">Отмена</button><button class="primary-button" type="submit">Добавить в план</button></div></form>'));
$("#createProfileBtn").addEventListener("click", () => openModal("Создать демо-профиль", '<p class="modal-copy">Показываем будущий сценарий выдачи профиля. Настоящий ключ не создаётся, потому что сервер управления ещё не подключён.</p><form class="form-grid" id="profileForm"><div class="field"><label for="profileCountry">Страна</label><select id="profileCountry"><option>Германия</option><option>Франция</option><option>Нидерланды</option></select></div><div class="field"><label for="profileProtocol">Протокол</label><select id="profileProtocol"><option>Hysteria2</option><option>VLESS + REALITY</option></select></div><div class="field"><label for="profileLabel">Название профиля</label><input id="profileLabel" placeholder="Например, Android test" maxlength="32" required></div><div class="modal-note">В рабочей версии сервер будет создавать и хранить секреты. Они не должны попадать в публичный GitHub или клиентский JavaScript.</div><div class="modal-actions"><button type="button" class="secondary-button" id="cancelProfile">Отмена</button><button class="primary-button" type="submit">Создать демо-запись</button></div></form>'));
$("#configureApiBtn").addEventListener("click", () => openModal("План подключения API", '<p class="modal-copy">Для настоящей генерации конфигураций потребуется отдельный backend:</p><div class="form-grid"><div class="roadmap-item done"><i>1</i><span><strong>Авторизация администратора</strong><small>Защищённый вход и роли</small></span></div><div class="roadmap-item current"><i>2</i><span><strong>API управления узлами</strong><small>Проверка состояния серверов</small></span></div><div class="roadmap-item"><i>3</i><span><strong>Генерация профилей</strong><small>Секреты на сервере, не в браузере</small></span></div><div class="roadmap-item"><i>4</i><span><strong>Выдача приложению</strong><small>Короткоживущая авторизованная выдача</small></span></div></div><div class="modal-note">Не публикуй API-токены, приватные ключи и пароли в этом репозитории.</div>'));
$("#securityBtn").addEventListener("click", () => openModal("Правила безопасности", '<div class="form-grid"><p class="modal-copy">1. Приватные ключи создаются и хранятся только на сервере.<br>2. В GitHub хранятся только исходники и примеры без секретов.<br>3. Админ-панель закрывается авторизацией и ограничением доступа.<br>4. API использует HTTPS, проверку прав и журналирование действий.<br>5. Клиент получает только собственный профиль, а не ключи других пользователей.</p><div class="modal-note">Эта демо-версия не принимает реальные секреты и не выполняет VPN-подключения.</div></div>'));

document.addEventListener("submit", event => {
  if (event.target.id === "serverForm") {
    event.preventDefault();
    const country = $("#serverCountry").value;
    const region = $("#serverRegion").value.trim();
    const protocol = $("#serverProtocol").value;
    logActivity("Добавлена планируемая локация", country + " · " + region + " · " + protocol);
    closeModal();
    showToast("Добавлено в план — сервер не запущен");
  }
  if (event.target.id === "profileForm") {
    event.preventDefault();
    demoProfiles += 1;
    $("#profileCount").textContent = String(demoProfiles);
    const label = $("#profileLabel").value.trim();
    const country = $("#profileCountry").value;
    const protocol = $("#profileProtocol").value;
    logActivity("Создан демо-профиль", label + " · " + country + " · " + protocol);
    closeModal();
    showToast("Демо-запись создана. Реальный ключ не выдавался.");
  }
});
document.addEventListener("click", event => {
  if (event.target.id === "cancelServer" || event.target.id === "cancelProfile") closeModal();
});
