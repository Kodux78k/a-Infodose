document.getElementById('sbCopy').onclick = async () => {
  const field = document.getElementById('copyText');
  try { await navigator.clipboard.writeText(field.value); statusText('Copiado'); }
  catch { field.select(); statusText(document.execCommand('copy') ? 'Copiado' : 'Selecione e copie o texto'); }
};
function statusText(message) { document.getElementById('status').textContent = message; }
