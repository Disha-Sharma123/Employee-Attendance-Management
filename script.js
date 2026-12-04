"use strict";

const TABLE_SIZE = 10;
const TOMBSTONE = { deleted: true };

const employees = [];
let masterHead = null;
let masterTail = null;

const methodNames = {
  linear: "Linear Probing",
  quadratic: "Quadratic Probing",
  double: "Double Hashing"
};

const formulas = {
  linear: "hᵢ(key) = (h(key) + i) % 10",
  quadratic: "hᵢ(key) = (h(key) + i²) % 10",
  double: "hᵢ(key) = (h₁(key) + i × h₂(key)) % 10"
};

function $(id) {
  return document.getElementById(id);
}

function createMethod(name) {
  return {
    name: name,
    table: Array(TABLE_SIZE).fill(null),
    queue: [],
    operation: null,
    head: null,
    tail: null,
    probes: 0,
    collisions: 0,
    inserted: 0,
    lastTime: 0,
    lastInsertionTime: 0,
    lastSearchTime: 0,
    lastDeleteTime: 0,
    benchmarkTime: null,
    currentIndex: null,
    collisionIndex: null,
    insertedIndex: null,
    deletedIndex: null,
    probeTrace: [],
    autoTimer: null
  };
}

const methods = {
  linear: createMethod("linear"),
  quadratic: createMethod("quadratic"),
  double: createMethod("double")
};

// HASH FUNCTIONS

function hash1(key) {
  return key % TABLE_SIZE;
}

function hash2(key) {
  const steps = [1, 3, 7, 9];
  return steps[key % steps.length];
}

function getIndex(method, key, attempt) {
  const first = hash1(key);

  if (method === "linear") {
    return (first + attempt) % TABLE_SIZE;
  }

  if (method === "quadratic") {
    return (first + attempt * attempt) % TABLE_SIZE;
  }

  return (first + attempt * hash2(key)) % TABLE_SIZE;
}

// LINKED LIST

function createNode(employee) {
  return {
    employee: employee,
    next: null
  };
}

function appendNode(head, tail, employee) {
  const node = createNode(employee);

  if (head === null) {
    head = node;
    tail = node;
  } else {
    tail.next = node;
    tail = node;
  }

  return {
    head: head,
    tail: tail
  };
}

function findNode(head, id) {
  let current = head;

  while (current !== null) {
    if (current.employee.id === id) {
      return current;
    }

    current = current.next;
  }

  return null;
}

function removeNode(head, tail, id) {
  let current = head;
  let previous = null;

  while (current !== null) {
    if (current.employee.id === id) {
      if (previous === null) {
        head = current.next;
      } else {
        previous.next = current.next;
      }

      if (current === tail) {
        tail = previous;
      }

      return {
        head: head,
        tail: tail,
        removed: true
      };
    }

    previous = current;
    current = current.next;
  }

  return {
    head: head,
    tail: tail,
    removed: false
  };
}

function appendMaster(employee) {
  const result = appendNode(masterHead, masterTail, employee);

  masterHead = result.head;
  masterTail = result.tail;
}

function appendMethodList(method, employee) {
  const state = methods[method];

  const result = appendNode(
    state.head,
    state.tail,
    employee
  );

  state.head = result.head;
  state.tail = result.tail;
}

function removeMethodList(method, id) {
  const state = methods[method];

  const result = removeNode(
    state.head,
    state.tail,
    id
  );

  state.head = result.head;
  state.tail = result.tail;

  return result.removed;
}

function renderList(head, containerId) {
  const container = $(containerId);

  container.innerHTML = "";

  if (head === null) {
    container.textContent = "NULL";
    return;
  }

  let current = head;

  while (current !== null) {
    const node = document.createElement("div");
    node.className = "list-node";

    const title = document.createElement("strong");

    title.textContent =
      "ID: " + current.employee.id +
      " — " + current.employee.name;

    const details = document.createElement("span");

    details.textContent =
      current.employee.attendance.toFixed(2) +
      "% attendance";

    node.appendChild(title);
    node.appendChild(details);

    container.appendChild(node);

    if (current.next !== null) {
      const arrow = document.createElement("div");

      arrow.className = "list-arrow";
      arrow.textContent = "→";

      container.appendChild(arrow);
    }

    current = current.next;
  }

  const nullNode = document.createElement("div");

  nullNode.className = "list-null";
  nullNode.textContent = "NULL";

  container.appendChild(nullNode);
}

