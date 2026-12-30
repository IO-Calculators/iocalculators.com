(function initIoSubpage() {
  var page = (document.body && document.body.getAttribute("data-page")) || "";
  var mount = document.getElementById("pageMount");
  var titleEl = document.getElementById("catPageTitle");
  var subEl = document.getElementById("catPageSub");
  var crumbEl = document.getElementById("catBreadcrumbBar");
  var sideEl = document.getElementById("catPageSidebar");
  if (!mount) return;

  if (typeof syncAuthHeaderLabels === "function") syncAuthHeaderLabels();

  var catMap = {
    financial: "cat-financial",
    fitness: "cat-fitness",
    math: "cat-math",
    other: "cat-other"
  };

  if (catMap[page]) {
    var catObj = getCatById(catMap[page]);
    crumbEl.innerHTML = "<a href='/'>home</a> / <span>" + catObj.slug + "</span>";
    titleEl.textContent = catObj.title;
    subEl.textContent = "Complete list of " + catObj.subSlug + " calculators.";
    mount.innerHTML = buildSubgroupsHtml(catObj);
    sideEl.innerHTML = buildQuickBoxHtml(catObj, catObj.id);
    return;
  }

  if (page === "sitemap") {
    crumbEl.innerHTML = "<a href='/'>home</a> / <span>sitemap</span>";
    titleEl.textContent = "IO Calculators Sitemap";
    subEl.style.display = "none";
    mount.innerHTML = buildSitemapHtml();
    sideEl.innerHTML = buildQuickBoxHtml(catsData[0], "");
    return;
  }

  if (page === "about") {
    crumbEl.innerHTML = "<a href='/'>home</a> / <span>about us</span>";
    titleEl.textContent = "IO Calculators";
    subEl.style.display = "none";
    mount.innerHTML = buildSingleLegalHubHtml("about")
      .replace('id="sec-terms"', 'id="terms-of-use"')
      .replace('id="sec-privacy"', 'id="privacy"')
      .replace('id="sec-contact"', 'id="contact-us"');
    sideEl.innerHTML = buildLegalSideBoxHtml("about");
    if (location.hash) {
      var target = document.querySelector(location.hash);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    }
    return;
  }

  if (page === "signin" || page === "signup" || page === "forgot") {
    var tab = page === "signup" ? "signup" : (page === "forgot" ? "forgot" : "signin");
    crumbEl.innerHTML = "<a href='/'>home</a> / <span>my account</span>";
    titleEl.textContent = page === "signup" ? "Create Account" : (page === "forgot" ? "Forgot Password" : "Sign In");
    subEl.style.display = "none";
    mount.innerHTML = buildAccountHubHtml(tab);
    sideEl.innerHTML = buildAccountSideBoxHtml(tab);
  }
})();
