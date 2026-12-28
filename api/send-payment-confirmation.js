import { guard, cleanName, cleanText, isEmail, jsonBody } from './_guard.js';
import { db, dbReady } from './_db.js';
import { page, p, btn, facts, site } from './_tpl.js';
function cleanPhone(v){
  return String(v || "").replace(/\D/g, "");
}
function moneyText(v){
  if(v === undefined || v === null || v === "") return "—";
  return String(v);
}
function buildMessage(kind, data){
  const now = new Date().toLocaleString("fr-FR", { timeZone: "America/New_York" });
  if(kind === "payment"){
    return [
      "💳 *KOVAX ACADEMY — NOUVO PÈMAN*",
      "",
      "👤 Non: " + (data.fullName || data.name || "—"),
      "📧 Email: " + (data.email || "—"),
      "📚 Kou: " + (data.course || data.kou || "—"),
      "💰 Montan: " + moneyText(data.amount),
      "🧾 Metòd: " + (data.paymentType || data.mode || "—"),
      "🔖 Ref: " + (data.paymentId || data.ref || "—"),
      "🌎 Peyi: " + (data.country || data.peyi || "—"),
      "🕒 Dat: " + (data.date || now),
      "",
      "✅ Pèman konfime sou site Kovax."
    ].join("\n");
  }
  const cityState = [data.vil, data.eta].filter(Boolean).join(", ") || "—";
  return [
    "📝 *KOVAX ACADEMY — NOUVO ENSKRIPSYON*",
    "",
    "👤 Non: " + ((data.name || ((data.prenon || data.prenom || "") + " " + (data.nom || "")).trim()) || "—"),
    "📞 Telefòn: " + (data.telephone || data.phone || "—"),
    "📧 Email: " + (data.email || data.to_email || "—"),
    "📚 Kou: " + (data.course || data.cours || data.kou || "—"),
    "💰 Pri: " + (data.price || data.prix || "—"),
    "🌎 Peyi: " + (data.pays || data.peyi || "—"),
    "🏠 Vil/Eta: " + cityState,
    "🕒 Dat: " + now,
    "",
    "✅ Yon etidyan fè enskripsyon sou site Kovax."
  ].join("\n");
}
async function sendWhatsAppAdmin(kind, data){
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const adminPhone = cleanPhone(process.env.WHATSAPP_ADMIN_PHONE || process.env.WHATSAPP_TO);
  if(!token) throw new Error("WHATSAPP_TOKEN pa mete nan paramèt sèvè a.");
  if(!phoneNumberId) throw new Error("WHATSAPP_PHONE_NUMBER_ID pa mete nan paramèt sèvè a.");
  if(!adminPhone) throw new Error("WHATSAPP_ADMIN_PHONE oswa WHATSAPP_TO pa mete nan paramèt sèvè a.");
  const message = buildMessage(kind, data || {});
  const metaResp = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: adminPhone,
      type: "text",
      text: { preview_url: false, body: message }
    })
  });
  const metaData = await metaResp.json().catch(() => ({}));
  if(!metaResp.ok){
    const err = new Error(metaData?.error?.message || "WhatsApp message pa voye.");
    err.status = metaResp.status;
    err.details = metaData;
    throw err;
  }
  return metaData;
}

export default async function handler(req, res) {

  const raw = jsonBody(req); if (await guard(req, res, 'resi', 20, 3600, [String(raw.email || '').toLowerCase(), 6])) return;
  const d = { fullName: cleanName(raw.fullName, 120) }; for (const k of ['email', 'course', 'amount', 'paymentType', 'paymentId', 'date', 'country']) d[k] = cleanText(raw[k], 80);
  let known = !dbReady();      // resi a ale bay etidyan an sèlman si pèman an anrejistre
  for (let i = 0; i < 3 && !known; i++) { if (i) await new Promise(r => setTimeout(r, 1200)); try { known = !!d.paymentId && (await db(`payments?ref=eq.${encodeURIComponent(d.paymentId)}&select=id`)).length > 0; } catch { known = true; } }
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || 'Kovax Academy <info@kovaxacademy.com>';
  const admin = process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com';
  const studentEmail = String(d.email || '').trim();
  const fullName = String(d.fullName || 'Etidyan');
  const warnings = [];
  let adminSent=false, studentSent=false, whatsappSent=false;

  const f = { Kou: d.course, Montan: d.amount, Metòd: d.paymentType, Referans: d.paymentId, Dat: d.date };
  const html = page('Nouvo pèman', facts({ Non: fullName, Email: studentEmail, ...f, Peyi: d.country }) + btn('Wè pèman an', site('/admin#pay')), { pre: `${fullName}: ${d.amount || ''}`, why: 'Mesaj otomatik pou administratè Kovax Academy.' });
  const studentHtml = page('Nou resevwa pèman ou', p(`Bonjou ${escapeHtml(fullName)},`) + p('Mèsi! Men detay pèman ou:') + facts(f) + p('N ap voye enfòmasyon kou a sou email sa a depi pèman an verifye. Si ou gen kesyon, reponn email sa a.'), { pre: `${d.amount || ''} pou ${d.course || 'kou ou a'}. Mèsi!`, why: 'Ou resevwa mesaj sa a paske ou fè yon pèman sou sit Kovax Academy.' });

  if (!apiKey) {
    warnings.push('RESEND_API_KEY pa mete. Email peman pa voye, men WhatsApp ap eseye voye.');
  } else {
    try { const r = await sendResend(apiKey, { from, to:[admin], ...(studentEmail.includes('@') ? { reply_to: studentEmail } : {}), subject:`Nouvo pèman: ${fullName.slice(0, 80)}`, html }); if(!r.ok) warnings.push('Admin peman pa ale: '+r.text); else adminSent=true; } catch(e){ warnings.push('Admin peman error: '+e.message); }
    if (known && isEmail(studentEmail)) {
      try { const r = await sendResend(apiKey, { from, to:[studentEmail], reply_to: admin, subject:'Nou resevwa pèman ou', html:studentHtml }); if(!r.ok) warnings.push('Etidyan peman pa ale: '+r.text); else studentSent=true; } catch(e){ warnings.push('Etidyan peman error: '+e.message); }
    }
  }

  try {
    await sendWhatsAppAdmin('payment', d);
    whatsappSent = true;
  } catch(e) {
    warnings.push('WhatsApp peman pa ale: ' + (e.message || 'erè'));
  }

  if (warnings.length) console.error('[resi]', warnings.join(' ').slice(0, 400));
  return res.status(200).json({ success: true, studentSent });
}
async function sendResend(apiKey, payload){ const r = await fetch('https://api.resend.com/emails', { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${apiKey}`}, body:JSON.stringify(payload) }); const text = await r.text(); return { ok:r.ok, text, status:r.status }; }
function escapeHtml(v){ return String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