function renderAllLists() {
  renderList(masterHead, "masterList");

  Object.keys(methods).forEach(function(method) {
    renderList(
      methods[method].head,
      method + "List"
    );
  });
}

// CREATE HASHING METHOD CARDS

function createVisualizer(method) {
  const card = document.createElement("article");

  card.className = "method-card";

  const number =
    method === "linear" ? "METHOD 01" :
    method === "quadratic" ? "METHOD 02" :
    "METHOD 03";

  const symbol =
    method === "linear" ? "+1" :
    method === "quadratic" ? "+i²" :
    "h₁+i·h₂";

  const description =
    method === "linear"
      ? "Checks the next consecutive slot after a collision."
      : method === "quadratic"
        ? "Uses squared intervals to resolve collisions."
        : "Uses a second hash function to calculate the probe interval.";

  card.innerHTML = `
    <div class="method-header ${method}">
      <div>
        <span class="method-number">${number}</span>
        <h2>${methodNames[method]}</h2>
      </div>
      <span class="method-symbol">${symbol}</span>
    </div>

    <div class="method-body">
      <div class="formula">${formulas[method]}</div>
      <p class="method-description">${description}</p>

      <div class="operation-section">
        <h3>1. Insertion</h3>

        <div class="status-row">
          <span class="status" id="${method}Status">Waiting</span>
          <span class="probe-count" id="${method}ProbeCount">Probes: 0</span>
        </div>

        <div class="current-info" id="${method}Info">
          Add an employee to begin insertion.
        </div>

        <div class="collision-area" id="${method}CollisionArea">
          <strong>Collision / Probe Area</strong>
          <p>Each checked slot will appear here.</p>
        </div>

        <div class="hash-table-wrap">
          <table class="hash-table">
            <thead>
              <tr>
                <th>Index</th>
                <th>Hash Key</th>
                <th>Employee Record</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="${method}Table"></tbody>
          </table>
        </div>

        <div class="step-actions">
          <button class="primary-btn step-btn" data-method="${method}">
            Next Step
          </button>
          <button class="secondary-btn auto-btn" data-method="${method}">
            Auto Play
          </button>
        </div>

        <div class="progress-track">
          <div id="${method}Progress"></div>
        </div>

        <p class="small-note" id="${method}Explanation"></p>
      </div>

      <div class="operation-section">
        <h3>2. Search Employee</h3>

        <div class="inline-controls">
          <input type="number"
                 id="${method}SearchInput"
                 placeholder="Employee ID">

          <button class="primary-btn search-btn" data-method="${method}">
            Search
          </button>
        </div>

        <div class="operation-result" id="${method}SearchResult"></div>
        <div class="operation-trace" id="${method}SearchTrace"></div>

        <div class="operation-time-panel">
          <h3>Operation Time Comparison</h3>
          <p class="helper">
            Measured time for the latest insertion, search and deletion.
          </p>

          <div class="operation-time-grid">
            <div class="operation-time-item">
              <span>Insertion</span>
              <strong id="${method}InsertTime">0.0000 ms</strong>
            </div>

            <div class="operation-time-item">
              <span>Search</span>
              <strong id="${method}SearchTime">0.0000 ms</strong>
            </div>

            <div class="operation-time-item">
              <span>Deletion</span>
              <strong id="${method}DeleteTime">0.0000 ms</strong>
            </div>
          </div>

          <div class="operation-time-chart-wrap">
            <canvas id="${method}OperationTimeChart"></canvas>
          </div>
        </div>
      </div>

      <div class="operation-section">
        <h3>3. Delete Employee</h3>

        <div class="inline-controls">
          <input type="number"
                 id="${method}DeleteInput"
                 placeholder="Employee ID">

          <button class="danger-btn delete-btn" data-method="${method}">
            Delete
          </button>
        </div>

        <div class="operation-result" id="${method}DeleteResult"></div>
        <div class="operation-trace" id="${method}DeleteTrace"></div>
      </div>

      <div class="operation-section">
        <h3>4. Linked List</h3>

        <p class="helper">
          Employee nodes are linked in the order they are inserted.
          Search and delete operations update this list automatically.
        </p>

        <div class="linked-list method-list" id="${method}List"></div>
      </div>

      <div class="method-stats">
        <span>Inserted: <strong id="${method}Inserted">0</strong></span>
        <span>Collisions: <strong id="${method}Collisions">0</strong></span>
        <span>Last operation: <strong id="${method}Time">0.0000 ms</strong></span>
      </div>
    </div>
  `;

  $("visualizers").appendChild(card);
}

