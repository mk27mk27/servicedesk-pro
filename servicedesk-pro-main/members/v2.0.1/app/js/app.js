(function (global) {
  "use strict";

  let categories = [];

  function element(id) {
    return document.getElementById(id);
  }

  function showView(viewName) {
    document.querySelectorAll(".view").forEach(function (view) {
      view.hidden = view.id !== viewName + "-view";
    });
    const heading = document.querySelector("#" + viewName + "-view h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
    if (viewName === "tickets") {
      ServiceDeskTickets.applyFilters();
    }
    if (viewName === "create") {
      document.getElementById("employee-id").focus();
    }
  }

  function categoryCard(category) {
    const card = document.createElement("article");
    card.className = "category-card";
    const icon = document.createElement("div");
    icon.className = "category-icon";
    icon.textContent = category.icon;
    icon.setAttribute("aria-hidden", "true");
    const heading = document.createElement("h3");
    heading.textContent = category.name;
    const description = document.createElement("p");
    description.textContent = category.description;
    const action = document.createElement("button");
    action.type = "button";
    action.className = "text-button";
    action.textContent = "Create ticket";
    action.dataset.view = "create";
    action.dataset.category = category.id;
    card.append(icon, heading, description, action);
    return card;
  }

  function renderCategories() {
    ["home-catalogue", "catalogue-list"].forEach(function (id) {
      const container = element(id);
      container.replaceChildren();
      const visible = id === "home-catalogue" ? categories.slice(0, 6) : categories;
      visible.forEach(function (category) { container.append(categoryCard(category)); });
    });

    const select = element("category");
    while (select.options.length > 1) select.remove(1);
    const filter = element("category-filter");
    while (filter.options.length > 1) filter.remove(1);
    categories.forEach(function (category) {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.name;
      select.append(option.cloneNode(true));
      filter.append(option);
    });
  }

  function renderStats() {
    const tickets = ServiceDeskStorage.readTickets();
    const statuses = ["Open", "In Progress", "Resolved", "Closed"];
    const stats = [
      ["Total Tickets", tickets.length],
      ["Open Tickets", tickets.filter(function (t) { return t.status === "Open"; }).length],
      ["In Progress Tickets", tickets.filter(function (t) { return t.status === "In Progress"; }).length],
      ["Resolved Tickets", tickets.filter(function (t) { return t.status === "Resolved"; }).length],
      ["Closed Tickets", tickets.filter(function (t) { return t.status === "Closed"; }).length]
    ];
    const container = element("ticket-stats");
    container.replaceChildren();
    stats.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "stat-card";
      const value = document.createElement("strong");
      value.textContent = item[1];
      const label = document.createElement("span");
      label.textContent = item[0];
      card.append(value, label);
      container.append(card);
    });
  }

  function renderRecentTickets() {
    const container = element("recent-tickets");
    container.replaceChildren();
    const tickets = ServiceDeskStorage.readTickets()
      .slice()
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); })
      .slice(0, 5);
    if (!tickets.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No tickets yet. Create one to begin.";
      container.append(empty);
      return;
    }
    tickets.forEach(function (ticket) { container.append(ServiceDeskTickets.ticketCard(ticket, false)); });
  }

  function renderAll() {
    renderStats();
    renderRecentTickets();
  }

  function showToast(message) {
    const toast = element("toast");
    toast.textContent = message;
    toast.hidden = false;
    global.clearTimeout(showToast.timeout);
    showToast.timeout = global.setTimeout(function () { toast.hidden = true; }, 4000);
  }

  function readFormValues() {
    const impact = document.querySelector('input[name="impact"]:checked');
    const urgency = document.querySelector('input[name="urgency"]:checked');
    return {
      employeeId: element("employee-id").value,
      category: element("category").value,
      subject: element("subject").value,
      description: element("description").value,
      impact: impact ? impact.value : "",
      urgency: urgency ? urgency.value : ""
    };
  }

  function resetForm() {
    element("ticket-form").reset();
    ServiceDeskValidation.clearErrors();
  }

  async function loadReleaseVersion() {
    let version = "2.0.1";
    let exerciseDefect = "";
    try {
      const configResponse = await fetch("release-config.json", { cache: "no-store" });
      if (configResponse.ok) {
        const config = await configResponse.json();
        if (/^\d+\.\d+\.\d+$/.test(String(config.version || ""))) version = config.version;
        exerciseDefect = config.exerciseDefect || "";
        if (config.telemetryEndpoint) ServiceDeskTelemetry.setEndpoint(config.telemetryEndpoint);
      }
    } catch (error) {
      // Use the bundled release identity when optional runtime config is unavailable.
    }
    try {
      const response = await fetch("VERSION", { cache: "no-store" });
      if (response.ok) {
        const candidate = (await response.text()).trim().replace(/^v/i, "");
        if (/^\d+\.\d+\.\d+$/.test(candidate)) version = candidate;
      }
    } catch (error) {
      // The bundled baseline version remains available when VERSION cannot be fetched.
    }

    const displayVersion = "v" + version;
    element("release-version").textContent = displayVersion;
    element("release-version").setAttribute("aria-label", "Application release version " + displayVersion);
    ServiceDeskStorage.writeReleaseVersion(displayVersion);
    ServiceDeskPriority.setExerciseDefect(exerciseDefect);
    ServiceDeskTelemetry.setReleaseVersion(displayVersion);
  }

  async function init() {
    await loadReleaseVersion();
    try {
      const response = await fetch("data/categories.json");
      if (!response.ok) throw new Error("Unable to load categories");
      categories = await response.json();
    } catch (error) {
      categories = [];
      showToast("The service catalogue could not be loaded.");
    }
    ServiceDeskTickets.setCategories(categories);
    ServiceDeskTickets.loadTickets();
    renderCategories();
    renderAll();

    element("ticket-form").addEventListener("submit", function (event) {
      event.preventDefault();
      try {
        const result = ServiceDeskTickets.createTicket(readFormValues());
        if (!result.ok) {
          if (result.duplicate) {
            element("form-message").textContent = "An open ticket already matches this employee, category and subject (" + result.duplicateReference + "). Update that ticket instead of submitting a duplicate.";
          } else if (result.storageError) {
            element("form-message").textContent = "The ticket could not be saved. Check browser storage settings.";
          }
          return;
        }
        element("form-message").textContent = "";
        ServiceDeskTickets.renderConfirmation(result.ticket);
        showView("confirmation");
        history.replaceState(null, "", "#confirmation");
        renderAll();
        ServiceDeskTelemetry.safeRecord("ticket_confirmation_displayed", { priority: result.ticket.priority });
      } catch (error) {
        ServiceDeskTelemetry.safeRecord("javascript_exception", {
          operation: "ticket_submission",
          message: String(error && error.message || "Ticket submission failed")
        });
        ServiceDeskTelemetry.safeRecord("ticket_submission_failure", { reason: "runtime" });
        element("form-message").textContent = "Ticket submission failed unexpectedly. Please retry or contact the support team.";
      }
    });

    ["category-filter", "status-filter", "priority-filter", "reference-filter", "ticket-sort"].forEach(function (id) {
      element(id).addEventListener(id === "reference-filter" ? "input" : "change", ServiceDeskTickets.applyFilters);
    });
    element("clear-filters").addEventListener("click", function () {
      element("category-filter").value = "";
      element("status-filter").value = "";
      element("priority-filter").value = "";
      element("reference-filter").value = "";
      element("ticket-sort").value = "created-desc";
      ServiceDeskTickets.applyFilters();
    });

    document.addEventListener("click", function (event) {
      const viewControl = event.target.closest("[data-view]");
      if (viewControl) {
        const view = viewControl.dataset.view;
        if (viewControl.dataset.category) {
          showView("create");
          element("category").value = viewControl.dataset.category;
        } else {
          showView(view);
        }
        history.replaceState(null, "", "#" + view);
      }
      const transitionControl = event.target.closest("[data-ticket-transition]");
      if (transitionControl) {
        ServiceDeskTickets.transition(transitionControl.dataset.ticketTransition);
      }
      const detailControl = event.target.closest("[data-ticket-details]");
      if (detailControl) {
        ServiceDeskTickets.renderDetails(detailControl.dataset.ticketDetails);
        showView("details");
        history.replaceState(null, "", "#details");
      }
    });

    const initialView = (location.hash || "#home").slice(1);
    if (["home", "catalogue", "create", "tickets", "support", "details", "confirmation"].includes(initialView)) {
      showView(initialView);
    } else {
      showView("home");
    }
  }

  global.ServiceDeskApp = { showView, renderAll, showToast };
  document.addEventListener("DOMContentLoaded", init);
})(window);
