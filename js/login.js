// Login demo - apenas salva no localStorage
(function () {
  const form = document.getElementById("login-form");
  const msg = document.getElementById("login-msg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    if (!email) return;
    localStorage.setItem("sdh:user", JSON.stringify({ email, loggedAt: Date.now() }));
    msg.textContent = `Bem-vindo, ${email}! (autenticação demo)`;
    msg.style.color = "var(--success)";
  });
})();