Object.keys(methods).forEach(createVisualizer);

// HASH TABLE DISPLAY

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderTable(method) {
  const state = methods[method];
  const tbody = $(method + "Table");

  tbody.innerHTML = "";

  for (let index = 0; index < TABLE_SIZE; index++) {
    const row = document.createElement("tr");
    const slot = state.table[index];

    let key = "—";
    let name = "—";
    let status = "EMPTY";

    if (slot === TOMBSTONE) {
      status = "DELETED";
    } else if (slot !== null) {
      key = slot.employee.id;
      name = slot.employee.name;
      status = "OCCUPIED";
    }

    if (state.currentIndex === index) {
      row.classList.add("current-row");
    }

    if (state.collisionIndex === index) {
      row.classList.add("collision-row");
    }

    if (state.insertedIndex === index) {
      row.classList.add("inserted-row");
    }

    if (state.deletedIndex === index) {
      row.classList.add("deleted-row");
    }

    row.innerHTML = `
      <td>${index}</td>
      <td>${key}</td>
      <td>${escapeHTML(name)}</td>
      <td>${status}</td>
    `;

    tbody.appendChild(row);
  }
}

// COLLISION / PROBE TABLE

function renderCollisionArea(method) {
  const state = methods[method];
  const area = $(method + "CollisionArea");

  let html = "<strong>Collision / Probe Area</strong>";

  if (state.probeTrace.length === 0) {
    html += "<p>Each checked slot will appear here.</p>";
    area.innerHTML = html;
    return;
  }

  html += `
    <div class="collision-table-wrap">
      <table class="collision-table">
        <thead>
          <tr>
            <th>Step</th>
            <th>Index</th>
            <th>Employee / Occupied By</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
  `;

  state.probeTrace.forEach(function(item) {
    const rowClass =
      item.result === "COLLISION" ? "collision-row" :
      item.result === "INSERTED" ? "inserted-row" :
      "checked-row";

    const badgeClass =
      item.result === "COLLISION" ? "collision" :
      item.result === "INSERTED" ? "inserted" :
      "checked";

    html += `
      <tr class="${rowClass}">
        <td>${item.step}</td>
        <td>${item.index}</td>
        <td>${escapeHTML(item.employee)}</td>
        <td>
          <span class="collision-badge ${badgeClass}">
            ${item.result}
          </span>
        </td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  area.innerHTML = html;
}

// PER-OPERATION TIME DISPLAY

function updateOperationTimeDisplay(method) {
  const state = methods[method];

  $(method + "InsertTime").textContent =
    state.lastInsertionTime.toFixed(4) + " ms";

  $(method + "SearchTime").textContent =
    state.lastSearchTime.toFixed(4) + " ms";

  $(method + "DeleteTime").textContent =
    state.lastDeleteTime.toFixed(4) + " ms";

  drawOperationTimeChart(method);
}

function drawOperationTimeChart(method) {
  const canvas = $(method + "OperationTimeChart");

  if (!canvas) {
    return;
  }

  const width = canvas.clientWidth || 520;
  const height = 210;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  const ctx = canvas.getContext("2d");

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const values = [
    methods[method].lastInsertionTime,
    methods[method].lastSearchTime,
    methods[method].lastDeleteTime
  ];

  const labels = ["Insertion", "Search", "Deletion"];

  const left = 46;
  const right = 18;
  const top = 24;
  const bottom = 38;

  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const maxValue = Math.max(0.0001, ...values) * 1.2;

  ctx.font = "11px Arial";
  ctx.textAlign = "right";

  for (let i = 0; i <= 4; i++) {
    const y = top + plotH - plotH * i / 4;

    ctx.strokeStyle = "#e5eaf3";
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();

    ctx.fillStyle = "#718096";
    ctx.fillText(
      (maxValue * i / 4).toFixed(4),
      left - 7,
      y + 4
    );
  }

  const groupW = plotW / 3;
  const barW = Math.min(70, groupW * 0.48);

  values.forEach(function(value, i) {
    const barH = value > 0
      ? value / maxValue * plotH
      : 0;

    const x =
      left + groupW * i + (groupW - barW) / 2;

    const y = top + plotH - barH;

    ctx.fillStyle = ["#3157b7", "#087e79", "#7443a8"][i];

    if (barH > 0) {
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [5, 5, 0, 0]);
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.font = "bold 11px Arial";
    ctx.fillStyle = "#253047";

    ctx.fillText(
      value.toFixed(4),
      x + barW / 2,
      Math.max(top + 12, y - 6)
    );

    ctx.font = "11px Arial";
    ctx.fillStyle = "#5e6b82";

    ctx.fillText(
      labels[i],
      left + groupW * i + groupW / 2,
      height - 12
    );
  });
}

// INSERTION QUEUE

function enqueueEmployee(method, employee) {
  const state = methods[method];

  state.queue.push(employee);

  if (state.operation === null) {
    startNextInsertion(method);
  }
}

function startNextInsertion(method) {
  const state = methods[method];

  if (state.queue.length === 0) {
    state.operation = null;

    $(method + "Info").textContent =
      "All queued insertions are complete.";

    setStatus(method, "Completed", "done");

    updateStepButton(method);
    return;
  }

  const employee = state.queue.shift();

  state.operation = {
    employee: employee,
    attempt: 0,
    visited: new Set(),
    elapsedMs: 0
  };

  state.currentIndex = null;
  state.collisionIndex = null;
  state.insertedIndex = null;
  state.deletedIndex = null;

  state.probeTrace = [];

  renderCollisionArea(method);

  $(method + "Info").textContent =
    "Ready to insert Employee ID " + employee.id +
    ". Initial hash = " + hash1(employee.id) + ".";

  $(method + "Explanation").textContent =
    "Click Next Step to check the first hash position.";

  setStatus(method, "Insertion ready", "active");

  renderTable(method);
  updateStepButton(method);
}

// INSERTION STEP

function advanceStep(method) {
  const state = methods[method];
  const operation = state.operation;

  if (operation === null) {
    return;
  }

  const stepStart = performance.now();

  try {
    const employee = operation.employee;
    const key = employee.id;
    const attempt = operation.attempt;

    const index = getIndex(method, key, attempt);

    if (operation.visited.has(index)) {
      $(method + "Info").textContent =
        "Probe sequence repeated index " + index +
        ". This method cannot reach another slot for this key.";

      setStatus(method, "Probe repeated", "error");

      state.operation = null;

      updateStepButton(method);
      updateComparison();
      return;
    }

    operation.visited.add(index);

    state.currentIndex = index;
    state.collisionIndex = null;
    state.insertedIndex = null;
    state.deletedIndex = null;

    state.probes++;

    $(method + "ProbeCount").textContent =
      "Probes: " + state.probes;

    const progress =
      (operation.visited.size / TABLE_SIZE) * 100;

    $(method + "Progress").style.width =
      progress + "%";

    const slot = state.table[index];

    if (slot === null || slot === TOMBSTONE) {
      state.table[index] = createNode(employee);

      appendMethodList(method, employee);

      state.inserted++;
      state.insertedIndex = index;

      state.probeTrace.push({
        step: operation.visited.size,
        index: index,
        employee: "Employee " + employee.id,
        result: "INSERTED"
      });

      renderCollisionArea(method);

      $(method + "Info").textContent =
        "Available slot found at index " + index +
        ". Employee " + employee.id + " inserted.";

      $(method + "Explanation").textContent =
        "Insertion completed after " +
        operation.visited.size + " probe(s).";

      setStatus(method, "Inserted", "done");

      state.operation = null;

      renderTable(method);
      renderAllLists();
      updateStepButton(method);

      if (state.queue.length > 0) {
        startNextInsertion(method);
      }

      return;
    }

    state.collisions++;
    state.collisionIndex = index;

    state.probeTrace.push({
      step: operation.visited.size,
      index: index,
      employee: "Occupied by Employee " + slot.employee.id,
      result: "COLLISION"
    });

    renderCollisionArea(method);

    $(method + "Info").textContent =
      "Collision at index " + index +
      " with Employee ID " + slot.employee.id + ".";

    $(method + "Explanation").textContent =
      method === "linear"
        ? "Next, check the following consecutive index."
        : method === "quadratic"
          ? "Next, use the square of the attempt number."
          : "Next, move by the second hash interval.";

    operation.attempt++;

    setStatus(method, "Collision detected", "active");

    if (operation.visited.size >= TABLE_SIZE) {
      $(method + "Info").textContent =
        "Insertion failed. No available slot was found.";

      setStatus(method, "Insertion failed", "error");

      state.operation = null;

      updateStepButton(method);

      if (state.queue.length > 0) {
        startNextInsertion(method);
      }
    }

    renderTable(method);
    updateStepButton(method);
  } finally {
    // Measure only JavaScript work, not the user's pause between clicks.
    operation.elapsedMs += performance.now() - stepStart;

    state.lastInsertionTime = operation.elapsedMs;
    state.lastTime = operation.elapsedMs;

    updateOperationTimeDisplay(method);
    updateComparison();
  }
}

// FORMULA DISPLAY

function getFormulaText(method, key, attempt, index) {
  if (method === "linear") {
    return "h(" + key + ") = (" + hash1(key) +
      " + " + attempt + ") % " + TABLE_SIZE +
      " = " + index;
  }

  if (method === "quadratic") {
    return "h(" + key + ") = (" + hash1(key) +
      " + " + attempt + "²) % " + TABLE_SIZE +
      " = " + index;
  }

  return "h₁(" + key + ") = " + hash1(key) +
    ", h₂(" + key + ") = " + hash2(key) +
    ". Index = (" + hash1(key) + " + " +
    attempt + " × " + hash2(key) + ") % " +
    TABLE_SIZE + " = " + index;
}

// STATUS AND BUTTONS

function setStatus(method, text, type) {
  const status = $(method + "Status");

  status.textContent = text;
  status.className = "status";

  if (type) {
    status.classList.add(type);
  }
}

function updateStepButton(method) {
  const state = methods[method];

  const button = document.querySelector(
    '.step-btn[data-method="' + method + '"]'
  );

  button.disabled = state.operation === null;
}

// AUTO PLAY

function stopAutoPlay(method) {
  const state = methods[method];

  if (state.autoTimer !== null) {
    clearInterval(state.autoTimer);
    state.autoTimer = null;
  }

  const button = document.querySelector(
    '.auto-btn[data-method="' + method + '"]'
  );

  button.textContent = "Auto Play";
}

function toggleAutoPlay(method) {
  const state = methods[method];

  if (state.autoTimer !== null) {
    stopAutoPlay(method);
    return;
  }

  if (state.operation === null) {
    return;
  }

  const button = document.querySelector(
    '.auto-btn[data-method="' + method + '"]'
  );

  button.textContent = "Pause";

  state.autoTimer = setInterval(function() {
    if (state.operation === null) {
      stopAutoPlay(method);
      return;
    }

    advanceStep(method);

    if (state.operation === null) {
      stopAutoPlay(method);
    }
  }, 850);
}

// SEARCH

function describeSlot(slot) {
  if (slot === null) return "EMPTY";
  if (slot === TOMBSTONE) return "DELETED";

  return "Employee ID " + slot.employee.id;
}

function searchHash(method, id, traceElement) {
  const state = methods[method];

  const trace = [];
  const visited = new Set();

  let probes = 0;

  for (let attempt = 0; attempt < TABLE_SIZE; attempt++) {
    const index = getIndex(method, id, attempt);

    if (visited.has(index)) {
      trace.push("Repeated index " + index + ". Search stopped.");
      break;
    }

    visited.add(index);
    probes++;

    const slot = state.table[index];

    trace.push(
      "Step " + probes + " — Index " + index +
      " — " + describeSlot(slot)
    );

    if (slot === null) {
      trace.push("Empty slot reached. Employee not found.");
      break;
    }

    if (slot === TOMBSTONE) {
      continue;
    }

    if (slot.employee.id === id) {
      trace.push("Employee found at index " + index + ".");

      traceElement.innerHTML =
        trace.map(escapeHTML).join("<br>");

      return {
        found: true,
        index: index,
        node: slot,
        probes: probes
      };
    }
  }

  traceElement.innerHTML =
    trace.map(escapeHTML).join("<br>");

  return {
    found: false,
    index: -1,
    node: null,
    probes: probes
  };
}

function handleSearch(method) {
  const input = $(method + "SearchInput");
  const result = $(method + "SearchResult");
  const trace = $(method + "SearchTrace");

  if (input.value.trim() === "") {
    result.textContent = "Enter an Employee ID.";
    trace.innerHTML = "";
    return;
  }

  const id = Number(input.value);

  if (!Number.isSafeInteger(id) || id < 0) {
    result.textContent = "Enter a valid Employee ID.";
    trace.innerHTML = "";
    return;
  }

  const start = performance.now();

  const found = searchHash(method, id, trace);

  const elapsed = performance.now() - start;

  methods[method].lastSearchTime = elapsed;
  methods[method].lastTime = elapsed;

  updateOperationTimeDisplay(method);
  updateComparison();

  result.textContent = found.found
    ? "Found at index " + found.index +
      ". Probes: " + found.probes +
      ". Time: " + elapsed.toFixed(4) + " ms"
    : "Employee not found. Probes: " +
      found.probes +
      ". Time: " + elapsed.toFixed(4) + " ms";
}

// DELETE

function handleDelete(method) {
  const input = $(method + "DeleteInput");
  const result = $(method + "DeleteResult");
  const trace = $(method + "DeleteTrace");

  if (input.value.trim() === "") {
    result.textContent = "Enter an Employee ID.";
    trace.innerHTML = "";
    return;
  }

  const id = Number(input.value);

  if (!Number.isSafeInteger(id) || id < 0) {
    result.textContent = "Enter a valid Employee ID.";
    trace.innerHTML = "";
    return;
  }

  const state = methods[method];

  const start = performance.now();
  const found = searchHash(method, id, trace);
  const elapsed = performance.now() - start;

  if (!found.found) {
    state.lastDeleteTime = elapsed;
    state.lastTime = elapsed;

    updateOperationTimeDisplay(method);
    updateComparison();

    result.textContent =
      "Employee not found. No deletion performed. Time: " +
      elapsed.toFixed(4) + " ms";

    return;
  }

  state.table[found.index] = TOMBSTONE;
  state.deletedIndex = found.index;
  state.currentIndex = null;

  removeMethodList(method, id);

  renderTable(method);
  renderAllLists();

  state.lastDeleteTime = performance.now() - start;
  state.lastTime = state.lastDeleteTime;

  updateOperationTimeDisplay(method);

  result.textContent =
    "Employee " + id +
    " deleted from this method's hash table and linked list. " +
    "Time: " + state.lastDeleteTime.toFixed(4) + " ms";

  updateComparison();
}

// ATTENDANCE PERCENTAGE

function calculateAttendance() {
  const present = Number($("daysPresent").value);
  const working = Number($("workingDays").value);

  if (
    $("daysPresent").value === "" ||
    $("workingDays").value === "" ||
    working <= 0 ||
    present < 0 ||
    present > working
  ) {
    $("attendancePercentage").value = "";
    return;
  }

  $("attendancePercentage").value =
    ((present / working) * 100).toFixed(2) + "%";
}

$("daysPresent").addEventListener("input", calculateAttendance);
$("workingDays").addEventListener("input", calculateAttendance);

// EMPLOYEE FORM

$("employeeForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const id = Number($("empId").value);
  const name = $("empName").value.trim();

  const present = Number($("daysPresent").value);
  const working = Number($("workingDays").value);

  const message = $("formMessage");
  message.className = "message";

  if (!Number.isSafeInteger(id) || id < 0 || name === "") {
    message.textContent = "Enter a valid employee ID and name.";
    message.classList.add("error");
    return;
  }

  if (employees.some(function(employee) {
    return employee.id === id;
  })) {
    message.textContent = "Employee ID already exists.";
    message.classList.add("error");
    return;
  }

  if (
    working <= 0 ||
    present < 0 ||
    present > working
  ) {
    message.textContent =
      "Days present must be between 0 and working days.";
    message.classList.add("error");
    return;
  }

  const employee = {
    id: id,
    name: name,
    department: $("department").value.trim(),
    designation: $("designation").value.trim(),
    daysPresent: present,
    workingDays: working,
    attendance: (present / working) * 100
  };

  employees.push(employee);
  appendMaster(employee);

  Object.keys(methods).forEach(function(method) {
    enqueueEmployee(method, employee);
  });

  $("employeeCount").textContent =
    employees.length + " employees";

  message.textContent =
    "Employee added. Insertion queues updated independently.";

  $("employeeForm").reset();
  $("attendancePercentage").value = "";

  renderAllLists();
  updateComparison();
});

// LOAD FACTOR AND COMPARISON

function getLoadFactor(state) {
  const occupied = state.table.filter(function(slot) {
    return slot !== null && slot !== TOMBSTONE;
  }).length;

  return occupied / TABLE_SIZE;
}

function updateComparison() {
  $("totalEmployees").textContent = employees.length;

  $("overallLoadFactor").textContent =
    (getLoadFactor(methods.linear) * 100).toFixed(1) + "%";

  const body = $("comparisonBody");
  body.innerHTML = "";

  Object.keys(methods).forEach(function(method) {
    const state = methods[method];

    $(method + "TotalProbes").textContent = state.probes;
    $(method + "Inserted").textContent = state.inserted;
    $(method + "Collisions").textContent = state.collisions;

    $(method + "Time").textContent =
      state.lastTime.toFixed(4) + " ms";

    updateOperationTimeDisplay(method);

    const average = state.inserted > 0
      ? (state.probes / state.inserted).toFixed(2)
      : "0.00";

    const benchmark = state.benchmarkTime === null
      ? "Not measured"
      : state.benchmarkTime.toFixed(4) + " ms";

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${methodNames[method]}</td>
      <td>${state.inserted}</td>
      <td>${state.probes}</td>
      <td>${state.collisions}</td>
      <td>${average}</td>
      <td>${(getLoadFactor(state) * 100).toFixed(1)}%</td>
      <td>${state.lastTime.toFixed(4)} ms</td>
      <td>${benchmark}</td>
    `;

    body.appendChild(row);
  });

  drawChart(
    $("probeChart"),
    Object.keys(methods).map(function(method) {
      return methods[method].probes;
    }),
    "Total Probes",
    false
  );

  drawChart(
    $("timeChart"),
    Object.keys(methods).map(function(method) {
      return methods[method].benchmarkTime || 0;
    }),
    "Benchmark Time (ms)",
    true
  );
}

