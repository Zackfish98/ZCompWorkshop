const buttons = document.querySelectorAll(".topic-btn");
const panes = document.querySelectorAll("#info-panel [data-topic]");
const panel = document.getElementById("info-panel");
// Matches the stacked-layout breakpoint in TwoStepBootCamp.html
const stacked = window.matchMedia("(max-width: 1099px)");

function showTopic(topic) {
  panes.forEach(pane => {
    pane.hidden = pane.dataset.topic !== topic;
  });
  buttons.forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.topic === topic));
  });
}

buttons.forEach(btn => {
  btn.addEventListener("click", () => {
    // Clicking the already-open topic closes it and brings the star back
    const isOpen = btn.getAttribute("aria-pressed") === "true";
    showTopic(isOpen ? "default" : btn.dataset.topic);

    // On phones the text opens below the buttons, often off-screen
    if (!isOpen && stacked.matches) {
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
});

// ---------- Quick signup (phones) ----------
// Posts only the email/phone to the same Google Form as the full sign-up.
// Google stamps every response with its own Timestamp column in the form's
// response sheet, so no date has to be sent from here.
const FORM_ID = "1FAIpQLSejNfHp7Ig7sCuAJOrRa9v9_f5AB5l8ergO9u1ORKt1_XadkQ";
// Form fields, from the form's pre-filled link. The first is required on the
// full form, so quick signups send "NA" there. An entry with "@" goes to the
// email field, anything else to the phone field.
const NAME_ENTRY = "entry.1619866073";
const EMAIL_ENTRY = "entry.2080354822";
const PHONE_ENTRY = "entry.1978791578";
const FORM_VIEW = `https://docs.google.com/forms/d/e/${FORM_ID}/viewform?usp=header`;
const FORM_POST = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;

const quickForm = document.getElementById("quick-signup");
const quickStatus = document.getElementById("qs-status");

if (quickForm) {
  const input = quickForm.elements.contact;
  const submit = quickForm.querySelector("button");

  const setStatus = (text, linkText) => {
    quickStatus.textContent = text;
    if (linkText) {
      quickStatus.append(" ");
      const a = document.createElement("a");
      a.href = FORM_VIEW;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = linkText;
      quickStatus.append(a);
    }
  };

  quickForm.addEventListener("submit", async event => {
    event.preventDefault();
    const value = input.value.trim();
    const looksValid = value.includes("@") || value.replace(/\D/g, "").length >= 7;
    if (!looksValid) {
      setStatus("Add an email or phone number so I can reach you.");
      input.focus();
      return;
    }

    submit.disabled = true;
    setStatus("Sending…");
    try {
      // no-cors: Google doesn't allow reading the reply, but the response is
      // still recorded. A network failure is the only thing that throws.
      await fetch(FORM_POST, {
        method: "POST",
        mode: "no-cors",
        body: new URLSearchParams({
          [NAME_ENTRY]: "NA",
          [value.includes("@") ? EMAIL_ENTRY : PHONE_ENTRY]: value
        })
      });
      quickForm.reset();
      setStatus("Got it, thank you! I’ll be in touch soon.");
    } catch (err) {
      setStatus("That didn’t go through.", "Use the full form instead →");
    } finally {
      submit.disabled = false;
    }
  });
}
