// ============================================================
// SPANDANA — shared interactivity
// ============================================================

function pad(n, len){ return String(n).padStart(len, "0"); }

function generateTicket(){
  const rand = pad(Math.floor(Math.random() * 99999), 5);
  return `SPD-${rand}`;
}

document.addEventListener("DOMContentLoaded", () => {

  // ---------- Registration page only ----------
  const form = document.getElementById("regForm");
  if (!form) return;

  const ticketNoEl = document.getElementById("ticket-no");
  const ticket = generateTicket();
  if (ticketNoEl) ticketNoEl.textContent = `NO. ${ticket}`;

  // --- file upload UX ---
  const uploadBox = document.getElementById("uploadBox");
  const fileInput = document.getElementById("fileUpload");
  const uploadLabel = document.getElementById("uploadLabel");

  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files[0]) {
      uploadLabel.textContent = fileInput.files[0].name;
      uploadBox.classList.add("has-file");
    } else {
      uploadLabel.textContent = "Click to attach a file, or drag it here";
      uploadBox.classList.remove("has-file");
    }
  });

  ["dragenter", "dragover"].forEach(evt =>
    uploadBox.addEventListener(evt, (e) => { e.preventDefault(); uploadBox.classList.add("drag"); })
  );
  ["dragleave", "drop"].forEach(evt =>
    uploadBox.addEventListener(evt, (e) => { e.preventDefault(); uploadBox.classList.remove("drag"); })
  );
  uploadBox.addEventListener("drop", (e) => {
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      fileInput.files = e.dataTransfer.files;
      fileInput.dispatchEvent(new Event("change"));
    }
  });

  // --- validation helpers ---
  function setInvalid(fieldEl, invalid){
    fieldEl.classList.toggle("invalid", invalid);
  }

  function fieldWrap(input){
    return input.closest(".field");
  }

  function validateField(input){
    let valid = input.checkValidity();
    if (input.id === "contact") {
      valid = /^[0-9]{10}$/.test(input.value.trim());
    }
    if (input.id === "fileUpload") {
      valid = input.files && input.files.length > 0;
      if (valid && input.files[0].size > 5 * 1024 * 1024) valid = false;
    }
    setInvalid(fieldWrap(input), !valid);
    return valid;
  }

  [...form.querySelectorAll("input")].forEach(input => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (fieldWrap(input).classList.contains("invalid")) validateField(input);
    });
  });

  // --- submit ---
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const inputs = [...form.querySelectorAll("input")];
    const allValid = inputs.map(validateField).every(Boolean);

    if (!allValid) {
      const firstInvalid = form.querySelector(".field.invalid input, .upload-box.drag");
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const data = {
      ticket,
      fullName: form.fullName.value.trim(),
      collegeName: form.collegeName.value.trim(),
      contact: form.contact.value.trim(),
      email: form.email.value.trim(),
      fileName: fileInput.files[0] ? fileInput.files[0].name : null,
      submittedAt: new Date().toISOString()
    };

    // NOTE: There is no backend wired up yet, so nothing is persisted or emailed.
    // To actually collect entries, POST `data` (and the file) to your own endpoint,
    // e.g. a Google Form/Sheet, Formspree, or a small server — see the comment
    // in register.html for where to add the request.
    console.log("SPANDANA registration captured:", data);

    document.getElementById("confirmName").textContent = data.fullName;
    document.getElementById("confirmTicket").textContent = ticket;
    form.hidden = true;
    document.getElementById("confirmState").hidden = false;
  });
});