// HIGH-RESOLUTION CHARTS

function drawChart(canvas, values, title, isTime) {
  const cssWidth = canvas.clientWidth || 600;
  const cssHeight = Math.round(cssWidth / 2);

  const ratio = window.devicePixelRatio || 1;

  canvas.width = cssWidth * ratio;
  canvas.height = cssHeight * ratio;

  const ctx = canvas.getContext("2d");

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const width = cssWidth;
  const height = cssHeight;

  ctx.clearRect(0, 0, width, height);

  const left = 58;
  const right = 22;
  const top = 42;
  const bottom = 50;

  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const maximum = Math.max(1, ...values);
  const scaleMax = maximum * 1.2;

  const labels = [
    "Linear",
    "Quadratic",
    "Double Hashing"
  ];

  const colors = [
    "#3157b7",
    "#087e79",
    "#7443a8"
  ];

  ctx.fillStyle = "#172033";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "left";
  ctx.fillText(title, left, 23);

  for (let tick = 0; tick <= 4; tick++) {
    const value = scaleMax * tick / 4;
    const y = top + plotH - plotH * tick / 4;

    ctx.strokeStyle = "#e5eaf3";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();

    ctx.fillStyle = "#718096";
    ctx.font = "11px Arial";
    ctx.textAlign = "right";

    ctx.fillText(
      isTime ? value.toFixed(4) : value.toFixed(0),
      left - 8,
      y + 4
    );
  }

  ctx.strokeStyle = "#aab5c7";
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, top + plotH);
  ctx.lineTo(width - right, top + plotH);
  ctx.stroke();

  const groupW = plotW / 3;
  const barW = Math.min(90, groupW * 0.48);
  const baseline = top + plotH;

  values.forEach(function(value, index) {
    const barH = value > 0
      ? (value / scaleMax) * plotH
      : 0;

    const x =
      left + groupW * index +
      (groupW - barW) / 2;

    const y = baseline - barH;

    ctx.fillStyle = colors[index];

    if (barH > 0) {
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
      ctx.fill();
    }

    ctx.fillStyle = "#253047";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
      isTime ? Number(value).toFixed(4) : String(value),
      x + barW / 2,
      Math.max(top + 13, y - 7)
    );

    ctx.fillStyle = "#5e6b82";
    ctx.font = "11px Arial";

    ctx.fillText(
      labels[index],
      left + groupW * index + groupW / 2,
      baseline + 28
    );
  });
}

