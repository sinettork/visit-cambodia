// Open the linked entry before the browser positions the visitor on the page.
function openGuideTopic() {
  const entry = document.getElementById(location.hash.slice(1));
  if (entry instanceof HTMLDetailsElement && entry.matches(".guide-topics .topic")) {
    entry.open = true;
    entry.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

openGuideTopic();
window.addEventListener("hashchange", openGuideTopic);
