export function askRejectionReason() {
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-labelledby","reject-title");
    dialog.style.cssText = "width:min(410px,92vw);box-sizing:border-box;padding:22px;border:none;border-radius:20px;background:#fff;color:#102747;box-shadow:0 12px 64px #07193166;font:15px/1.45 system-ui";
    dialog.innerHTML = `
      <style>dialog[aria-labelledby="reject-title"]::backdrop{background:#071931a8}</style>
      <form method="dialog" style="display:grid;gap:14px;text-align:left">
        <strong id="reject-title" style="font-size:21px">Rifiutare la proposta?</strong>
        <label style="display:grid;gap:6px;color:#102747">Motivazione (facoltativa)
          <textarea maxlength="240" rows="3" placeholder="Es. Preferirei una pick più alta"
            style="box-sizing:border-box;resize:vertical;width:100%;padding:12px;border:1px solid #b5c5d6;border-radius:10px;font:16px system-ui;color:#102747;background:#f7faff"></textarea>
        </label>
        <small style="color:#455c75">Solo la squadra che ha fatto l’offerta riceverà il messaggio nella notifica. Puoi lasciare il campo vuoto.</small>
        <div style="display:flex;gap:10px">
          <button autofocus value="cancel" style="flex:1;background:#edf2f7;color:#102747;padding:12px;border:none;border-radius:10px;font-weight:700">Annulla</button>
          <button value="reject" style="flex:1;background:#b62238;color:white;padding:12px;border:none;border-radius:10px;font-weight:700">Rifiuta</button>
        </div>
      </form>`;
    dialog.addEventListener("close", () => {
      const reason = dialog.querySelector("textarea").value.trim();
      dialog.remove();
      resolve(dialog.returnValue === "reject" ? reason : null);
    }, {once:true});
    document.body.append(dialog);
    dialog.showModal();
  });
}