window.addEventListener("resize", function() {
  updateComparison();
});

// BENCHMARK

function simulateInsertion(method, keys) {
  const table = Array(TABLE_SIZE).fill(null);

  let probes = 0;

  keys.forEach(function(key) {
    const visited = new Set();

    for (let attempt = 0; attempt < TABLE_SIZE; attempt++) {
      const index = getIndex(method, key, attempt);

      if (visited.has(index)) {
        break;
      }

      visited.add(index);
      probes++;

      if (table[index] === null) {
        table[index] = key;
        break;
      }
    }
  });

  return probes;
}

function runBenchmark() {
  const keys = employees.map(function(employee) {
    return employee.id;
  });

  if (keys.length === 0) {
    $("benchmarkMessage").textContent =
      "Add employees before running the benchmark.";
    return;
  }

  const repetitions = 300;

  Object.keys(methods).forEach(function(method) {
    simulateInsertion(method, keys);

    const start = performance.now();

    for (let i = 0; i < repetitions; i++) {
      simulateInsertion(method, keys);
    }

    const elapsed = performance.now() - start;

    methods[method].benchmarkTime =
      elapsed / repetitions;
  });

  $("benchmarkMessage").textContent =
    "Benchmark completed using " + keys.length +
    " employee IDs, repeated " + repetitions +
    " times for each method.";

  updateComparison();
}

