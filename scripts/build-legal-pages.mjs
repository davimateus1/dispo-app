// Builds the public legal pages (Firebase Hosting) from the app's own
// translations, so the store links never drift from what the app shows.
// Usage: node scripts/build-legal-pages.mjs   -> writes public/
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LANGS = { pt: "Português", en: "English", es: "Español" };
const CONTACT = "davimateusga@gmail.com";
const load = (l) => JSON.parse(readFileSync(`locales/${l}.json`, "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const DELETE = {
  pt: {
    title: "Excluir sua conta do Dispo",
    intro: "Você pode excluir sua conta e todos os seus dados a qualquer momento, direto no app:",
    steps: ["Abra o Dispo e entre na sua conta.", "Vá em Perfil > Apagar Conta.", "Confirme. Sua conta e seus dados são apagados da nuvem imediatamente."],
    data: "São excluídos: perfil, registros de energia, hábitos, conquistas, configurações e preferências. Cópias residuais em backups dos provedores são eliminadas em até 30 dias.",
    partial: "Quer apagar só os seus dados e manter a conta? Vá em Perfil > Limpar Dados e confirme. São apagados os registros de energia, hábitos, lembretes, conquistas, preferências e configurações; continuam apenas o seu nome, e-mail e login, para você voltar a usar o app do zero.",
    alt: "Sem acesso ao app? Envie um e-mail de exclusão para",
    altEnd: "a partir do e-mail cadastrado. Respondemos em até 15 dias.",
  },
  en: {
    title: "Delete your Dispo account",
    intro: "You can delete your account and all your data at any time, right in the app:",
    steps: ["Open Dispo and sign in.", "Go to Profile > Delete Account.", "Confirm. Your account and data are removed from the cloud immediately."],
    data: "Deleted: profile, energy entries, habits, achievements, settings and preferences. Residual copies in provider backups are erased within 30 days.",
    partial: "Want to delete only your data and keep the account? Go to Profile > Clear Data and confirm. Energy entries, habits, reminders, achievements, preferences and settings are deleted; only your name, email and sign-in remain, so you can start over.",
    alt: "Can't access the app? Email a deletion request to",
    altEnd: "from your registered email. We reply within 15 days.",
  },
  es: {
    title: "Eliminar tu cuenta de Dispo",
    intro: "Puedes eliminar tu cuenta y todos tus datos en cualquier momento, directamente en la app:",
    steps: ["Abre Dispo e inicia sesión.", "Ve a Perfil > Eliminar Cuenta.", "Confirma. Tu cuenta y tus datos se borran de la nube de inmediato."],
    data: "Se eliminan: perfil, registros de energía, hábitos, logros, configuración y preferencias. Las copias residuales en respaldos de los proveedores se eliminan en un plazo de 30 días.",
    partial: "¿Quieres borrar solo tus datos y mantener la cuenta? Ve a Perfil > Borrar Datos y confirma. Se eliminan los registros de energía, hábitos, recordatorios, logros, preferencias y configuración; solo quedan tu nombre, correo e inicio de sesión, para empezar de cero.",
    alt: "¿Sin acceso a la app? Envía una solicitud de eliminación a",
    altEnd: "desde tu correo registrado. Respondemos en un plazo de 15 días.",
  },
};

const page = (title, body) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<style>
  :root { --bg:#F5F4FB; --card:#FFFFFF; --text:#1E1B39; --muted:#625F7D; --primary:#5B4BDB; --border:#E2E0F0; }
  @media (prefers-color-scheme: dark) { :root { --bg:#0F0E1A; --card:#1A1828; --text:#F1F0FA; --muted:#A7A4C2; --primary:#8B7CFF; --border:#2C2A42; } }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  header { background:linear-gradient(135deg,#5B4BDB,#8657F0); color:#fff; padding:40px 16px 56px; }
  header .wrap, main { max-width:760px; margin:0 auto; }
  header h1 { margin:8px 0 0; font-size:28px; line-height:1.2; }
  .brand { display:flex; align-items:center; gap:10px; font-weight:800; font-size:20px; }
  nav { display:flex; gap:8px; margin-top:16px; flex-wrap:wrap; }
  nav a { color:#fff; text-decoration:none; padding:6px 14px; border-radius:999px; background:rgba(255,255,255,.18); font-size:14px; font-weight:600; }
  main { padding:0 16px 48px; margin-top:-32px; }
  section.lang { background:var(--card); border-radius:20px; padding:24px; margin-bottom:24px; box-shadow:0 6px 24px rgba(20,15,58,.08); }
  h2 { font-size:22px; margin:0 0 4px; } h3 { font-size:16px; margin:24px 0 6px; }
  p, li { color:var(--muted); } .date { font-size:14px; }
  a { color:var(--primary); } ol { padding-left:20px; }
</style>
</head>
<body>
<header><div class="wrap">
  <div class="brand"><svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M13.5 2 4.5 13.5H11L10 22l9.5-12H13z"/></svg>Dispo</div>
  <h1>${esc(title)}</h1>
  <nav>${Object.entries(LANGS).map(([l, n]) => `<a href="#${l}">${n}</a>`).join("")}</nav>
</div></header>
<main>${body}</main>
</body>
</html>`;

// Privacy policy + terms (same text as the in-app TermsModal).
const privacy = Object.keys(LANGS)
  .map((l) => {
    const t = load(l).common.terms;
    const sections = t.sections
      .map((s) => `<h3>${esc(s.title)}</h3>${s.text.split(/\s•\s/).map((p, i) => `<p>${i ? "• " : ""}${esc(p)}</p>`).join("")}`)
      .join("\n");
    return `<section class="lang" id="${l}" lang="${l}"><h2>${esc(t.title)}</h2><p class="date">${esc(t.date)}</p>${sections}</section>`;
  })
  .join("\n");

const deletion = Object.entries(DELETE)
  .map(([l, d]) => `<section class="lang" id="${l}" lang="${l}"><h2>${esc(d.title)}</h2><p>${esc(d.intro)}</p>
<ol>${d.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><p>${esc(d.data)}</p><p>${esc(d.partial)}</p>
<p>${esc(d.alt)} <a href="mailto:${CONTACT}?subject=Dispo%20-%20account%20deletion">${CONTACT}</a> ${esc(d.altEnd)}</p></section>`)
  .join("\n");

mkdirSync("public", { recursive: true });
writeFileSync("public/privacy.html", page("Dispo — Privacidade e Termos", privacy));
writeFileSync("public/delete-account.html", page("Dispo — Excluir conta", deletion));
writeFileSync(
  "public/index.html",
  page("Dispo", `<section class="lang"><h2>Dispo</h2><p><a href="/privacy">Privacidade e Termos / Privacy &amp; Terms</a></p><p><a href="/delete-account">Excluir conta / Delete account</a></p></section>`)
);
console.log("public/ written: index.html, privacy.html, delete-account.html");
