(function (global) {
  "use strict";

  let categories = [];
  let tickets = [];
  const priorityOrder = { P1: 1, P2: 2, P3: 3, P4: 4 };
  const statusOrder = { Open: 0, "In Progress": 1, Resolved: 2, Closed: 3 };

  function setCategories(value) { categories = value; }

  function generateReference() {
    let token;
    if (global.crypto && global.crypto.getRandomValues) {
      const bytes = new Uint32Array(1);
      global.crypto.getRandomValues(bytes);
      token = bytes[0].toString(36).toUpperCase();
    } else token = Math.random().toString(36).slice(2).toUpperCase();
    return "SDP-" + token.padStart(6, "0").slice(0, 8);
  }

  function loadTickets() {
    tickets = ServiceDeskStorage.readTickets();
    let migrated = false;
    tickets.forEach(function (ticket) {
      if (!ticket.urgency) { ticket.urgency = "Medium"; migrated = true; }
      if (!ticket.priority) { ticket.priority = ServiceDeskPriority.calculate(ticket.impact, ticket.urgency); migrated = true; }
      if (!ticket.responseTargetHours) {
        ticket.responseTargetHours = ServiceDeskPriority.responseTargetHours(ticket.priority);
        migrated = true;
      }
    });
    if (migrated) saveTickets();
    return tickets;
  }

  function saveTickets() { return ServiceDeskStorage.writeTickets(tickets); }
  function statusClass(status) { return "status-" + status.toLowerCase().replace(/\s+/g, "-"); }
  function normalizeSubject(subject) { return String(subject || "").trim().replace(/\s+/g, " ").toLowerCase(); }

  function createTicket(values) {
    if (!ServiceDeskValidation.validateTicket(values, categories)) {
      ServiceDeskTelemetry.safeRecord("ticket_validation_rejected", { expected: true });
      return { ok: false };
    }

    ServiceDeskTelemetry.safeRecord("ticket_submission_attempt", { valid: true });
    const employeeId = values.employeeId.trim().toUpperCase();
    const normalizedSubject = normalizeSubject(values.subject);
    const duplicate = tickets.find(function (ticket) {
      return ticket.employeeId.toUpperCase() === employeeId && ticket.category === values.category &&
        normalizeSubject(ticket.subject) === normalizedSubject &&
        (ticket.status === "Open" || ticket.status === "In Progress");
    });
    if (duplicate) {
      ServiceDeskTelemetry.safeRecord("ticket_submission_duplicate", { category: values.category });
      ServiceDeskTelemetry.safeRecord("ticket_submission_failure", { reason: "duplicate" });
      return { ok: false, duplicate: true, duplicateReference: duplicate.reference };
    }

    const priority = ServiceDeskPriority.calculate(values.impact, values.urgency);
    const responseTargetHours = ServiceDeskPriority.responseTargetHours(priority);
    let reference;
    do { reference = generateReference(); }
    while (tickets.some(function (ticket) { return ticket.reference === reference; }));

    const timestamp = new Date().toISOString();
    const ticket = {
      reference: reference,
      employeeId: employeeId,
      category: values.category,
      subject: values.subject.trim(),
      description: values.description.trim(),
      impact: values.impact,
      urgency: values.urgency,
      priority: priority,
      responseTargetHours: responseTargetHours,
      status: "Open",
      createdAt: timestamp,
      updatedAt: timestamp,
      history: [{ status: "Open", timestamp: timestamp }]
    };

    tickets.push(ticket);
    if (!saveTickets()) {
      tickets.pop();
      ServiceDeskTelemetry.safeRecord("ticket_submission_failure", { reason: "storage" });
      return { ok: false, storageError: true };
    }
    ServiceDeskTelemetry.safeRecord("ticket_submission_success", {
      category: ticket.category,
      priority: ticket.priority,
      responseTargetHours: ticket.responseTargetHours
    });
    return { ok: true, ticket: ticket };
  }

  function getCategoryName(categoryId) {
    const category = categories.find(function (item) { return item.id === categoryId; });
    return category ? category.name : categoryId;
  }

  function formatDate(value) {
    const date = new Date(value);
    return isNaN(date.getTime()) ? "Unknown" : date.toLocaleString();
  }

  function renderConfirmation(ticket) {
    const container = document.getElementById("confirmation");
    container.replaceChildren();
    const heading = document.createElement("h1");
    heading.id = "confirmation-heading";
    heading.className = "success";
    heading.textContent = "Ticket submitted";
    const ref = document.createElement("p");
    ref.innerHTML = "<strong>Ticket reference:</strong> ";
    ref.append(document.createTextNode(ticket.reference));
    const grid = document.createElement("dl");
    grid.className = "detail-grid";
    [
      ["Employee ID", ticket.employeeId], ["Category", getCategoryName(ticket.category)],
      ["Subject", ticket.subject], ["Description", ticket.description], ["Impact", ticket.impact],
      ["Urgency", ticket.urgency], ["Priority", ticket.priority],
      ["Simulated response target", ticket.responseTargetHours + " hours (not an enforced SLA)"],
      ["Created", formatDate(ticket.createdAt)], ["Status", ticket.status]
    ].forEach(function (item) {
      const dt = document.createElement("dt"); dt.textContent = item[0];
      const dd = document.createElement("dd"); dd.textContent = String(item[1]);
      grid.append(dt, dd);
    });
    const actions = document.createElement("div"); actions.className = "hero-actions";
    const viewButton = document.createElement("button");
    viewButton.type = "button"; viewButton.className = "button primary";
    viewButton.textContent = "View My Tickets"; viewButton.dataset.view = "tickets";
    const anotherButton = document.createElement("button");
    anotherButton.type = "button"; anotherButton.className = "button secondary";
    anotherButton.textContent = "Create Another Ticket"; anotherButton.dataset.view = "create";
    actions.append(viewButton, anotherButton);
    container.append(heading, ref, grid, actions);
  }

  function filterTickets(filters) {
    const reference = (filters.reference || "").trim().toUpperCase();
    return tickets.filter(function (ticket) {
      return (!filters.category || ticket.category === filters.category) &&
        (!filters.status || ticket.status === filters.status) &&
        (!filters.priority || ticket.priority === filters.priority) &&
        (!reference || ticket.reference.toUpperCase().includes(reference));
    });
  }

  function ticketCard(ticket, includeTransition) {
    const card = document.createElement("article"); card.className = "ticket-card";
    const titleArea = document.createElement("div");
    const heading = document.createElement("h3"); heading.textContent = ticket.reference;
    const subject = document.createElement("div"); subject.textContent = ticket.subject;
    titleArea.append(heading, subject);
    const category = document.createElement("div");
    category.textContent = getCategoryName(ticket.category); category.className = "ticket-meta";
    const impact = document.createElement("div"); impact.className = "impact";
    impact.textContent = ticket.impact + " impact · " + ticket.urgency + " urgency";
    const priority = document.createElement("span");
    priority.className = "priority priority-" + ticket.priority.toLowerCase();
    priority.textContent = ticket.priority + " · " + ticket.responseTargetHours + "h target";
    const status = document.createElement("span");
    status.className = "status " + statusClass(ticket.status); status.textContent = ticket.status;
    const actions = document.createElement("div");
    const details = document.createElement("button"); details.type = "button";
    details.className = "text-button"; details.textContent = "View details";
    details.dataset.ticketDetails = ticket.reference; actions.append(details);
    if (includeTransition) {
      const next = ServiceDeskLifecycle.getNextStatus(ticket.status);
      if (next) {
        const transition = document.createElement("button"); transition.type = "button";
        transition.className = "text-button"; transition.textContent = "Move to " + next;
        transition.dataset.ticketTransition = ticket.reference;
        actions.append(document.createElement("br"), transition);
      }
    }
    card.append(titleArea, category, impact, priority, status, actions);
    return card;
  }

  function sortTickets(filtered, sort) {
    return filtered.slice().sort(function (a, b) {
      if (sort === "priority-asc") return priorityOrder[a.priority] - priorityOrder[b.priority];
      if (sort === "status-asc") return statusOrder[a.status] - statusOrder[b.status];
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  function renderTicketResults(filtered) {
    const container = document.getElementById("ticket-results"); container.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement("div"); empty.className = "empty-state";
      empty.textContent = "No tickets match the selected filters."; container.append(empty); return;
    }
    sortTickets(filtered, document.getElementById("ticket-sort").value).forEach(function (ticket) {
      container.append(ticketCard(ticket, true));
    });
  }

  function applyFilters() {
    renderTicketResults(filterTickets({
      category: document.getElementById("category-filter").value,
      status: document.getElementById("status-filter").value,
      priority: document.getElementById("priority-filter").value,
      reference: document.getElementById("reference-filter").value
    }));
  }

  function transition(reference) {
    const ticket = tickets.find(function (item) { return item.reference === reference; });
    if (!ticket) return;
    const previousStatus = ticket.status;
    const previousUpdatedAt = ticket.updatedAt;
    const previousHistory = ticket.history.slice();
    const next = ServiceDeskLifecycle.getNextStatus(previousStatus);
    if (!next) return;
    const result = ServiceDeskLifecycle.transitionTicket(ticket, next);
    if (!result.ok) { global.ServiceDeskApp.showToast("Invalid status transition."); return; }
    if (!saveTickets()) {
      ticket.status = previousStatus; ticket.updatedAt = previousUpdatedAt; ticket.history = previousHistory;
      global.ServiceDeskApp.showToast("The status could not be saved."); return;
    }
    applyFilters(); global.ServiceDeskApp.renderAll();
  }

  function renderDetails(reference) {
    const ticket = tickets.find(function (item) { return item.reference === reference; });
    if (!ticket) return;
    const container = document.getElementById("ticket-details"); container.replaceChildren();
    const heading = document.createElement("h1"); heading.id = "details-heading"; heading.textContent = ticket.reference;
    const card = document.createElement("div"); card.className = "details-card";
    const grid = document.createElement("dl"); grid.className = "detail-grid";
    [
      ["Employee ID", ticket.employeeId], ["Category", getCategoryName(ticket.category)],
      ["Subject", ticket.subject], ["Description", ticket.description], ["Impact", ticket.impact],
      ["Urgency", ticket.urgency], ["Priority", ticket.priority],
      ["Simulated response target", ticket.responseTargetHours + " hours (not an enforced SLA)"],
      ["Status", ticket.status], ["Created", formatDate(ticket.createdAt)],
      ["Last updated", formatDate(ticket.updatedAt)]
    ].forEach(function (item) {
      const dt = document.createElement("dt"); dt.textContent = item[0];
      const dd = document.createElement("dd"); dd.textContent = String(item[1]); grid.append(dt, dd);
    });
    const historyHeading = document.createElement("h2"); historyHeading.textContent = "Status history";
    const history = document.createElement("ol"); history.className = "history";
    (ticket.history || []).forEach(function (entry) {
      const li = document.createElement("li"); li.textContent = entry.status + " - " + formatDate(entry.timestamp); history.append(li);
    });
    card.append(grid, historyHeading, history); container.append(heading, card);
  }

  global.ServiceDeskTickets = {
    setCategories, loadTickets, createTicket, renderConfirmation, applyFilters,
    renderTicketResults, filterTickets, ticketCard, transition, renderDetails,
    getCategoryName, formatDate, normalizeSubject, sortTickets
  };
})(window);