$("benchmarkBtn").addEventListener("click", runBenchmark);

// CLEAR ALL

function clearAll() {
  Object.keys(methods).forEach(function(method) {
    stopAutoPlay(method);
  });

  employees.length = 0;

  masterHead = null;
  masterTail = null;

  Object.keys(methods).forEach(function(method) {
    const state = methods[method];

    state.table = Array(TABLE_SIZE).fill(null);
    state.queue = [];
    state.operation = null;

    state.head = null;
    state.tail = null;

    state.probes = 0;
    state.collisions = 0;
    state.inserted = 0;

    state.lastTime = 0;
    state.lastInsertionTime = 0;
    state.lastSearchTime = 0;
    state.lastDeleteTime = 0;
    state.benchmarkTime = null;

    state.currentIndex = null;
    state.collisionIndex = null;
    state.insertedIndex = null;
    state.deletedIndex = null;

    state.probeTrace = [];

    $(method + "Info").textContent =
      "Add an employee to begin insertion.";

    $(method + "Explanation").textContent = "";
    $(method + "ProbeCount").textContent = "Probes: 0";

    $(method + "Progress").style.width = "0%";

    $(method + "SearchResult").textContent = "";
    $(method + "SearchTrace").innerHTML = "";

    $(method + "DeleteResult").textContent = "";
    $(method + "DeleteTrace").innerHTML = "";

    setStatus(method, "Waiting", "");

    renderTable(method);
    renderCollisionArea(method);
    updateStepButton(method);
  });

  $("employeeCount").textContent = "0 employees";
  $("formMessage").textContent = "";

  $("benchmarkMessage").textContent =
    "Click Run Benchmark to compare the methods.";

  renderAllLists();
  updateComparison();
}

$("clearAllBtn").addEventListener("click", function() {
  if (confirm("Clear all employee records and reset the visualizer?")) {
    clearAll();
  }
});

// EVENT LISTENERS

document.querySelectorAll(".step-btn").forEach(function(button) {
  button.addEventListener("click", function() {
    advanceStep(button.dataset.method);
  });
});

document.querySelectorAll(".auto-btn").forEach(function(button) {
  button.addEventListener("click", function() {
    toggleAutoPlay(button.dataset.method);
  });
});

document.querySelectorAll(".search-btn").forEach(function(button) {
  button.addEventListener("click", function() {
    handleSearch(button.dataset.method);
  });
});

document.querySelectorAll(".delete-btn").forEach(function(button) {
  button.addEventListener("click", function() {
    handleDelete(button.dataset.method);
  });
});

// INITIALIZE

Object.keys(methods).forEach(function(method) {
  renderTable(method);
  renderCollisionArea(method);
  updateStepButton(method);
});

renderAllLists();
updateComparison();