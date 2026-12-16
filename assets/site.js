// Progressive enhancement only: the page is complete without this file.
(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function () {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  }

  // The loop: one panel per step
  document.querySelectorAll("[data-step]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = button.getAttribute("data-step");
      document.querySelectorAll("[data-step]").forEach(function (b) {
        b.setAttribute("aria-selected", String(b === button));
      });
      document.querySelectorAll("[data-panel]").forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-panel") !== target;
      });
    });
  });

  // Anatomy tabs
  document.querySelectorAll("[data-tab]").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var name = tab.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach(function (t) {
        t.setAttribute("aria-selected", String(t === tab));
      });
      document.querySelectorAll("[data-tabpanel]").forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-tabpanel") !== name;
      });
    });
  });

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy"));
      if (!target) return;
      var text = target.innerText;
      var done = function () {
        var original = button.textContent;
        button.textContent = "copied";
        setTimeout(function () { button.textContent = original; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  // Only the six fictional records below can enter the review note.
  var scenario = document.getElementById("scenario");
  if (scenario) {
    var expected = "02, 05";
    var save = document.getElementById("download-review");
    var checks = document.getElementById("checks");
    var decision = document.getElementById("decision");
    var note = "";

    function reviewExample(choice) {
      var rows = [];
      function finish(ready, action) {
        return { rows: rows, ready: ready, action: action };
      }
      if (choice === "sandbox") {
        rows.push(["Sandbox", "Network enabled"]);
        return finish(false, "Disable network access and verify isolation before starting any run.");
      }
      rows.push(["Sandbox", "Isolated"]);
      if (choice === "control") {
        rows.push(["Negative control", "Accepted 03"]);
        return finish(false, "The checker accepted a note without the search term. Fix the checker before testing the change.");
      }
      rows.push(["Negative control", "Rejected 03"]);

      var runs = [["A", expected], ["B", expected], ["C", expected]];
      switch (choice) {
        case "match": break;
        case "drift": runs[1][1] = "02"; break;
        case "duplicate": runs[2] = runs[0]; break;
        case "timeout": runs[1][1] = null; break;
        default: return finish(false, "Choose a scenario to view the results.");
      }
      var seen = new Set();
      for (var run of runs) {
        var id = run[0], result = run[1];
        rows.push(["Run " + id, seen.has(id) ? "Duplicate" : result || "Timed out"]);
        if (seen.has(id)) return finish(false, "Trace the repeated run ID. A copy of A cannot count as a third run.");
        if (!result) return finish(false, "Inspect the last completed step of run B. Keep the timeout in the record.");
        if (result !== expected) return finish(false, "Run B missed the lowercase match. Check how the search handles case before starting a fresh set.");
        seen.add(id);
      }
      return finish(true, "All three runs match the specification. A reviewer still needs to inspect the change before closing the task.");
    }

    function showReview() {
      var report = reviewExample(scenario.value);
      var verdict = report.ready ? "Ready for human review" : "Hold";
      checks.replaceChildren();
      report.rows.forEach(function (row) {
        var term = document.createElement("dt");
        var value = document.createElement("dd");
        term.textContent = row[0];
        value.textContent = row[1];
        checks.append(term, value);
      });
      decision.hidden = false;
      decision.classList.toggle("ready", report.ready);
      document.getElementById("task-state").textContent = report.ready ? "For review" : "On hold";
      document.getElementById("verdict").textContent = verdict;
      document.getElementById("next-action").textContent = report.action;
      note = [
        "# Note search review", "", "Fictional training example. No live tests or approvals.", "",
        "## Project tasks", "", "- Define the search rule — Done",
        "- Search note text — " + verdict, "- Publish the guide — Blocked", "",
        "## Search specification", "",
        "Find notes containing map, ignoring case. Return the IDs in order.",
        "The reviewer expects " + expected + " from these sample notes.", "",
        "- 02 Map of lakes", "- 03 Pocket guide", "- 05 map index", "",
        "## Review record", "",
        "Require an isolated sandbox, read-only inputs, no credentials and no network.",
        "Reject the wrong answer, then compare three distinct runs on identical inputs.", "",
        ...report.rows.map(function (row) { return "- " + row.join(" — "); }),
        "", "## " + verdict, "", report.action, ""
      ].join("\n");
    }

    scenario.addEventListener("change", showReview);
    save.addEventListener("click", function () {
      var url = URL.createObjectURL(new Blob([note], { type: "text/markdown;charset=utf-8" }));
      var link = document.createElement("a");
      link.download = "note-search-review.md";
      link.href = url;
      link.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    showReview();
    scenario.parentElement.hidden = false;
    save.hidden = false;
  }

  // Reveal on scroll
  var reveal = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || !reveal.length) {
    reveal.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  reveal.forEach(function (el) { io.observe(el); });
})();
