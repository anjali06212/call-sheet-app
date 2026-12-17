(function () {
  'use strict';

  var STORAGE_KEY = 'filmCallSheetData_v1';
  var HASH_PREFIX = '#sheet=';
  var timeUtils = window.CallSheetTime;

  if (!timeUtils) {
    throw new Error('CallSheetTime helper failed to load.');
  }

  var state = createEmptyState();

  var elements = {
    tabEdit: document.getElementById('tab-edit'),
    tabSheet: document.getElementById('tab-sheet'),
    panelEdit: document.getElementById('panel-edit'),
    panelSheet: document.getElementById('panel-sheet'),

    shootForm: document.getElementById('shoot-form'),
    shootDate: document.getElementById('shoot-date'),
    shootLocation: document.getElementById('shoot-location'),
    shootCallTime: document.getElementById('shoot-call-time'),
    shootMessage: document.getElementById('shoot-message'),

    sceneForm: document.getElementById('scene-form'),
    sceneNumber: document.getElementById('scene-number'),
    sceneTime: document.getElementById('scene-time'),
    sceneDescription: document.getElementById('scene-description'),
    sceneMessage: document.getElementById('scene-message'),
    editScenesCount: document.getElementById('edit-scenes-count'),
    editScenesList: document.getElementById('edit-scenes-list'),

    castForm: document.getElementById('cast-form'),
    castName: document.getElementById('cast-name'),
    castCharacter: document.getElementById('cast-character'),
    castTime: document.getElementById('cast-time'),
    castMessage: document.getElementById('cast-message'),
    editCastCount: document.getElementById('edit-cast-count'),
    editCastList: document.getElementById('edit-cast-list'),

    printBtn: document.getElementById('print-btn'),
    shareBtn: document.getElementById('share-btn'),
    shareStatus: document.getElementById('share-status'),

    viewDate: document.getElementById('view-date'),
    viewLocation: document.getElementById('view-location'),
    viewCallTime: document.getElementById('view-call-time'),
    viewScenesCount: document.getElementById('view-scenes-count'),
    viewScenesContainer: document.getElementById('view-scenes-container'),
    viewCastCount: document.getElementById('view-cast-count'),
    viewCastContainer: document.getElementById('view-cast-container')
  };

  function createEmptyState() {
    return {
      shoot: {
        date: '',
        location: '',
        generalCallTime: ''
      },
      scenes: [],
      cast: []
    };
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return String(Date.now()) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function sanitizeState(raw) {
    var clean = createEmptyState();
    if (!raw || typeof raw !== 'object') {
      return clean;
    }

    if (raw.shoot && typeof raw.shoot === 'object') {
      clean.shoot.date = typeof raw.shoot.date === 'string' ? raw.shoot.date : '';
      clean.shoot.location = typeof raw.shoot.location === 'string' ? raw.shoot.location : '';
      clean.shoot.generalCallTime =
        typeof raw.shoot.generalCallTime === 'string' ? raw.shoot.generalCallTime : '';
    }

    if (Array.isArray(raw.scenes)) {
      clean.scenes = raw.scenes
        .filter(function (item) {
          return item && typeof item === 'object';
        })
        .map(function (item) {
          return {
            id: typeof item.id === 'string' && item.id ? item.id : generateId(),
            sceneNumber: String(item.sceneNumber || '').trim(),
            description: String(item.description || '').trim(),
            time: String(item.time || '').trim()
          };
        })
        .filter(function (item) {
          return item.sceneNumber && item.description && item.time;
        });
    }

    if (Array.isArray(raw.cast)) {
      clean.cast = raw.cast
        .filter(function (item) {
          return item && typeof item === 'object';
        })
        .map(function (item) {
          return {
            id: typeof item.id === 'string' && item.id ? item.id : generateId(),
            name: String(item.name || '').trim(),
            character: String(item.character || '').trim(),
            callTime: String(item.callTime || '').trim()
          };
        })
        .filter(function (item) {
          return item.name && item.character && item.callTime;
        });
    }

    return clean;
  }

  function encodeStateToHash(data) {
    var json = JSON.stringify(data);
    var bytes = new TextEncoder().encode(json);
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    var base64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return HASH_PREFIX + base64;
  }

  function decodeStateFromHash(hash) {
    if (!hash || hash.indexOf(HASH_PREFIX) !== 0) {
      return null;
    }
    try {
      var encoded = hash.slice(HASH_PREFIX.length);
      var base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4 !== 0) {
        base64 += '=';
      }
      var binary = atob(base64);
      var bytes = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      var json = new TextDecoder().decode(bytes);
      return sanitizeState(JSON.parse(json));
    } catch (_err) {
      return null;
    }
  }

  function loadState() {
    var sharedState = decodeStateFromHash(window.location.hash);
    if (sharedState) {
      state = sharedState;
      saveState();
      return true;
    }

    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        state = sanitizeState(JSON.parse(stored));
      }
    } catch (_err) {
      state = createEmptyState();
    }
    return false;
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota / privacy-mode errors so UI keeps working
    }
  }

  function clearShareHash() {
    if (window.location.hash && window.location.hash.indexOf(HASH_PREFIX) === 0) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (_err) {
        // Ignore if history API is restricted
      }
    }
  }

  function showFormMessage(el, text, isError) {
    el.textContent = text;
    el.className = 'form-feedback ' + (isError ? 'is-error' : 'is-success');
    el.hidden = false;
  }

  function clearFormMessage(el) {
    el.textContent = '';
    el.hidden = true;
    el.className = 'form-feedback';
  }

  function switchTab(tabName) {
    var isEdit = tabName === 'edit';

    elements.tabEdit.classList.toggle('is-active', isEdit);
    elements.tabEdit.setAttribute('aria-selected', String(isEdit));
    elements.panelEdit.hidden = !isEdit;

    elements.tabSheet.classList.toggle('is-active', !isEdit);
    elements.tabSheet.setAttribute('aria-selected', String(!isEdit));
    elements.panelSheet.hidden = isEdit;

    if (!isEdit) {
      renderCallSheet();
    }
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr) {
      return '—';
    }
    var parts = dateStr.split('-');
    if (parts.length !== 3) {
      return dateStr;
    }
    var year = Number(parts[0]);
    var month = Number(parts[1]) - 1;
    var day = Number(parts[2]);
    var date = new Date(year, month, day);
    if (Number.isNaN(date.getTime())) {
      return dateStr;
    }
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function syncShootInputs() {
    elements.shootDate.value = state.shoot.date;
    elements.shootLocation.value = state.shoot.location;
    elements.shootCallTime.value = state.shoot.generalCallTime;
  }

  function renderEditLists() {
    var sortedScenes = timeUtils.sortByTime(state.scenes, 'time');
    elements.editScenesCount.textContent = String(sortedScenes.length);
    elements.editScenesList.innerHTML = '';

    if (sortedScenes.length === 0) {
      var emptyScenes = document.createElement('li');
      emptyScenes.className = 'empty-note';
      emptyScenes.textContent = 'No scenes added yet.';
      elements.editScenesList.appendChild(emptyScenes);
    } else {
      sortedScenes.forEach(function (scene) {
        var li = document.createElement('li');
        li.className = 'entry-item';

        var details = document.createElement('div');
        details.className = 'entry-details';

        var primary = document.createElement('div');
        primary.className = 'entry-primary';

        var timeBadge = document.createElement('span');
        timeBadge.className = 'entry-badge';
        timeBadge.textContent = scene.time;

        var sceneTitle = document.createElement('span');
        sceneTitle.textContent = 'Scene ' + scene.sceneNumber;

        primary.appendChild(timeBadge);
        primary.appendChild(sceneTitle);

        var secondary = document.createElement('div');
        secondary.className = 'entry-secondary';
        secondary.textContent = scene.description;

        details.appendChild(primary);
        details.appendChild(secondary);

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-delete';
        delBtn.textContent = 'Delete';
        delBtn.setAttribute('aria-label', 'Delete scene ' + scene.sceneNumber);
        delBtn.setAttribute('data-delete-type', 'scene');
        delBtn.setAttribute('data-delete-id', scene.id);

        li.appendChild(details);
        li.appendChild(delBtn);
        elements.editScenesList.appendChild(li);
      });
    }

    var sortedCast = timeUtils.sortByTime(state.cast, 'callTime');
    elements.editCastCount.textContent = String(sortedCast.length);
    elements.editCastList.innerHTML = '';

    if (sortedCast.length === 0) {
      var emptyCast = document.createElement('li');
      emptyCast.className = 'empty-note';
      emptyCast.textContent = 'No cast members added yet.';
      elements.editCastList.appendChild(emptyCast);
    } else {
      sortedCast.forEach(function (member) {
        var li = document.createElement('li');
        li.className = 'entry-item';

        var details = document.createElement('div');
        details.className = 'entry-details';

        var primary = document.createElement('div');
        primary.className = 'entry-primary';

        var timeBadge = document.createElement('span');
        timeBadge.className = 'entry-badge';
        timeBadge.textContent = member.callTime;

        var actorName = document.createElement('span');
        actorName.textContent = member.name;

        primary.appendChild(timeBadge);
        primary.appendChild(actorName);

        var secondary = document.createElement('div');
        secondary.className = 'entry-secondary';
        secondary.textContent = 'Character: ' + member.character;

        details.appendChild(primary);
        details.appendChild(secondary);

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-delete';
        delBtn.textContent = 'Delete';
        delBtn.setAttribute('aria-label', 'Delete cast member ' + member.name);
        delBtn.setAttribute('data-delete-type', 'cast');
        delBtn.setAttribute('data-delete-id', member.id);

        li.appendChild(details);
        li.appendChild(delBtn);
        elements.editCastList.appendChild(li);
      });
    }
  }

  function renderCallSheet() {
    elements.viewDate.textContent = formatDisplayDate(state.shoot.date);
    elements.viewLocation.textContent = state.shoot.location || '—';
    elements.viewCallTime.textContent = state.shoot.generalCallTime || '—';

    var sortedScenes = timeUtils.sortByTime(state.scenes, 'time');
    elements.viewScenesCount.textContent = String(sortedScenes.length);
    elements.viewScenesContainer.innerHTML = '';

    if (sortedScenes.length === 0) {
      var emptyScenes = document.createElement('p');
      emptyScenes.className = 'empty-note';
      emptyScenes.textContent = 'No scenes scheduled yet. Add scenes in the Edit tab.';
      elements.viewScenesContainer.appendChild(emptyScenes);
    } else {
      var sceneList = document.createElement('ul');
      sceneList.className = 'sheet-list';

      sortedScenes.forEach(function (scene) {
        var row = document.createElement('li');
        row.className = 'sheet-row';

        var top = document.createElement('div');
        top.className = 'sheet-row-top';

        var title = document.createElement('span');
        title.className = 'sheet-main';
        title.textContent = 'Scene ' + scene.sceneNumber;

        var timePill = document.createElement('span');
        timePill.className = 'sheet-time';
        timePill.textContent = scene.time;

        top.appendChild(title);
        top.appendChild(timePill);

        var desc = document.createElement('div');
        desc.className = 'sheet-sub';
        desc.textContent = scene.description;

        row.appendChild(top);
        row.appendChild(desc);
        sceneList.appendChild(row);
      });

      elements.viewScenesContainer.appendChild(sceneList);
    }

    var sortedCast = timeUtils.sortByTime(state.cast, 'callTime');
    elements.viewCastCount.textContent = String(sortedCast.length);
    elements.viewCastContainer.innerHTML = '';

    if (sortedCast.length === 0) {
      var emptyCast = document.createElement('p');
      emptyCast.className = 'empty-note';
      emptyCast.textContent = 'No cast calls scheduled yet. Add cast in the Edit tab.';
      elements.viewCastContainer.appendChild(emptyCast);
    } else {
      var castList = document.createElement('ul');
      castList.className = 'sheet-list';

      sortedCast.forEach(function (member) {
        var row = document.createElement('li');
        row.className = 'sheet-row';

        var top = document.createElement('div');
        top.className = 'sheet-row-top';

        var name = document.createElement('span');
        name.className = 'sheet-main';
        name.textContent = member.name;

        var callPill = document.createElement('span');
        callPill.className = 'sheet-time';
        callPill.textContent = member.callTime;

        top.appendChild(name);
        top.appendChild(callPill);

        var character = document.createElement('div');
        character.className = 'sheet-sub';
        character.textContent = 'Character: ' + member.character;

        row.appendChild(top);
        row.appendChild(character);
        castList.appendChild(row);
      });

      elements.viewCastContainer.appendChild(castList);
    }
  }

  function handleShootSubmit(event) {
    event.preventDefault();
    var date = elements.shootDate.value.trim();
    var location = elements.shootLocation.value.trim();
    var generalCallTime = elements.shootCallTime.value.trim();

    if (!date) {
      showFormMessage(elements.shootMessage, 'Please choose a shoot date.', true);
      elements.shootDate.focus();
      return;
    }
    if (!location) {
      showFormMessage(elements.shootMessage, 'Please enter a shoot location.', true);
      elements.shootLocation.focus();
      return;
    }
    if (!generalCallTime) {
      showFormMessage(elements.shootMessage, 'Please enter a general call time.', true);
      elements.shootCallTime.focus();
      return;
    }
    if (!timeUtils.isValidTime(generalCallTime)) {
      showFormMessage(
        elements.shootMessage,
        'Enter a valid call time like 06:30 or 6:30 AM.',
        true
      );
      elements.shootCallTime.focus();
      return;
    }

    state.shoot = {
      date: date,
      location: location,
      generalCallTime: generalCallTime
    };
    saveState();
    clearShareHash();
    renderCallSheet();
    showFormMessage(elements.shootMessage, 'Shoot day details saved.', false);
  }

  function handleSceneSubmit(event) {
    event.preventDefault();
    var sceneNumber = elements.sceneNumber.value.trim();
    var time = elements.sceneTime.value.trim();
    var description = elements.sceneDescription.value.trim();

    if (!sceneNumber) {
      showFormMessage(elements.sceneMessage, 'Please enter a scene number.', true);
      elements.sceneNumber.focus();
      return;
    }
    if (!time) {
      showFormMessage(elements.sceneMessage, 'Please enter a scene time.', true);
      elements.sceneTime.focus();
      return;
    }
    if (!timeUtils.isValidTime(time)) {
      showFormMessage(
        elements.sceneMessage,
        'Enter a valid scene time like 08:30 or 2:15 PM.',
        true
      );
      elements.sceneTime.focus();
      return;
    }
    if (!description) {
      showFormMessage(elements.sceneMessage, 'Please enter a short scene description.', true);
      elements.sceneDescription.focus();
      return;
    }

    state.scenes.push({
      id: generateId(),
      sceneNumber: sceneNumber,
      description: description,
      time: time
    });

    saveState();
    clearShareHash();
    elements.sceneForm.reset();
    renderEditLists();
    renderCallSheet();
    showFormMessage(elements.sceneMessage, 'Scene added.', false);
    elements.sceneNumber.focus();
  }

  function handleCastSubmit(event) {
    event.preventDefault();
    var name = elements.castName.value.trim();
    var character = elements.castCharacter.value.trim();
    var callTime = elements.castTime.value.trim();

    if (!name) {
      showFormMessage(elements.castMessage, 'Please enter an actor name.', true);
      elements.castName.focus();
      return;
    }
    if (!character) {
      showFormMessage(elements.castMessage, 'Please enter a character name.', true);
      elements.castCharacter.focus();
      return;
    }
    if (!callTime) {
      showFormMessage(elements.castMessage, 'Please enter a cast call time.', true);
      elements.castTime.focus();
      return;
    }
    if (!timeUtils.isValidTime(callTime)) {
      showFormMessage(
        elements.castMessage,
        'Enter a valid call time like 07:00 or 7:00 AM.',
        true
      );
      elements.castTime.focus();
      return;
    }

    state.cast.push({
      id: generateId(),
      name: name,
      character: character,
      callTime: callTime
    });

    saveState();
    clearShareHash();
    elements.castForm.reset();
    renderEditLists();
    renderCallSheet();
    showFormMessage(elements.castMessage, 'Cast member added.', false);
    elements.castName.focus();
  }

  function handleDeleteClick(event) {
    var button = event.target.closest('[data-delete-id]');
    if (!button) {
      return;
    }

    var type = button.getAttribute('data-delete-type');
    var id = button.getAttribute('data-delete-id');

    if (type === 'scene') {
      state.scenes = state.scenes.filter(function (scene) {
        return scene.id !== id;
      });
    } else if (type === 'cast') {
      state.cast = state.cast.filter(function (member) {
        return member.id !== id;
      });
    } else {
      return;
    }

    saveState();
    clearShareHash();
    renderEditLists();
    renderCallSheet();
  }

  function showShareStatus(message) {
    elements.shareStatus.textContent = message;
    elements.shareStatus.hidden = false;
  }

  function copyTextFallback(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_err) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  }

  function buildShareUrl() {
    var baseUrl = window.location.href.split('#')[0];
    return baseUrl + encodeStateToHash(state);
  }

  function copyShareLink(url) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard
        .writeText(url)
        .then(function () {
          showShareStatus('Call sheet link copied to clipboard.');
        })
        .catch(function () {
          if (copyTextFallback(url)) {
            showShareStatus('Call sheet link copied to clipboard.');
          } else {
            showShareStatus('Copy failed. Copy the URL from your browser address bar.');
          }
        });
    }

    if (copyTextFallback(url)) {
      showShareStatus('Call sheet link copied to clipboard.');
    } else {
      showShareStatus('Copy failed. Copy the URL from your browser address bar.');
    }
    return Promise.resolve();
  }

  function handleShareClick() {
    var shareUrl = buildShareUrl();
    try {
      window.history.replaceState(null, '', shareUrl);
    } catch (_err) {
      // Ignore if running in a restricted origin
    }

    var summaryParts = [
      state.shoot.date ? formatDisplayDate(state.shoot.date) : null,
      state.shoot.location || null,
      state.shoot.generalCallTime ? 'General Call: ' + state.shoot.generalCallTime : null
    ].filter(Boolean);

    var shareText =
      summaryParts.length > 0 ? summaryParts.join(' • ') : 'Film shoot call sheet';

    if (typeof navigator.share === 'function') {
      navigator
        .share({
          title: 'Call Sheet',
          text: shareText,
          url: shareUrl
        })
        .then(function () {
          showShareStatus('Call sheet shared.');
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') {
            return;
          }
          copyShareLink(shareUrl);
        });
      return;
    }

    copyShareLink(shareUrl);
  }

  function bindEvents() {
    elements.tabEdit.addEventListener('click', function () {
      switchTab('edit');
    });

    elements.tabSheet.addEventListener('click', function () {
      switchTab('sheet');
    });

    elements.shootForm.addEventListener('submit', handleShootSubmit);
    elements.sceneForm.addEventListener('submit', handleSceneSubmit);
    elements.castForm.addEventListener('submit', handleCastSubmit);

    elements.editScenesList.addEventListener('click', handleDeleteClick);
    elements.editCastList.addEventListener('click', handleDeleteClick);

    elements.shootForm.addEventListener('input', function () {
      clearFormMessage(elements.shootMessage);
    });
    elements.sceneForm.addEventListener('input', function () {
      clearFormMessage(elements.sceneMessage);
    });
    elements.castForm.addEventListener('input', function () {
      clearFormMessage(elements.castMessage);
    });

    elements.printBtn.addEventListener('click', function () {
      window.print();
    });

    elements.shareBtn.addEventListener('click', handleShareClick);
  }

  function init() {
    var loadedFromShareHash = loadState();
    syncShootInputs();
    renderEditLists();
    renderCallSheet();
    bindEvents();

    if (loadedFromShareHash) {
      switchTab('sheet');
    }
  }

  init();
})();
