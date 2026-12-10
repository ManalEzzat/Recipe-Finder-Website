const STORAGE_PREFIX = 'recipeFinder_';

function tableKey(table) {
  return STORAGE_PREFIX + table;
}

function counterKey(table) {
  return STORAGE_PREFIX + table + '_nextId';
}


function getAll(table) {
  try {
    const raw = localStorage.getItem(tableKey(table));
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    return [];
  }
}


function getById(table, id) {
  const numericId = Number(id);
  const found = getAll(table).find(function (record) {
    return Number(record.id) === numericId;
  });
  return found || null;
}


function find(table, predicate) {
  return getAll(table).filter(predicate);
}


function saveAll(table, records) {
  try {
    localStorage.setItem(tableKey(table), JSON.stringify(records));
    return true;
  } catch (err) {
    return false;
  }
}


function getNextId(table) {
  const maxId = getAll(table).reduce(function (max, record) {
    return Math.max(max, Number(record.id) || 0);
  }, 0);

  let next = parseInt(localStorage.getItem(counterKey(table)), 10);
  if (!Number.isInteger(next) || next <= maxId) {
    next = maxId + 1;
  }
  localStorage.setItem(counterKey(table), String(next + 1));
  return next;
}


function insert(table, record) {
  const records = getAll(table);
  const newRecord = Object.assign({}, record, { id: getNextId(table) });
  records.push(newRecord);
  return saveAll(table, records) ? newRecord : null;
}


function update(table, id, changes) {
  const numericId = Number(id);
  const records = getAll(table);
  const index = records.findIndex(function (record) {
    return Number(record.id) === numericId;
  });
  if (index === -1) return null;

  const original = records[index];
  const updated = Object.assign({}, original, changes, { id: original.id });
  if ('createdBy' in original) {
    updated.createdBy = original.createdBy;
  }
  records[index] = updated;
  return saveAll(table, records) ? updated : null;
}


function remove(table, id) {
  const numericId = Number(id);
  const records = getAll(table);
  const remaining = records.filter(function (record) {
    return Number(record.id) !== numericId;
  });
  if (remaining.length === records.length) return false;
  return saveAll(table, remaining);
}


function removeWhere(table, predicate) {
  const records = getAll(table);
  const remaining = records.filter(function (record) {
    return !predicate(record);
  });
  const removedCount = records.length - remaining.length;
  if (removedCount > 0) saveAll(table, remaining);
  return removedCount;
}
