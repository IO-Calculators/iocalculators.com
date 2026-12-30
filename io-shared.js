(function () {
  var EXACT_LINKS = {
    "Age Calculator": "/age-calculator.html",
    "Scientific Calculator": "/scientific-calculator.html",
    "Day Counter": "/day-counter-calculator.html"
  };

  window.IO_CATEGORIES = [
    {
      title: "Financial Calculators",
      route: "/financial-calculator.html",
      items: [
        "Mortgage Calculator", "Auto Loan Calculator", "Payment Calculator", "Amortization Calculator",
        "Loan Calculator", "Compound Interest Calculator", "Savings Calculator", "ROI Calculator",
        "Retirement Calculator", "401K Calculator", "Sales Tax Calculator", "Income Tax Calculator"
      ]
    },
    {
      title: "Fitness and Health Calculators",
      route: "/fitness-and-health-calculator.html",
      items: [
        "BMI Calculator", "Calorie Calculator", "Body Fat Calculator", "BMR Calculator",
        "Ideal Weight Calculator", "Pace Calculator", "Pregnancy Calculator", "Due Date Calculator",
        "Ovulation Calculator", "Macro Calculator", "TDEE Calculator"
      ]
    },
    {
      title: "Math Calculators",
      route: "/math-calculator.html",
      items: [
        "Scientific Calculator", "Fraction Calculator", "Percentage Calculator", "Random Number Generator",
        "Quadratic Formula Calculator", "Exponent Calculator", "Binary Calculator", "Hex Calculator",
        "Standard Deviation Calculator", "Probability Calculator", "Triangle Calculator", "Volume Calculator", "Area Calculator"
      ]
    },
    {
      title: "Other Calculators",
      route: "/other-calculator.html",
      items: [
        "Age Calculator", "Date Calculator", "Time Calculator", "Hours Calculator", "Time Duration Calculator",
        "Day Counter", "IP Subnet Calculator", "Password Generator", "Base64 Encode / Decode", "URL Encode / Decode",
        "Concrete Calculator", "Square Footage Calculator", "GPA Calculator", "Tip Calculator", "Sleep Calculator",
        "Roman Numeral Converter", "Fuel Cost Calculator", "Dice Roller", "Love Calculator"
      ]
    }
  ];

  window.ioSlugify = function (name) {
    if (EXACT_LINKS[name]) return EXACT_LINKS[name];
    return "/" + String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + ".html";
  };

  function mountShell() {
    var host = document.getElementById("ioShell");
    if (!host) return;
    var title = host.getAttribute("data-title") || "IO Calculators";
    var crumb = host.getAttribute("data-crumb") || "home";
    var inner = host.innerHTML;

    host.outerHTML =
      '<header class="calc-header">' +
        '<button aria-label="Menu" class="menu-btn" onclick="ioToggleDrawer()" type="button"><span></span><span></span><span></span></button>' +
        '<div class="brand-title"><a href="/"><span class="brand-io">IO</span><span class="brand-calc">Calculators</span></a></div>' +
        '<div class="header-live-clock" id="ioLiveClock">00:00:00</div>' +
        '<nav class="drawer-nav" id="ioDrawer">' +
          '<a href="/">Home</a>' +
          '<a href="/financial-calculator.html">Financial Calculators</a>' +
          '<a href="/fitness-and-health-calculator.html">Fitness &amp; Health Calculators</a>' +
          '<a href="/math-calculator.html">Math Calculators</a>' +
          '<a href="/other-calculator.html">Other Calculators</a>' +
          '<a href="/sitemap.html">Sitemap</a>' +
          '<a href="/about-us.html">About Us</a>' +
        '</nav>' +
      '</header>' +
      '<main class="io-wrap">' +
        '<div class="io-breadcrumb">' + crumb + '</div>' +
        '<h1 class="io-title">' + title + '</h1>' +
        inner +
      '</main>' +
      '<footer class="site-footer">' +
        '<div class="footer-links-row">' +
          '<a href="/about-us.html">about us</a><span>|</span>' +
          '<a href="/sitemap.html">sitemap</a><span>|</span>' +
          '<a href="/terms.html">terms of use</a><span>|</span>' +
          '<a href="/privacy-policy.html">privacy policy</a>' +
        '</div>' +
        '<div class="footer-copy-line">&#169; 2020 - 2026 <a href="/">IO Calculators</a></div>' +
      '</footer>';
  }

  window.ioToggleDrawer = function () {
    var d = document.getElementById("ioDrawer");
    if (d) d.classList.toggle("open");
  };

  function tick() {
    var el = document.getElementById("ioLiveClock");
    if (!el) return;
    var n = new Date();
    var p = function (v) { return String(v).padStart(2, "0"); };
    el.textContent = p(n.getHours()) + ":" + p(n.getMinutes()) + ":" + p(n.getSeconds());
  }

  mountShell();
  tick();
  setInterval(tick, 1000);
})();
