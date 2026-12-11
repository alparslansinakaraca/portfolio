/* ==========================================================
   core/include.js – HTML bileşen yükleyici (yalnızca fonksiyonlar)

   Kullanım (HTML içinde):
     <div data-include="components/layout/header.html"></div>
     <div data-include="components/layout/page-hero.html" data-title="Başlık" data-crumb="Yol"></div>

   - Yol, sayfadaki <body data-root=""> değerine göre çözülür.
   - Bileşen içindeki {{root}} ve {{anahtar}} ifadeleri data-* değerleriyle değiştirilir.
   - İç içe include desteklenir.
   ========================================================== */

/** {{anahtar}} ifadelerini değerlerle değiştirir. */
function fillTemplate(html, values) {
  return html.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => (values[key] !== undefined ? values[key] : ''));
}

/** Tek bir include elemanını ilgili HTML dosyasıyla değiştirir. */
async function includeComponent(element, root) {
  const path = element.dataset.include;
  element.removeAttribute('data-include'); // hata olursa sonsuz döngüyü önler
  try {
    const response = await fetch(root + path);
    if (!response.ok) throw new Error(response.status + ' ' + response.statusText);

    const values = { ...element.dataset, root };
    const template = document.createElement('template');
    template.innerHTML = fillTemplate(await response.text(), values);
    element.replaceWith(template.content);
  } catch (error) {
    console.error('Bileşen yüklenemedi:', path, error);
    element.textContent = 'Bileşen yüklenemedi: ' + path;
  }
}

/** Sayfadaki tüm [data-include] elemanlarını (iç içe olanlar dahil) yükler. */
async function loadIncludes() {
  const root = document.body.dataset.root || '';
  let pending = document.querySelectorAll('[data-include]');

  if (pending.length && window.location.protocol === 'file:') {
    showFileProtocolNotice();
    return false;
  }
  let depth = 0;                                   // iç içe include için güvenlik sınırı
  while (pending.length && depth++ < 10) {
    await Promise.all([...pending].map((el) => includeComponent(el, root)));
    pending = document.querySelectorAll('[data-include]');
  }
  return true;
}

/** Tarayıcılar file:// üzerinden fetch'e izin vermez; kullanıcıyı düz metinle yönlendirir (HTML içermez). */
function showFileProtocolNotice() {
  const lines = [
    'Siteyi bir sunucu üzerinden açın',
    'HTML bileşenleri tarayıcı güvenliği nedeniyle dosyaya çift tıklanarak yüklenemez. Üç kolay yol:',
    '1) Proje klasöründe "node server.js" çalıştırıp http://localhost:3000 adresini açın.',
    '2) VS Code\'da Live Server eklentisiyle index.html dosyasını açın.',
    '3) "node build.js" ile oluşan dist/ klasöründeki index.html dosyasını açın.',
  ];
  document.body.replaceChildren(...lines.map((text, i) => {
    const el = document.createElement(i === 0 ? 'h1' : 'p');
    el.textContent = text;
    el.style.cssText = 'max-width:620px;margin:1rem auto;padding:0 1.5rem;font-family:system-ui,sans-serif;line-height:1.7;color:#0F2A3A';
    if (i === 0) el.style.marginTop = '12vh';
    return el;
  }));
}
