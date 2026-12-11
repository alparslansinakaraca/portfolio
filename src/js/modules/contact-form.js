/* modules/contact-form.js – İletişim formu: doğrulama + gönderim (yalnızca fonksiyonlar) */

const FORM_RULES = {
  name:    (v) => v.trim().length >= 2 || 'Lütfen adınızı ve soyadınızı girin.',
  email:   (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Lütfen geçerli bir e-posta adresi girin.',
  phone:   (v) => v.trim() === '' || /^[+\d\s().-]{7,20}$/.test(v.trim()) || 'Lütfen geçerli bir telefon numarası girin.',
  subject: (v) => v.trim().length >= 3 || 'Lütfen bir konu girin.',
  message: (v) => v.trim().length >= 10 || 'Mesajınız en az 10 karakter olmalıdır.',
};

/** Bir alanı doğrular, hata mesajını gösterir/gizler. */
function validateField(form, name) {
  const input = form.elements[name];
  const result = FORM_RULES[name](input.value);
  const field = input.closest('.field');
  field.classList.toggle('has-error', result !== true);
  field.querySelector('.field__error').textContent = result === true ? '' : result;
  return result === true;
}

function showFormStatus(statusEl, type, text) {
  statusEl.className = 'form-status is-' + type;
  statusEl.textContent = text;
}

/** Formu API'ye gönderir; endpoint yoksa mailto ile e-posta uygulamasını açar. */
async function submitContactForm(form, data, ui) {
  const { formEndpoint, mailTo } = SITE_CONFIG.contact;

  if (formEndpoint) {
    ui.button.disabled = true; ui.label.textContent = 'Gönderiliyor...';
    try {
      const res = await fetch(formEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('İstek başarısız');
      form.reset();
      showFormStatus(ui.status, 'success', 'Teşekkürler! Mesajınız gönderildi. En kısa sürede dönüş yapacağım.');
    } catch (err) {
      showFormStatus(ui.status, 'error', 'Gönderim sırasında bir sorun oluştu. Lütfen tekrar deneyin veya doğrudan e-posta gönderin.');
    } finally {
      ui.button.disabled = false; ui.label.textContent = 'Mesajı Gönder';
    }
    return;
  }

  const body = `Ad Soyad: ${data.name}\nE-posta: ${data.email}\nTelefon: ${data.phone || '-'}\n\n${data.message}`;
  window.location.href = `mailto:${mailTo}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
  showFormStatus(ui.status, 'success', 'E-posta uygulamanız mesajınız hazır şekilde açılıyor. Teşekkürler!');
  form.reset();
}

function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const ui = {
    status: form.querySelector('.form-status'),
    button: form.querySelector('button[type="submit"]'),
    label: form.querySelector('.btn__label'),
  };
  const names = Object.keys(FORM_RULES);

  // Hizmet sayfasından gelindiyse konuyu otomatik doldur (?subject=...)
  const presetSubject = new URLSearchParams(window.location.search).get('subject');
  if (presetSubject) form.elements.subject.value = presetSubject;

  names.forEach((name) => {
    form.elements[name].addEventListener('blur', () => validateField(form, name));
    form.elements[name].addEventListener('input', () => {
      if (form.elements[name].closest('.field').classList.contains('has-error')) validateField(form, name);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ui.status.className = 'form-status';
    if (form.elements.website.value) return; // bot tuzağı

    if (!names.map((n) => validateField(form, n)).every(Boolean)) {
      showFormStatus(ui.status, 'error', 'Lütfen işaretli alanları düzeltip tekrar deneyin.');
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    delete data.website;
    submitContactForm(form, data, ui);
  });
}
