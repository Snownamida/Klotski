// Classement — backend Cloudflare Worker + D1 (remplace l'ancien Google Apps Script).
// Les fonctions globales (add_record / get_records / show_records) gardent la
// même signature : game.js et le HTML n'ont pas besoin de changer.
const API = "https://klotski-worker.snownamida.workers.dev/api/scores";

let records = null;

// Soumet un record, puis rafraîchit le classement.
function add_record(name, time, step, 关卡) {
  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, time, step, level: 关卡 }),
  })
    .catch(() => {})
    .finally(() => get_records(show_records));
}

// Charge tous les records puis appelle recall().
function get_records(recall) {
  fetch(API)
    .then(res => {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(data => {
      records = data;
      recall();
    })
    .catch(() => {
      const tbody = document.querySelector("#ranking tbody");
      tbody.innerHTML =
        '<tr><td colspan="5">排行榜暂时不可用 / Score board unavailable</td></tr>';
    });
}

function show_records(sort = "time") {
  if (!records) return -1;
  sort_records(records, sort);
  const tbody = document.querySelector("#ranking tbody");
  tbody.innerHTML = "";
  let i = 1;
  for (const record of records) {
    if (record.level !== 关卡) continue;
    const tr = document.createElement("tr");
    const cells = [
      i,
      record.name,
      Number(record.time).toFixed(2),
      record.step,
      timestamp_to_date(record.date),
    ];
    for (const value of cells) {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
    i++;
  }
  if (i === 1) {
    tbody.innerHTML = '<tr><td colspan="5">本关暂无记录 / No records yet</td></tr>';
  }
}

function sort_records(records, sort) {
  if (sort === "name") {
    records.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  } else if (sort === "time") {
    records.sort((a, b) => a.time - b.time);
  } else if (sort === "step") {
    records.sort((a, b) => a.step - b.step);
  } else if (sort === "date") {
    records.sort((a, b) => b.date - a.date);
  }
}

function timestamp_to_date(timestamp) {
  const date = new Date(timestamp);
  const pad = n => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

get_records(show_records);
