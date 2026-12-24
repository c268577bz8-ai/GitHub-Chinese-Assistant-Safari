const control = document.getElementById("enabled");
const status = document.getElementById("statusText");
const KEY = "gcaEnabled";
function show(enabled) { control.checked = enabled; status.textContent = enabled ? "中文翻译已开启" : "翻译已暂停"; }
control.disabled = true;
(async () => {
  try { const value = await browser.storage.local.get(KEY); show(value[KEY] !== false); }
  catch (_) { status.textContent = "读取设置失败，请重试"; }
  finally { control.disabled = false; }
})();
control.addEventListener("change", async () => {
  const enabled = control.checked;
  control.disabled = true;
  try { await browser.storage.local.set({ [KEY]: enabled }); show(enabled); }
  catch (_) { control.checked = !enabled; status.textContent = "保存设置失败，请重试"; }
  finally { control.disabled = false; }
});
