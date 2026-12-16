/* ==========================================================================
   Larkspur Lake Lodge - contact form validation
   - Capitalizes the first letter of first name, last name, and city
   - Validates required fields, e-mail, phone (optional), and ZIP code
   - Shows a confirmation summary when the form is valid (no server needed)
   ========================================================================== */
(function () {
  "use strict";

  var form = document.getElementById("contactForm");
  if (!form) { return; }

  var result = document.getElementById("formResult");
  var keepResult = false;   // true while a successful submit is clearing the form

  /* ---------- helpers ---------- */

  // "mary-ann o'brien" -> "Mary-Ann O'Brien"
  function capitalizeWords(text) {
    var cleaned = text.trim().replace(/\s+/g, " ").toLowerCase();
    return cleaned.replace(/(^|[\s\-'])([a-zà-ÿ])/g, function (match, sep, letter) {
      return sep + letter.toUpperCase();
    });
  }

  function getField(id) { return document.getElementById(id); }

  function setError(input, message) {
    var wrapper = input.closest(".field");
    var msg = wrapper.querySelector(".error-msg");
    wrapper.classList.remove("is-valid");
    wrapper.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    msg.textContent = message;
    return false;
  }

  function setValid(input) {
    var wrapper = input.closest(".field");
    var msg = wrapper.querySelector(".error-msg");
    wrapper.classList.remove("has-error");
    wrapper.classList.add("is-valid");
    input.removeAttribute("aria-invalid");
    msg.textContent = "";
    return true;
  }

  function clearState(input) {
    var wrapper = input.closest(".field");
    wrapper.classList.remove("has-error", "is-valid");
    input.removeAttribute("aria-invalid");
    wrapper.querySelector(".error-msg").textContent = "";
  }

  /* ---------- individual validators ---------- */

  function validateName(input, label) {
    var value = input.value.trim();
    if (value === "") { return setError(input, label + " is required."); }
    if (!/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s'\-]*$/.test(value)) {
      return setError(input, label + " may contain letters, spaces, hyphens, and apostrophes only.");
    }
    input.value = capitalizeWords(value);
    return setValid(input);
  }

  function validateCity(input) {
    var value = input.value.trim();
    if (value === "") { return setError(input, "City is required."); }
    if (!/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'\-]*$/.test(value)) {
      return setError(input, "City may contain letters, spaces, periods, hyphens, and apostrophes only.");
    }
    input.value = capitalizeWords(value);
    return setValid(input);
  }

  function validateEmail(input) {
    var value = input.value.trim();
    if (value === "") { return setError(input, "E-mail address is required."); }
    var pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/;
    if (!pattern.test(value)) {
      return setError(input, "Enter a valid e-mail address, such as name@example.com.");
    }
    input.value = value.toLowerCase();
    return setValid(input);
  }

  function validateZip(input) {
    var value = input.value.trim();
    if (value === "") { return setError(input, "ZIP code is required."); }
    if (!/^\d{5}(-\d{4})?$/.test(value)) {
      return setError(input, "Enter a 5-digit ZIP code (or ZIP+4, such as 02115-1234).");
    }
    input.value = value;
    return setValid(input);
  }

  function validatePhone(input) {
    var value = input.value.trim();
    if (value === "") { clearState(input); return true; }          // phone is optional
    var digits = value.replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "1") { digits = digits.slice(1); }
    if (digits.length !== 10) {
      return setError(input, "Enter a 10-digit phone number, such as 617-555-0142.");
    }
    input.value = digits.slice(0, 3) + "-" + digits.slice(3, 6) + "-" + digits.slice(6);
    return setValid(input);
  }

  function validateState(input) {
    if (input.value === "") { return setError(input, "Please choose a state."); }
    return setValid(input);
  }

  function validateTopic(input) {
    if (input.value === "") { return setError(input, "Please choose a topic."); }
    return setValid(input);
  }

  function validateMessage(input) {
    var value = input.value.trim();
    if (value.length < 10) { return setError(input, "Please write a message of at least 10 characters."); }
    return setValid(input);
  }

  /* ---------- wire up fields ---------- */

  var fields = [
    { id: "firstName", check: function (el) { return validateName(el, "First name"); } },
    { id: "lastName",  check: function (el) { return validateName(el, "Last name"); } },
    { id: "email",     check: validateEmail },
    { id: "phone",     check: validatePhone },
    { id: "city",      check: validateCity },
    { id: "state",     check: validateState },
    { id: "zip",       check: validateZip },
    { id: "topic",     check: validateTopic },
    { id: "message",   check: validateMessage }
  ];

  fields.forEach(function (f) {
    var el = getField(f.id);
    el.addEventListener("blur", function () { f.check(el); });
    // once a field shows an error, re-check while the visitor fixes it
    el.addEventListener("input", function () {
      if (el.closest(".field").classList.contains("has-error")) { f.check(el); }
    });
    el.addEventListener("change", function () { f.check(el); });
  });

  /* ---------- submit and reset ---------- */

  function showSummary() {
    var items = [
      ["Name", getField("firstName").value + " " + getField("lastName").value],
      ["E-mail", getField("email").value],
      ["Phone", getField("phone").value || "Not provided"],
      ["Location", getField("city").value + ", " + getField("state").value + " " + getField("zip").value],
      ["Topic", getField("topic").options[getField("topic").selectedIndex].text]
    ];
    result.textContent = "";
    var heading = document.createElement("h2");
    heading.textContent = "Thank you, " + getField("firstName").value + "!";
    var intro = document.createElement("p");
    intro.textContent = "Your message was checked and is ready to send. Here is what we received:";
    var list = document.createElement("dl");
    items.forEach(function (pair) {
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      dt.textContent = pair[0];
      dd.textContent = pair[1];
      list.appendChild(dt);
      list.appendChild(dd);
    });
    result.appendChild(heading);
    result.appendChild(intro);
    result.appendChild(list);
    result.hidden = false;
    result.setAttribute("tabindex", "-1");
    result.focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var allValid = true;
    var firstInvalid = null;
    fields.forEach(function (f) {
      var el = getField(f.id);
      var ok = f.check(el);
      if (!ok && !firstInvalid) { firstInvalid = el; }
      allValid = allValid && ok;
    });
    if (!allValid) {
      result.hidden = true;
      firstInvalid.focus();
      return;
    }
    showSummary();
    keepResult = true;
    form.reset();
    keepResult = false;
    fields.forEach(function (f) { clearState(getField(f.id)); });
  });

  form.addEventListener("reset", function () {
    if (!keepResult) { result.hidden = true; }
    fields.forEach(function (f) { clearState(getField(f.id)); });
  });
})();
