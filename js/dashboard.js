/**
 * Trolley Tracking Dashboard Controller
 * Reactive HTML/CSS/JS controller mirroring produksi.svg, storage.svg, and missing.svg.
 * Exposed as window.TrolleyDashboard
 */
(function (global) {
  'use strict';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMMSS(totalSec) {
    var sec = Math.max(0, Math.floor(totalSec));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function parseMMSS(str) {
    if (!str || typeof str !== 'string') return 0;
    var parts = str.split(':');
    if (parts.length !== 2) return 0;
    var m = parseInt(parts[0], 10);
    var s = parseInt(parts[1], 10);
    if (isNaN(m) || isNaN(s)) return 0;
    return m * 60 + s;
  }

  function pct(part, total) {
    if (!total || total <= 0) return 0;
    return Math.round((part / total) * 100);
  }

  function normalizeOrderId(val) {
    if (val === null || val === undefined) return '';
    var s = String(val).trim();
    if (!s || s === '-') return '';
    var m = s.match(/#?ORD-(?:\d{4}-)?(\d+)/i);
    if (m) return 'ORD-' + m[1].toUpperCase();
    return s;
  }

  class TrolleyDashboardController {
    constructor(initialData) {
      this._seed = deepClone(initialData || {});
      this._state = deepClone(initialData || {});
      this._listeners = {};
      this._tickTimer = null;
      this._highlightedTarget = null;
      this._highlightTimer = null;
      this._resizeObserver = null;
      this._activeTooltipAnchor = null;
      this._activeTooltipKind = null;
      this._alertOverride = null;
      this._lastAlertSignature = '';
      this._topUnhandledAlerts = [];
      this._searchSuggestions = [];
      this._searchActiveIdx = -1;

      this._cacheDOM();
      this._bindEvents();
      this._syncDerivedKPIs();
      this.render();
    }

    /* ------------------------------------------------------------------
       DOM CACHE & EVENT WIRING
       ------------------------------------------------------------------ */

    _cacheDOM() {
      this.dom = {
        zoneDot: document.getElementById('zone-dot'),
        zoneBadge: document.getElementById('zone-badge'),
        zoneTitle: document.getElementById('zone-title'),
        zoneSubtitle: document.getElementById('zone-subtitle'),

        kpiCardOrder: document.getElementById('kpi-card-order'),
        kpiOrderPct: document.getElementById('kpi-order-pct'),
        kpiOrderTotal: document.getElementById('kpi-order-total'),
        kpiOrderProses: document.getElementById('kpi-order-proses'),
        kpiOrderFinish: document.getElementById('kpi-order-finish'),
        kpiOrderBarFinish: document.getElementById('kpi-order-bar-finish'),
        kpiOrderBarProses: document.getElementById('kpi-order-bar-proses'),

        kpiCardTrolley: document.getElementById('kpi-card-trolley'),
        kpiTrolleyLabel: document.getElementById('kpi-trolley-label'),
        kpiTrolleyPct: document.getElementById('kpi-trolley-pct'),
        kpiTrolleyTotal: document.getElementById('kpi-trolley-total'),
        kpiTrolleyUsedLabel: document.getElementById('kpi-trolley-used-label'),
        kpiTrolleyUsed: document.getElementById('kpi-trolley-used'),
        kpiTrolleyUnusedLabel: document.getElementById('kpi-trolley-unused-label'),
        kpiTrolleyUnused: document.getElementById('kpi-trolley-unused'),
        kpiTrolleyBar: document.getElementById('kpi-trolley-bar'),

        kpiCardMachine: document.getElementById('kpi-card-machine'),
        kpiMachinePct: document.getElementById('kpi-machine-pct'),
        kpiMachineTotal: document.getElementById('kpi-machine-total'),
        kpiMachineActive: document.getElementById('kpi-machine-active'),
        kpiMachineInactive: document.getElementById('kpi-machine-inactive'),
        kpiMachineBarActive: document.getElementById('kpi-machine-bar-active'),
        kpiMachineBarInactive: document.getElementById('kpi-machine-bar-inactive'),

        kpiSensorPct: document.getElementById('kpi-sensor-pct'),
        kpiSensorTotal: document.getElementById('kpi-sensor-total'),
        kpiSensorOnline: document.getElementById('kpi-sensor-online'),
        kpiSensorOffline: document.getElementById('kpi-sensor-offline'),
        kpiSensorBarOnline: document.getElementById('kpi-sensor-bar-online'),
        kpiSensorBarOffline: document.getElementById('kpi-sensor-bar-offline'),
        kpiCardSensor: document.getElementById('kpi-card-sensor'),

        kpiCardBattery: document.getElementById('kpi-card-battery'),
        kpiLowBattery: document.getElementById('kpi-low-battery'),
        kpiLowBatteryBar: document.getElementById('kpi-low-battery-bar'),

        tabButtons: Array.prototype.slice.call(document.querySelectorAll('.floor-tab[data-tab]')),
        tabMissingCount: document.getElementById('tab-missing-count'),
        alertWrap: document.getElementById('toolbar-alert-wrap'),
        alertCard: document.getElementById('alert-ticker-card'),
        alertDot: document.getElementById('alert-ticker-dot'),
        alertCount: document.getElementById('alert-ticker-count'),
        alertTrack: document.getElementById('alert-ticker-track'),
        alertPopover: document.getElementById('alert-ticker-popover'),
        searchBox: document.getElementById('trolley-search-box'),
        searchInput: document.getElementById('trolley-search-input'),
        searchClearBtn: document.getElementById('search-clear-btn'),
        searchSubmitBtn: document.getElementById('search-submit-btn'),
        searchDropdown: document.getElementById('search-suggest-dropdown'),

        floorSubbar: document.getElementById('floor-subbar'),
        floorViewport: document.getElementById('floor-scroll-viewport'),
        floorContent: document.getElementById('floor-scroll-content'),

        modal: document.getElementById('detail-modal'),
        modalCard: document.querySelector('#detail-modal .modal-card'),
        modalEyebrow: document.getElementById('modal-eyebrow'),
        modalTitle: document.getElementById('modal-title'),
        modalBody: document.getElementById('modal-body'),
        modalFooter: document.getElementById('modal-footer'),
        modalCloseBtn: document.getElementById('modal-close-btn'),

        secondaryModal: document.getElementById('secondary-modal'),
        secondaryModalCard: document.querySelector('#secondary-modal .modal-card'),
        secondaryModalEyebrow: document.getElementById('secondary-modal-eyebrow'),
        secondaryModalTitle: document.getElementById('secondary-modal-title'),
        secondaryModalBody: document.getElementById('secondary-modal-body'),
        secondaryModalFooter: document.getElementById('secondary-modal-footer'),
        secondaryModalCloseBtn: document.getElementById('secondary-modal-close-btn'),

        tooltip: document.getElementById('trolley-tooltip'),
        toastRegion: document.getElementById('toast-region')
      };
    }

    _bindEvents() {
      var self = this;

      this.dom.tabButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.setTab(btn.getAttribute('data-tab'));
        });
      });

      this.dom.searchInput.addEventListener('input', function (e) {
        self.dom.searchClearBtn.hidden = !e.target.value;
        if (e.target.value && e.target.value.trim()) {
          self._openSearchSuggestions(e.target.value);
        } else {
          self._closeSearchSuggestions();
          if (self._state.searchQuery !== '') {
            self.setSearch('');
          }
        }
      });

      this.dom.searchInput.addEventListener('focus', function () {
        var curVal = self.dom.searchInput ? self.dom.searchInput.value : '';
        if (curVal && curVal.trim() && curVal.trim() !== String(self._state.searchQuery || '').trim()) {
          self._openSearchSuggestions(curVal);
        }
      });

      this.dom.searchInput.addEventListener('keydown', function (e) {
        var dropdownOpen = self.dom.searchDropdown && !self.dom.searchDropdown.hidden;
        if (e.key === 'ArrowDown') {
          if (dropdownOpen && self._searchSuggestions.length > 0) {
            e.preventDefault();
            var nextIdx = self._searchActiveIdx + 1;
            if (nextIdx >= self._searchSuggestions.length) nextIdx = 0;
            self._setActiveSuggestionIndex(nextIdx);
          }
          return;
        }
        if (e.key === 'ArrowUp') {
          if (dropdownOpen && self._searchSuggestions.length > 0) {
            e.preventDefault();
            var prevIdx = self._searchActiveIdx <= 0 ? self._searchSuggestions.length - 1 : self._searchActiveIdx - 1;
            self._setActiveSuggestionIndex(prevIdx);
          }
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          if (dropdownOpen && self._searchActiveIdx >= 0 && self._searchSuggestions[self._searchActiveIdx]) {
            self._selectSearchRecommendation(self._searchActiveIdx);
          } else {
            self._closeSearchSuggestions();
            self.setSearch(self.dom.searchInput.value);
          }
        }
      });

      if (this.dom.searchDropdown) {
        this.dom.searchDropdown.addEventListener('mousedown', function (e) {
          if (e.target.closest('[data-suggest-idx]')) {
            e.preventDefault();
          }
        });
        this.dom.searchDropdown.addEventListener('click', function (e) {
          var itemEl = e.target.closest('[data-suggest-idx]');
          if (!itemEl) return;
          var idx = parseInt(itemEl.getAttribute('data-suggest-idx'), 10);
          if (!isNaN(idx)) {
            self._selectSearchRecommendation(idx);
          }
        });
      }

      if (this.dom.searchSubmitBtn) {
        this.dom.searchSubmitBtn.addEventListener('click', function () {
          self._closeSearchSuggestions();
          self.setSearch(self.dom.searchInput.value);
        });
      }

      this.dom.searchClearBtn.addEventListener('click', function () {
        self._closeSearchSuggestions();
        self.setSearch('');
        self.dom.searchInput.focus();
      });

      document.addEventListener('click', function (e) {
        if (self.dom.searchBox && !self.dom.searchBox.contains(e.target)) {
          self._closeSearchSuggestions();
        }
      });

      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          self.dom.searchInput.focus();
          self.dom.searchInput.select();
        } else if (e.key === 'Escape') {
          if (self.dom.secondaryModal && !self.dom.secondaryModal.hidden && !self.dom.secondaryModal.classList.contains('is-closing')) {
            e.preventDefault();
            self.closeSecondaryModal();
          } else if (!self.dom.modal.hidden && !self.dom.modal.classList.contains('is-closing')) {
            e.preventDefault();
            self.closeDetailModal();
          } else if (self.dom.alertWrap && self.dom.alertWrap.classList.contains('is-open')) {
            e.preventDefault();
            self.dom.alertWrap.classList.remove('is-open');
            if (self.dom.alertCard) self.dom.alertCard.setAttribute('aria-expanded', 'false');
          } else if (self.dom.searchDropdown && !self.dom.searchDropdown.hidden) {
            e.preventDefault();
            self._closeSearchSuggestions();
          } else if (self._state.searchQuery || (self.dom.searchInput && self.dom.searchInput.value)) {
            e.preventDefault();
            self.setSearch('');
          }
        }
      });

      if (this.dom.alertCard && this.dom.alertWrap) {
        var handleAlertCardClick = function () {
          self.dom.alertWrap.classList.remove('is-open');
          self.dom.alertCard.setAttribute('aria-expanded', 'false');
          if (document.activeElement && self.dom.alertWrap.contains(document.activeElement)) {
            document.activeElement.blur();
          }
          self.openAllErrorsModal();
        };
        this.dom.alertCard.addEventListener('click', function () {
          handleAlertCardClick();
        });
        this.dom.alertCard.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          handleAlertCardClick();
        });
        document.addEventListener('click', function (e) {
          if (!self.dom.alertWrap.contains(e.target) && self.dom.alertWrap.classList.contains('is-open')) {
            self.dom.alertWrap.classList.remove('is-open');
            self.dom.alertCard.setAttribute('aria-expanded', 'false');
          }
        });
      }

      if (this.dom.alertPopover) {
        this.dom.alertPopover.addEventListener('click', function (e) {
          var closeAlertOverlay = function () {
            if (self.dom.alertWrap) {
              self.dom.alertWrap.classList.remove('is-open');
              if (self.dom.alertCard) self.dom.alertCard.setAttribute('aria-expanded', 'false');
            }
            if (document.activeElement && self.dom.alertWrap && self.dom.alertWrap.contains(document.activeElement)) {
              document.activeElement.blur();
            }
          };

          var openAllBtn = e.target.closest('[data-open-all-errors]');
          if (openAllBtn) {
            closeAlertOverlay();
            self.openAllErrorsModal();
            return;
          }

          var itemBtn = e.target.closest('[data-alert-idx]');
          if (!itemBtn) return;
          var idx = parseInt(itemBtn.getAttribute('data-alert-idx'), 10);
          var alert = self._topUnhandledAlerts[idx];
          closeAlertOverlay();
          if (alert) self._jumpToAlertTarget(alert);
        });
      }

      if (this.dom.kpiCardOrder) {
        this.dom.kpiCardOrder.addEventListener('click', function () {
          self.openOrderListModal();
        });
        this.dom.kpiCardOrder.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            self.openOrderListModal();
          }
        });
      }

      if (this.dom.kpiCardMachine) {
        this.dom.kpiCardMachine.addEventListener('click', function () {
          self.openMachineListModal();
        });
        this.dom.kpiCardMachine.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            self.openMachineListModal();
          }
        });
      }

      if (this.dom.kpiCardBattery) {
        this.dom.kpiCardBattery.addEventListener('click', function () {
          self.openLowBatteryListModal();
        });
        this.dom.kpiCardBattery.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            self.openLowBatteryListModal();
          }
        });
      }

      if (this.dom.kpiCardTrolley) {
        this.dom.kpiCardTrolley.addEventListener('click', function () {
          self.openTrolleyListModal();
        });
        this.dom.kpiCardTrolley.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            self.openTrolleyListModal();
          }
        });
      }

      if (this.dom.kpiCardSensor) {
        this.dom.kpiCardSensor.addEventListener('click', function () {
          self.openSensorListModal();
        });
        this.dom.kpiCardSensor.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            self.openSensorListModal();
          }
        });
      }

      this.dom.modalCloseBtn.addEventListener('click', function () {
        self.closeDetailModal();
      });

      this.dom.modal.addEventListener('click', function (e) {
        if (e.target === self.dom.modal) {
          self.closeDetailModal();
        }
      });

      if (this.dom.secondaryModalCloseBtn) {
        this.dom.secondaryModalCloseBtn.addEventListener('click', function () {
          self.closeSecondaryModal();
        });
      }

      if (this.dom.secondaryModal) {
        this.dom.secondaryModal.addEventListener('click', function (e) {
          if (e.target === self.dom.secondaryModal) {
            self.closeSecondaryModal();
          }
        });
      }

      // Delegated events inside subbar
      this.dom.floorSubbar.addEventListener('click', function (e) {
        var filterBtn = e.target.closest('[data-filter-kind]');
        if (!filterBtn) return;
        var kind = filterBtn.getAttribute('data-filter-kind');
        var val = filterBtn.getAttribute('data-filter-val');
        if (kind === 'storage') {
          self.setStorageFilter(val);
        } else if (kind === 'missing') {
          self.setMissingFilter(val);
        }
      });

      // Delegated events inside floorContent
      this.dom.floorContent.addEventListener('click', function (e) {
        var queueBtn = e.target.closest('[data-queue-machine]');
        if (queueBtn) {
          e.stopPropagation();
          self.openQueueModal(queueBtn.getAttribute('data-queue-machine'));
          return;
        }

        var navBtn = e.target.closest('[data-carousel-area]');
        if (navBtn) {
          var areaId = navBtn.getAttribute('data-carousel-area');
          var dir = parseInt(navBtn.getAttribute('data-carousel-dir'), 10) || 1;
          self.scrollStorageArea(areaId, dir * 388);
          return;
        }

        var missingAction = e.target.closest('[data-missing-action]');
        if (missingAction) {
          var actionType = missingAction.getAttribute('data-missing-action');
          var trolleyId = missingAction.getAttribute('data-trolley-id');
          if (actionType === 'audit') {
            self.openMissingAuditModal(trolleyId);
            self._emit('action:audit', { trolleyId: trolleyId });
          } else if (actionType === 'locateBay') {
            var bayCode = missingAction.getAttribute('data-target-bay');
            self._emit('action:locate', { trolleyId: trolleyId, bayCode: bayCode });
            if (bayCode) {
              self.focusStorageBay(bayCode);
            }
          } else if (actionType === 'resolve') {
            self.resolveMissingTrolley(trolleyId);
          }
          return;
        }

        var machineCard = e.target.closest('[data-machine-id]');
        if (machineCard) {
          var mId = machineCard.getAttribute('data-machine-id');
          var machine = self._findMachine(mId);
          self._emit('machine:click', { machineId: mId, machine: machine ? deepClone(machine) : null });
          return;
        }

        var bayCard = e.target.closest('[data-bay-id]');
        if (bayCard) {
          var bId = bayCard.getAttribute('data-bay-id');
          var areaIdAttr = bayCard.getAttribute('data-area-id');
          var bayInfo = self._findBay(areaIdAttr, bId);
          self._emit('bay:click', { areaId: areaIdAttr, bayId: bId, bay: bayInfo ? deepClone(bayInfo) : null });
          return;
        }

        var slotEl = e.target.closest('[data-slot-trolley]');
        if (slotEl) {
          var tId = slotEl.getAttribute('data-slot-trolley');
          if (tId) {
            self._emit('trolley:click', { trolleyId: tId });
          }
        }
      });

      document.addEventListener('mouseover', function (e) {
        var target = self._resolveHoverTarget(e.target);
        if (!target) {
          self.hideTrolleyTooltip();
          return;
        }
        if (self._activeTooltipAnchor === target.el && self._activeTooltipKind === target.kind) return;
        if (target.kind === 'trolley') {
          self.showTrolleyTooltip(target.el);
        } else {
          self.showSensorTooltip(target.el);
        }
      });

      document.addEventListener('mouseout', function (e) {
        var anchor = self._activeTooltipAnchor;
        if (!anchor) return;
        var related = e.relatedTarget;
        var root = related && related.getRootNode ? related.getRootNode() : null;
        var relatedNode = (root && root.host) ? root.host : related;
        var nextTarget = relatedNode ? self._resolveHoverTarget(relatedNode) : null;
        if (nextTarget && nextTarget.el === anchor && nextTarget.kind === self._activeTooltipKind) return;
        if (!nextTarget) {
          self.hideTrolleyTooltip();
        }
      });

      if (this.dom.floorViewport) {
        this.dom.floorViewport.addEventListener('scroll', function () {
          self.hideTrolleyTooltip();
        }, { passive: true });
      }
      if (this.dom.modalBody) {
        this.dom.modalBody.addEventListener('scroll', function () {
          self.hideTrolleyTooltip();
        }, { passive: true });
      }
      window.addEventListener('scroll', function () {
        self.hideTrolleyTooltip();
      }, { passive: true });
      window.addEventListener('resize', function () {
        self.hideTrolleyTooltip();
      });

      if (typeof ResizeObserver !== 'undefined') {
        this._resizeObserver = new ResizeObserver(function () {
          self._syncAllCarousels();
        });
      }
    }

    /* ------------------------------------------------------------------
       PUBLIC EVENT BUS
       ------------------------------------------------------------------ */

    on(eventName, handler) {
      if (typeof handler !== 'function') return this;
      if (!this._listeners[eventName]) {
        this._listeners[eventName] = [];
      }
      this._listeners[eventName].push(handler);
      return this;
    }

    off(eventName, handler) {
      if (!this._listeners[eventName]) return this;
      if (!handler) {
        delete this._listeners[eventName];
        return this;
      }
      this._listeners[eventName] = this._listeners[eventName].filter(function (fn) {
        return fn !== handler;
      });
      return this;
    }

    _emit(eventName, payload) {
      var list = this._listeners[eventName];
      if (!list || !list.length) return;
      list.slice().forEach(function (fn) {
        try {
          fn(payload);
        } catch (err) {
          console.error('[TrolleyDashboard listener error]', eventName, err);
        }
      });
    }

    /* ------------------------------------------------------------------
       PUBLIC STATE & CONTROL API
       ------------------------------------------------------------------ */

    getState() {
      return deepClone(this._state);
    }

    setState(partialState) {
      if (!partialState || typeof partialState !== 'object') return this;
      Object.keys(partialState).forEach((key) => {
        this._state[key] = deepClone(partialState[key]);
      });
      if (!partialState.kpi && (partialState.lines || partialState.storageAreas || partialState.missingTrolleys)) {
        this._syncDerivedKPIs();
      }
      this.render();
      this._emit('state:change', this.getState());
      return this;
    }

    reset() {
      this.stopClockTick();
      this._highlightedTarget = null;
      this._state = deepClone(this._seed);
      this._syncDerivedKPIs();
      this.render();
      this._emit('state:reset', this.getState());
      return this;
    }

    recalculateKPIs() {
      this._syncDerivedKPIs();
      this._renderKPIs();
      this._emit('kpi:update', deepClone(this._state.kpi));
      return this;
    }

    setTab(tabId) {
      var allowed = ['produksi', 'storage', 'missing'];
      if (allowed.indexOf(tabId) === -1) return this;
      if (this._state.activeTab === tabId) return this;
      this._state.activeTab = tabId;
      this.render();
      if (this.dom.floorViewport) {
        this.dom.floorViewport.scrollTop = 0;
      }
      this._emit('tab:change', { tab: tabId });
      return this;
    }

    setSearch(query) {
      this._closeSearchSuggestions();
      var val = typeof query === 'string' ? query : '';
      var queryUpper = val.trim().toUpperCase();
      var prevTab = this._state.activeTab;

      this._state.searchQuery = val;
      if (this.dom.searchInput && this.dom.searchInput.value !== val) {
        this.dom.searchInput.value = val;
      }

      var match = queryUpper ? this._findBestSearchMatch(queryUpper) : null;
      var switchedTab = Boolean(match && match.tab !== prevTab);

      if (!match || !match.inQueue) {
        this.closeDetailModal();
      }

      if (switchedTab) {
        this._state.activeTab = match.tab;
        if (match.tab === 'storage' && this._state.storageFilter !== 'all' && match.bayState !== this._state.storageFilter) {
          this._state.storageFilter = 'all';
        }
        if (match.tab === 'missing' && this._state.missingFilter !== 'all') {
          this._state.missingFilter = 'all';
        }
        this._renderHeaderZone();
        this._renderKPIs();
        this._updateToolbar();
        this._renderSubbar();
        this._renderFloor();
        this._emit('tab:change', { tab: match.tab });
      } else {
        this._updateToolbar();
        this._renderFloor();
      }

      if (match && match.selector) {
        this._scrollAndPulse(match.selector, Boolean(match.inQueue));
      }

      if (match && match.inQueue && match.machineId) {
        this.openQueueModal(match.machineId, { highlightTrolleyId: match.queueTrolleyId });
      }

      this._emit('search:change', { query: val, match: match });
      return this;
    }

    setStorageFilter(filterId) {
      var allowed = ['all', 'ready', 'transit', 'empty', 'alert'];
      if (allowed.indexOf(filterId) === -1) return this;
      this._state.storageFilter = filterId;
      if (this._state.activeTab === 'storage') {
        this._renderSubbar();
        this._renderFloor();
      }
      this._emit('filter:change', { view: 'storage', filter: filterId });
      return this;
    }

    setMissingFilter(filterId) {
      var allowed = ['all', 'overdue', 'loaded', 'empty', 'storage'];
      if (allowed.indexOf(filterId) === -1) return this;
      this._state.missingFilter = filterId;
      if (this._state.activeTab === 'missing') {
        this._renderSubbar();
        this._renderFloor();
      }
      this._emit('filter:change', { view: 'missing', filter: filterId });
      return this;
    }

    updateKPI(kpiPatch) {
      if (!kpiPatch || typeof kpiPatch !== 'object') return this;
      var kpi = this._state.kpi;
      Object.keys(kpiPatch).forEach(function (group) {
        if (kpi[group] && typeof kpiPatch[group] === 'object') {
          Object.assign(kpi[group], kpiPatch[group]);
        } else {
          kpi[group] = kpiPatch[group];
        }
      });
      this._renderKPIs();
      this._emit('kpi:update', deepClone(this._state.kpi));
      return this;
    }

    updateLine(lineId, patch) {
      var line = this._state.lines.find(function (l) { return l.id === lineId; });
      if (!line || !patch) return this;
      Object.assign(line, patch);
      if (this._state.activeTab === 'produksi') {
        this._renderHeaderZone();
        this._renderFloor();
      }
      return this;
    }

    updateMachine(machineId, patch) {
      var machine = this._findMachine(machineId);
      if (!machine || !patch) return this;
      Object.assign(machine, patch);
      if (patch.status !== undefined) {
        var stLower = String(patch.status || '').toLowerCase();
        if (stLower === 'inactive') {
          machine.inactive = true;
          machine.standby = false;
          machine.error = false;
        } else if (stLower === 'standby') {
          machine.inactive = false;
          machine.standby = true;
          machine.error = false;
        } else if (stLower === 'error' || stLower === 'overtime') {
          machine.inactive = false;
          machine.standby = false;
          machine.error = true;
        } else if (stLower === 'running') {
          machine.inactive = false;
          machine.standby = false;
          machine.error = false;
        }
      }
      if (patch.orderId !== undefined) {
        machine.metricLabel = 'ORDER ID';
        machine.metricValue = patch.orderId;
        machine.metricUnit = '';
      }
      this._syncDerivedKPIs();
      this._renderKPIs();
      this._renderAlertBanner();
      if (this._state.activeTab === 'produksi') {
        this._renderFloor();
      }
      return this;
    }

    setMachineStatus(machineId, status, patch) {
      var machine = this._findMachine(machineId);
      if (!machine) return this;
      var norm = String(status || 'running').toLowerCase().trim();
      var stateKey = norm === 'overtime' ? 'error' : norm;
      if (['inactive', 'standby', 'running', 'error'].indexOf(stateKey) === -1) {
        stateKey = 'running';
      }

      var basePatch;
      if (stateKey === 'inactive') {
        basePatch = {
          status: 'inactive',
          inactive: true,
          standby: false,
          error: false,
          led: 'gray',
          statusTone: 'gray',
          statusText: 'Inactive',
          timerLabel: 'OFF',
          progressPct: 0
        };
      } else if (stateKey === 'standby') {
        basePatch = {
          status: 'standby',
          inactive: false,
          standby: true,
          error: false,
          led: 'amber',
          statusTone: 'amber',
          statusText: 'Standby / Loading',
          timerLabel: 'IDLE'
        };
      } else if (stateKey === 'error') {
        basePatch = {
          status: norm === 'overtime' ? 'overtime' : 'error',
          inactive: false,
          standby: false,
          error: true,
          led: 'red',
          statusTone: 'red',
          statusText: norm === 'overtime' ? 'Over Target' : 'Machine Error',
          timerLabel: 'TIMER'
        };
      } else {
        var defaultStatusText = machine.stage === 'dyeing' ? 'Dyeing Cycle' : 'Running Normal';
        basePatch = {
          status: 'running',
          inactive: false,
          standby: false,
          error: false,
          led: 'green',
          statusTone: 'green',
          statusText: defaultStatusText,
          timerLabel: 'TIMER'
        };
      }

      var finalPatch = Object.assign({}, basePatch, patch || {});
      if (stateKey === 'running' && finalPatch.timerValue === undefined && finalPatch.targetTime === undefined && this._isOverTarget(Object.assign({}, machine, finalPatch))) {
        finalPatch.timerValue = '00:30';
      }
      this.updateMachine(machineId, finalPatch);
      this._emit('machine:status', { machineId: machineId, status: stateKey, machine: deepClone(machine) });
      return this;
    }

    updateMachineTrolley(machineId, slotType, trolleyData) {
      var machine = this._findMachine(machineId);
      if (!machine) return this;
      if (slotType === 'in') {
        var prevInOnline = machine.trolleyIn && machine.trolleyIn.sensorOnline !== false;
        machine.trolleyIn = Object.assign({ id: null, color: 'empty', queue: 0, sensorOnline: prevInOnline }, trolleyData || {});
      } else if (slotType === 'out') {
        var prevOutOnline = machine.trolleyOut && machine.trolleyOut.sensorOnline !== false;
        machine.trolleyOut = Object.assign({ id: null, color: 'empty', sensorOnline: prevOutOnline }, trolleyData || {});
      }
      this._syncDerivedKPIs();
      this._renderKPIs();
      if (this._state.activeTab === 'produksi') {
        this._updateToolbar();
        this._renderFloor();
      }
      return this;
    }

    setMachineQueue(machineId, queueItems) {
      var machine = this._findMachine(machineId);
      if (!machine) return this;
      var rawItems = Array.isArray(queueItems) ? deepClone(queueItems) : [];
      var prevOnline = machine.trolleyIn && machine.trolleyIn.sensorOnline !== false;
      if (!machine.trolleyIn) {
        machine.trolleyIn = { id: null, color: 'empty', queue: 0, sensorOnline: prevOnline, queueItems: [] };
      }
      var dockedUpper = machine.trolleyIn.id ? String(machine.trolleyIn.id).toUpperCase() : '';
      var items = rawItems.filter(function (q) {
        var qUpper = q && q.id ? String(q.id).toUpperCase() : '';
        return !dockedUpper || qUpper !== dockedUpper;
      });
      machine.trolleyIn.queueItems = items;
      machine.trolleyIn.queue = items.length;
      this._syncDerivedKPIs();
      this._renderKPIs();
      if (this._state.activeTab === 'produksi') {
        this._updateToolbar();
        this._renderFloor();
      }
      this._emit('queue:update', { machineId: machineId, queueItems: deepClone(items) });
      return this;
    }

    setSlotSensorStatus(machineId, slotType, isOnline) {
      var machine = this._findMachine(machineId);
      if (!machine) return this;
      var slotKey = slotType === 'in' ? 'trolleyIn' : slotType === 'out' ? 'trolleyOut' : null;
      if (!slotKey) return this;
      if (!machine[slotKey]) {
        machine[slotKey] = slotType === 'in'
          ? { id: null, color: 'empty', queue: 0, sensorOnline: Boolean(isOnline) }
          : { id: null, color: 'empty', sensorOnline: Boolean(isOnline) };
      } else {
        machine[slotKey].sensorOnline = Boolean(isOnline);
      }
      this._syncDerivedKPIs();
      this._renderKPIs();
      if (this._state.activeTab === 'produksi') {
        this._renderFloor();
      }
      this._emit('sensor:change', { machineId: machineId, slotType: slotType, sensorOnline: Boolean(isOnline) });
      return this;
    }

    setStorageBay(areaId, bayId, patch) {
      var found = this._findBay(areaId, bayId);
      if (!found || !patch) return this;
      Object.assign(found, patch);
      this._syncDerivedKPIs();
      this._renderKPIs();
      if (this._state.activeTab === 'storage') {
        this._renderHeaderZone();
        this._renderSubbar();
        this._renderFloor();
      }
      return this;
    }

    addProductionLine(lineObj) {
      if (!lineObj || !lineObj.id) return this;
      this._state.lines.push(deepClone(lineObj));
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      if (this._state.activeTab === 'produksi') {
        this._renderFloor();
      }
      return this;
    }

    addMachineToLine(lineId, machineObj) {
      var line = this._state.lines.find(function (l) { return l.id === lineId; });
      if (!line || !machineObj || !machineObj.id) return this;
      var clone = deepClone(machineObj);
      line.machines.push(clone);
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      if (this._state.activeTab === 'produksi') {
        this._renderFloor();
      }
      this._emit('machine:add', { lineId: lineId, machine: clone });
      return this;
    }

    removeMachineFromLine(lineId, machineId) {
      var line = this._state.lines.find(function (l) { return l.id === lineId; });
      if (!line) return this;
      var before = line.machines.length;
      line.machines = line.machines.filter(function (m) { return m.id !== machineId; });
      if (line.machines.length === before) return this;
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      if (this._state.activeTab === 'produksi') {
        this._renderFloor();
      }
      this._emit('machine:remove', { lineId: lineId, machineId: machineId });
      return this;
    }

    setTrolleyInfo(trolleyId, patch) {
      if (!trolleyId || !patch || typeof patch !== 'object') return this;
      var idUpper = String(trolleyId).toUpperCase();
      if (!this._state.trolleyMeta) {
        this._state.trolleyMeta = {};
      }
      var existing = this._state.trolleyMeta[idUpper] || {};
      var updated = Object.assign({}, existing, deepClone(patch));
      this._state.trolleyMeta[idUpper] = updated;

      if (patch.orderId !== undefined || typeof patch.battery === 'number') {
        this._syncDerivedKPIs();
        this._renderKPIs();
      }

      if ((patch.status !== undefined || patch.load !== undefined || patch.isEmpty !== undefined) &&
        (this._state.activeTab === 'produksi' || this._state.activeTab === 'storage')) {
        var wasTooltipForThis = this._activeTooltipAnchor &&
          this._activeTooltipAnchor.getAttribute('data-tooltip-trolley') === idUpper;
        this._renderFloor();
        if (wasTooltipForThis) {
          var refreshed = this.dom.floorContent.querySelector('[data-tooltip-trolley="' + CSS.escape(idUpper) + '"].trolley-graphic') ||
            this.dom.floorContent.querySelector('[data-tooltip-trolley="' + CSS.escape(idUpper) + '"]');
          if (refreshed) {
            this.showTrolleyTooltip(refreshed);
          }
        }
      } else if (this._activeTooltipAnchor && this._activeTooltipAnchor.getAttribute('data-tooltip-trolley') === idUpper) {
        this.showTrolleyTooltip(this._activeTooltipAnchor);
      }

      this._emit('trolley:info', { trolleyId: idUpper, info: deepClone(updated) });
      return this;
    }

    _formatTrolleyFlowStatus(flowEvent, machineCode, opts) {
      var ev = String(flowEvent || 'ready').toLowerCase();
      var code = machineCode ? String(machineCode).toUpperCase() : '-';
      var o = opts || {};

      if (ev === 'to-in') {
        return { status: 'En route to ' + code + ' Slot IN', tone: o.tone || 'warn' };
      }
      if (ev === 'queue-in') {
        return { status: 'Queued at ' + code, tone: o.tone || 'ok' };
      }
      if (ev === 'in-slot') {
        return { status: 'In Slot IN of ' + code, tone: o.tone || 'ok' };
      }
      if (ev === 'exit-in') {
        if (o.hasNextTask === false) {
          return { status: 'Ready for use', tone: o.tone || 'ok' };
        }
        if (o.hasNextTask === true && o.nextMachineCode) {
          return { status: 'En route to ' + String(o.nextMachineCode).toUpperCase() + ' Slot IN', tone: o.tone || 'warn' };
        }
        return { status: 'Exited ' + code + ' Slot IN', tone: o.tone || 'warn' };
      }
      if (ev === 'to-out') {
        return { status: 'En route to ' + code + ' Slot OUT', tone: o.tone || 'warn' };
      }
      if (ev === 'out-slot') {
        return { status: 'In Slot OUT of ' + code, tone: o.tone || 'ok' };
      }
      if (ev === 'exit-out') {
        if (o.hasNextTask === false) {
          return { status: 'Ready for use', tone: o.tone || 'ok' };
        }
        if (o.hasNextTask === true && o.nextMachineCode) {
          return { status: 'En route to ' + String(o.nextMachineCode).toUpperCase() + ' Slot IN', tone: o.tone || 'warn' };
        }
        return { status: 'Exited ' + code + ' Slot OUT', tone: o.tone || 'warn' };
      }
      if (ev === 'error') {
        var slotLbl = String(o.slot || 'IN').toUpperCase() === 'OUT' ? 'OUT' : 'IN';
        var exp = o.expectedMachineCode ? ' (expected ' + String(o.expectedMachineCode).toUpperCase() + ')' : '';
        return { status: o.message || ('Wrong slot at ' + code + ' Slot ' + slotLbl + exp), tone: 'danger' };
      }
      return { status: 'Ready for use', tone: o.tone || 'ok' };
    }

    setTrolleyFlowStatus(trolleyId, flowEvent, options) {
      if (!trolleyId) return this;
      var idUpper = String(trolleyId).toUpperCase();
      var o = options || {};
      var mCode = o.machineCode || '';
      if (!mCode && o.machineId) {
        var found = this._findMachine(o.machineId);
        if (found) mCode = found.code || found.id;
      }
      var formatted = this._formatTrolleyFlowStatus(flowEvent, mCode, o);

      var evLower = String(flowEvent || 'ready').toLowerCase();
      var targetColor = 'green';
      var isMovingToMachine = evLower === 'to-in' || evLower === 'to-out' ||
        ((evLower === 'exit-in' || evLower === 'exit-out') && o.hasNextTask === true && o.nextMachineCode);
      if (formatted.tone === 'danger' || evLower === 'error') {
        targetColor = 'red';
      } else if (isMovingToMachine) {
        targetColor = 'yellow';
      }

      // Keep underlying slot / queue / storage visual color in sync
      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          if (m.trolleyIn && m.trolleyIn.id && String(m.trolleyIn.id).toUpperCase() === idUpper) {
            m.trolleyIn.color = targetColor;
          }
          if (m.trolleyOut && m.trolleyOut.id && String(m.trolleyOut.id).toUpperCase() === idUpper) {
            m.trolleyOut.color = targetColor;
          }
          if (m.trolleyIn && Array.isArray(m.trolleyIn.queueItems)) {
            m.trolleyIn.queueItems.forEach(function (q) {
              if (q && q.id && String(q.id).toUpperCase() === idUpper) {
                q.color = targetColor;
              }
            });
          }
        });
      });

      (this._state.storageAreas || []).forEach(function (area) {
        (area.bays || []).forEach(function (bay) {
          if (bay.trolleyId && String(bay.trolleyId).toUpperCase() === idUpper) {
            bay.state = targetColor === 'red' ? 'alert' : (targetColor === 'yellow' ? 'transit' : 'ready');
          }
        });
      });

      var patch = { status: formatted.status, tone: formatted.tone };
      if (o.orderId !== undefined) patch.orderId = o.orderId;
      if (o.lastDetect !== undefined) patch.lastDetect = o.lastDetect;
      if (o.load !== undefined) patch.load = o.load;
      if (typeof o.battery === 'number') patch.battery = o.battery;
      this.setTrolleyInfo(idUpper, patch);

      if (this._state.activeTab === 'storage') {
        this._renderFloor();
      }

      this._emit('trolley:flow', {
        trolleyId: idUpper,
        flowEvent: flowEvent,
        machineCode: mCode,
        status: formatted.status,
        tone: formatted.tone
      });
      return this;
    }

    setSensorInfo(machineId, slotType, patch) {
      if (!machineId || !slotType || !patch || typeof patch !== 'object') return this;
      var slotKey = String(slotType).toLowerCase() === 'out' ? 'out' : 'in';
      var key = machineId + ':' + slotKey;
      if (!this._state.sensorMeta) {
        this._state.sensorMeta = {};
      }
      var existing = this._state.sensorMeta[key] || {};
      var updated = Object.assign({}, existing, deepClone(patch));
      this._state.sensorMeta[key] = updated;

      if (typeof patch.online === 'boolean') {
        this.setSlotSensorStatus(machineId, slotKey, patch.online);
      }

      if (this._activeTooltipKind === 'sensor' && this._activeTooltipAnchor &&
        this._activeTooltipAnchor.getAttribute('data-tooltip-sensor-machine') === machineId &&
        this._activeTooltipAnchor.getAttribute('data-tooltip-sensor-slot') === slotKey) {
        this.showSensorTooltip(this._activeTooltipAnchor);
      }

      this._emit('sensor:info', { machineId: machineId, slot: slotKey, info: deepClone(updated) });
      return this;
    }

    addStorageArea(areaObj) {
      if (!areaObj || !areaObj.id) return this;
      this._state.storageAreas.push(deepClone(areaObj));
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      if (this._state.activeTab === 'storage') {
        this._renderSubbar();
        this._renderFloor();
      }
      return this;
    }

    addCompletedOrder(orderObj) {
      if (!orderObj || !orderObj.orderId) return this;
      if (!Array.isArray(this._state.completedOrders)) {
        this._state.completedOrders = [];
      }
      var normId = normalizeOrderId(orderObj.orderId) || String(orderObj.orderId).trim();
      var idx = this._state.completedOrders.findIndex(function (o) {
        return normalizeOrderId(o && o.orderId) === normId;
      });
      var entry = Object.assign({
        stage: 'finishing',
        stageLabel: 'Finishing',
        lineName: 'LINE 01',
        machineCode: 'FIN-01',
        material: '-',
        trolleyCount: 1,
        operator: '-',
        completedAt: '11 Dec 2026 • 18:48'
      }, deepClone(orderObj), { orderId: normId });

      if (idx !== -1) {
        this._state.completedOrders[idx] = entry;
      } else {
        this._state.completedOrders.unshift(entry);
      }
      this._syncDerivedKPIs();
      this._renderKPIs();
      return this;
    }

    addMissingTrolley(item) {
      if (!item || !item.id) return this;
      var exists = this._state.missingTrolleys.some(function (m) { return m.id === item.id; });
      if (!exists) {
        this._state.missingTrolleys.unshift(deepClone(item));
      }
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      if (this._state.activeTab === 'missing') {
        this._renderSubbar();
        this._renderFloor();
      }
      return this;
    }

    updateMissingTrolley(trolleyId, patch) {
      var item = this._state.missingTrolleys.find(function (m) { return m.id === trolleyId; });
      if (!item || !patch) return this;
      Object.assign(item, patch);
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      if (this._state.activeTab === 'missing') {
        this._renderSubbar();
        this._renderFloor();
      }
      return this;
    }

    resolveMissingTrolley(trolleyId) {
      var before = this._state.missingTrolleys.length;
      this._state.missingTrolleys = this._state.missingTrolleys.filter(function (m) {
        return m.id !== trolleyId;
      });
      if (this._state.missingTrolleys.length === before) return this;
      this._syncDerivedKPIs();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      if (this._state.activeTab === 'missing') {
        this._renderSubbar();
        this._renderFloor();
      }
      this.showToast(trolleyId + ' marked as found and restored to active pool.');
      this._emit('action:resolve', { trolleyId: trolleyId });
      return this;
    }

    focusTrolley(trolleyId) {
      if (!trolleyId) return this;
      var targetUpper = trolleyId.toUpperCase();

      // Check Produksi
      var inProduksi = this._state.lines.some(function (line) {
        return line.machines.some(function (m) {
          return (m.trolleyIn && m.trolleyIn.id && m.trolleyIn.id.toUpperCase() === targetUpper) ||
            (m.trolleyOut && m.trolleyOut.id && m.trolleyOut.id.toUpperCase() === targetUpper);
        });
      });

      if (inProduksi) {
        this._state.activeTab = 'produksi';
        this._highlightedTarget = targetUpper;
        this.render();
        this._scrollAndPulse('[data-slot-trolley="' + CSS.escape(targetUpper) + '"]');
        return this;
      }

      // Check Storage
      var inStorage = null;
      this._state.storageAreas.forEach(function (area) {
        area.bays.forEach(function (bay) {
          if (bay.trolleyId && bay.trolleyId.toUpperCase() === targetUpper) {
            inStorage = bay.code;
          }
        });
      });

      if (inStorage) {
        return this.focusStorageBay(inStorage);
      }

      // Check Missing
      var inMissing = this._state.missingTrolleys.some(function (m) {
        return m.id.toUpperCase() === targetUpper;
      });

      if (inMissing) {
        this._state.activeTab = 'missing';
        this._state.missingFilter = 'all';
        this._highlightedTarget = targetUpper;
        this.render();
        this._scrollAndPulse('[data-missing-id="' + CSS.escape(targetUpper) + '"]');
      }

      return this;
    }

    focusStorageBay(bayCode) {
      if (!bayCode) return this;
      var codeUpper = bayCode.toUpperCase();
      this._state.activeTab = 'storage';
      this._state.storageFilter = 'all';
      this._state.searchQuery = '';
      this._highlightedTarget = codeUpper;
      this.render();
      this._scrollAndPulse('[data-bay-code="' + CSS.escape(codeUpper) + '"]');
      return this;
    }

    scrollStorageArea(areaId, deltaPx) {
      var track = this.dom.floorContent.querySelector('[data-track-area="' + CSS.escape(areaId) + '"]');
      if (!track) return this;
      track.scrollBy({ left: deltaPx, behavior: 'smooth' });
      return this;
    }

    startClockTick() {
      if (this._tickTimer) return this;
      var self = this;
      this._tickTimer = setInterval(function () {
        var changed = false;
        self._state.lines.forEach(function (line) {
          line.machines.forEach(function (m) {
            var visualState = self._resolveMachineVisualState(m);
            if (visualState === 'inactive' || visualState === 'standby') return;
            var cur = parseMMSS(m.timerValue);
            var target = parseMMSS(m.targetTime);
            if (target > 0) {
              cur = cur + 1;
              m.timerValue = formatMMSS(cur);
              m.progressPct = Math.min(100, Math.round((cur / target) * 100));
              changed = true;
            }
          });
        });
        if (changed && self._state.activeTab === 'produksi') {
          self._patchTimersInDOM();
        }
      }, 1000);
      return this;
    }

    stopClockTick() {
      if (this._tickTimer) {
        clearInterval(this._tickTimer);
        this._tickTimer = null;
      }
      return this;
    }

    openMissingAuditModal(trolleyId) {
      var item = this._state.missingTrolleys.find(function (m) { return m.id === trolleyId; });
      if (!item) return this;
      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--kpi', 'modal-card--journey');
      }
      var metaMap = this._state.trolleyMeta || {};
      var meta = item.id ? metaMap[item.id.toUpperCase()] : null;
      var orderId = normalizeOrderId(item.orderId) || normalizeOrderId(meta && meta.orderId) || '-';
      this.dom.modalEyebrow.textContent = 'AUDIT LOG & INSPECTION';
      this.dom.modalTitle.textContent = item.id + ' • ' + item.mac;

      var logsHtml = (item.auditLogs || []).map(function (log) {
        return (
          '<li class="modal-log-item">' +
          '<span class="modal-log-time">' + escapeHtml(log.time) + '</span>' +
          '<span>' + escapeHtml(log.event) + '</span>' +
          '</li>'
        );
      }).join('');

      this.dom.modalBody.innerHTML =
        '<div class="modal-kv-grid modal-kv-grid--3">' +
        '<div class="modal-kv"><span class="modal-kv-label">ORDER ID</span><span class="modal-kv-val text-sky" style="font-family: var(--font-mono);">' + escapeHtml(orderId) + '</span></div>' +
        '<div class="modal-kv"><span class="modal-kv-label">LAST POSITION</span><span class="modal-kv-val">' + escapeHtml(item.lastPositionTitle) + '</span></div>' +
        '<div class="modal-kv"><span class="modal-kv-label">GATEWAY &amp; RSSI</span><span class="modal-kv-val">' + escapeHtml(item.gateway) + ' • ' + escapeHtml(item.rssiText) + '</span></div>' +
        '</div>' +
        '<div class="modal-kv-grid">' +
        '<div class="modal-kv"><span class="modal-kv-label">LOAD</span><span class="modal-kv-val">' + escapeHtml(item.batchTitle) + '</span></div>' +
        '<div class="modal-kv"><span class="modal-kv-label">BEACON BATTERY</span><span class="modal-kv-val">' + escapeHtml(item.batteryPct + '% ' + item.batteryNote) + '</span></div>' +
        '</div>' +
        '<ul class="modal-log-list">' + logsHtml + '</ul>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>' +
        '<button type="button" class="btn-action btn-action--purple" data-modal-resolve="' + escapeHtml(item.id) + '">' + escapeHtml(item.secondaryActionLabel) + '</button>';

      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });
      this.dom.modalFooter.querySelector('[data-modal-resolve]').addEventListener('click', function () {
        self.resolveMissingTrolley(item.id);
        self.closeDetailModal();
      });

      this._openModalShell();
      return this;
    }

    _getQueueItems(machine) {
      var slot = machine && machine.trolleyIn;
      if (!slot) return [];
      var dockedUpper = slot.id ? String(slot.id).toUpperCase() : '';
      if (Array.isArray(slot.queueItems)) {
        return slot.queueItems.filter(function (item) {
          var itemUpper = item && item.id ? String(item.id).toUpperCase() : '';
          return !dockedUpper || itemUpper !== dockedUpper;
        });
      }
      var count = typeof slot.queue === 'number' ? Math.max(0, slot.queue) : 0;
      var list = [];
      for (var i = 0; i < count; i++) {
        list.push({
          id: 'QUE-' + (i + 1),
          color: 'green',
          batch: '-',
          material: machine.material || '-',
          waitTime: '-',
          battery: null
        });
      }
      return list;
    }

    openQueueModal(machineId, options) {
      var foundLine = null;
      var machine = null;
      for (var i = 0; i < this._state.lines.length; i++) {
        var l = this._state.lines[i];
        var m = l.machines.find(function (item) { return item.id === machineId; });
        if (m) {
          foundLine = l;
          machine = m;
          break;
        }
      }
      if (!machine) return this;

      var opts = options || {};
      var highlightUpper = opts.highlightTrolleyId ? String(opts.highlightTrolleyId).toUpperCase() : '';
      var items = this._getQueueItems(machine);
      var isOnline = !(machine.trolleyIn && machine.trolleyIn.sensorOnline === false);
      var sensorText = isOnline ? 'Online' : 'Offline';

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--kpi', 'modal-card--journey');
      }
      this.dom.modalEyebrow.textContent = 'TROLLEY IN QUEUE • ' + (foundLine ? foundLine.name : '');
      this.dom.modalTitle.textContent = machine.code + ' • ' + machine.title;

      var self = this;
      var qMetaMap = this._state.trolleyMeta || {};
      var listHTML = items.length
        ? items.map(function (item, idx) {
          var color = self._resolveTrolleyVisualColor(item.id, item.color || 'green', false);
          var itemLoad = item.material || (item.batch && item.batch !== '-' ? item.batch : null);
          var symbolHref = self._getTrolleySymbolHref(color, self._isTrolleyEmpty(item.id, itemLoad, item.isEmpty));
          var battText = typeof item.battery === 'number' ? 'BATT ' + item.battery + '%' : '';
          var battLow = typeof item.battery === 'number' && item.battery <= 20;
          var itemUpper = item.id ? String(item.id).toUpperCase() : '';
          var qMeta = itemUpper ? qMetaMap[itemUpper] : null;
          var itemOrder = normalizeOrderId(item.orderId) || normalizeOrderId(qMeta && qMeta.orderId) || normalizeOrderId(item.batch) || '-';
          var metaLine = item.material || machine.material || '-';
          var isMatch = Boolean(highlightUpper && itemUpper === highlightUpper);

          return (
            '<div class="queue-modal-item' + (isMatch ? ' queue-modal-item--match is-highlighted' : '') + '" ' +
            'data-queue-trolley-id="' + escapeHtml(itemUpper) + '" ' +
            'data-tooltip-trolley="' + escapeHtml(itemUpper) + '" ' +
            'data-tooltip-source="queue" ' +
            'data-tooltip-machine="' + escapeHtml(machineId) + '">' +
            '<div class="queue-modal-left">' +
            '<span class="queue-rank-pill">#' + (idx + 1) + '</span>' +
            '<svg class="queue-modal-svg" aria-hidden="true"><use href="' + symbolHref + '" /></svg>' +
            '<div class="queue-modal-info">' +
            '<div class="queue-modal-id-row">' +
            '<span class="queue-modal-id">' + escapeHtml(item.id) + '</span>' +
            (itemOrder !== '-' ? '<span class="queue-order-pill">' + escapeHtml(itemOrder) + '</span>' : '') +
            '</div>' +
            '<span class="queue-modal-meta">' + escapeHtml(metaLine) + '</span>' +
            '</div>' +
            '</div>' +
            '<div class="queue-modal-right">' +
            '<span class="queue-modal-wait">' + escapeHtml(item.waitTime || '-') + '</span>' +
            (battText ? '<span class="queue-modal-batt' + (battLow ? ' queue-modal-batt--low' : '') + '">' + escapeHtml(battText) + '</span>' : '') +
            '</div>' +
            '</div>'
          );
        }).join('')
        : '<div class="empty-state" style="padding: 20px;">No trolleys queued at this machine.</div>';

      this.dom.modalBody.innerHTML =
        '<div class="modal-kv-grid modal-kv-grid--3">' +
        '<div class="modal-kv"><span class="modal-kv-label">TOTAL QUEUED</span><span class="modal-kv-val">' + items.length + (items.length === 1 ? ' Trolley' : ' Trolleys') + '</span></div>' +
        '<div class="modal-kv"><span class="modal-kv-label">SENSOR IN</span><span class="modal-kv-val">' + escapeHtml(sensorText) + '</span></div>' +
        '<div class="modal-kv"><span class="modal-kv-label">OPERATOR</span><span class="modal-kv-val">' + escapeHtml(machine.operator || '-') + '</span></div>' +
        '</div>' +
        '<div class="queue-modal-list">' + listHTML + '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';

      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      this._openModalShell();

      if (highlightUpper) {
        var matchedRow = this.dom.modalBody.querySelector('[data-queue-trolley-id="' + CSS.escape(highlightUpper) + '"]');
        if (matchedRow) {
          requestAnimationFrame(function () {
            matchedRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
        }
      }

      this._emit('queue:click', { machineId: machineId, queueItems: deepClone(items) });
      return this;
    }

    getAllSensors() {
      return deepClone(this._getAllSensors());
    }

    openSensorListModal(options) {
      this.hideTrolleyTooltip();
      var opts = options || {};
      var sensors = this._getAllSensors();
      var totalCount = sensors.length;
      var onlineCount = sensors.filter(function (s) { return s.online; }).length;
      var offlineCount = totalCount - onlineCount;
      var onlinePct = pct(onlineCount, totalCount);
      var offlinePct = pct(offlineCount, totalCount);
      var filterState = opts.filter === 'online' || opts.filter === 'offline' ? opts.filter : 'all';
      var queryState = opts.query ? String(opts.query) : '';

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.modalCard.classList.add('modal-card--kpi');
      }
      this.dom.modalEyebrow.textContent = 'SENSOR READERS';
      this.dom.modalTitle.textContent = 'All Sensors (' + totalCount + ')';

      this.dom.modalBody.innerHTML =
        '<div class="kpi-modal-controls">' +
        '<div class="drawer-filter-cards" role="tablist" aria-label="Filter sensor status">' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--sky' + (filterState === 'all' ? ' is-active' : '') + '" data-sensor-filter="all" role="tab" aria-selected="' + (filterState === 'all' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label">All</span><span class="drawer-filter-pct">100%</span></div>' +
        '<div class="drawer-filter-val">' + totalCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--sky" style="width: 100%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--emerald' + (filterState === 'online' ? ' is-active' : '') + '" data-sensor-filter="online" role="tab" aria-selected="' + (filterState === 'online' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--emerald"></span>Online</span><span class="drawer-filter-pct text-emerald">' + onlinePct + '%</span></div>' +
        '<div class="drawer-filter-val text-emerald">' + onlineCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--emerald" style="width: ' + onlinePct + '%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--red' + (filterState === 'offline' ? ' is-active' : '') + '" data-sensor-filter="offline" role="tab" aria-selected="' + (filterState === 'offline' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--red"></span>Offline</span><span class="drawer-filter-pct text-red">' + offlinePct + '%</span></div>' +
        '<div class="drawer-filter-val text-red">' + offlineCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--red" style="width: ' + offlinePct + '%;"></span></div>' +
        '</button>' +
        '</div>' +
        '<div class="drawer-search-wrap">' +
        '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
        '<input type="search" class="drawer-search-input" id="sensor-modal-search" placeholder="Search Sensor ID, position, IP, model..." value="' + escapeHtml(queryState) + '" aria-label="Search sensor" />' +
        '</div>' +
        '</div>' +
        '<div class="kpi-table-wrap">' +
        '<table class="kpi-table">' +
        '<thead>' +
        '<tr>' +
        '<th>Sensor ID</th>' +
        '<th>Position</th>' +
        '<th>Status</th>' +
        '<th>Model</th>' +
        '<th>Connection</th>' +
        '<th>IP</th>' +
        '<th>Firmware</th>' +
        '<th>Last Connected</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="sensor-modal-tbody"></tbody>' +
        '</table>' +
        '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<span class="drawer-footer-count" id="sensor-drawer-count">' + totalCount + ' / ' + totalCount + ' Sensors</span>' +
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';
      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      var tbody = document.getElementById('sensor-modal-tbody');
      var countEl = document.getElementById('sensor-drawer-count');
      var filterBtns = Array.prototype.slice.call(this.dom.modalBody.querySelectorAll('[data-sensor-filter]'));
      var searchInput = document.getElementById('sensor-modal-search');

      function renderRows() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = sensors.filter(function (s) {
          if (filterState === 'online' && !s.online) return false;
          if (filterState === 'offline' && s.online) return false;
          if (!q) return true;
          var hay = [s.sensorId, s.positionLabel, s.model, s.connection, s.ip, s.firmware].join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        if (countEl) {
          countEl.textContent = filtered.length + ' / ' + totalCount + ' Sensors';
        }

        if (!filtered.length) {
          tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="8">No sensors match the current filter.</td></tr>';
          return;
        }

        tbody.innerHTML = filtered.map(function (s) {
          var statusClass = s.online ? 'online' : 'offline';
          var statusText = s.online ? 'ONLINE' : 'OFFLINE';
          var connClass = s.connection === 'WIFI' ? 'wifi' : 'ethernet';

          return (
            '<tr class="kpi-table-row kpi-table-row--sensor-' + statusClass + '" tabindex="0" ' +
            'data-sensor-jump-machine="' + escapeHtml(s.machineId) + '" ' +
            'data-sensor-jump-slot="' + escapeHtml(s.slotType) + '">' +
            '<td>' +
            '<div class="kpi-id-cell">' +
            '<span class="kpi-table-sensor-icon kpi-table-sensor-icon--' + statusClass + '">' +
            '<svg width="15" height="15" aria-hidden="true"><use href="#kpi-icon-sensor" /></svg>' +
            '<span class="kpi-table-sensor-dot kpi-table-sensor-dot--' + statusClass + '" aria-hidden="true"></span>' +
            '</span>' +
            '<span class="drawer-item-id drawer-item-id--mono">' + escapeHtml(s.sensorId) + '</span>' +
            '</div>' +
            '</td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(s.positionLabel) + '</td>' +
            '<td><span class="sensor-status-pill sensor-status-pill--' + statusClass + '">' + statusText + '</span></td>' +
            '<td><span class="drawer-meta-chip">' + escapeHtml(s.model) + '</span></td>' +
            '<td><span class="drawer-conn-pill drawer-conn-pill--' + connClass + '">' + escapeHtml(s.connection) + '</span></td>' +
            '<td><span class="drawer-mono-sky">' + escapeHtml(s.ip) + '</span></td>' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(s.firmware) + '</span></td>' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(s.lastConnected) + '</span></td>' +
            '</tr>'
          );
        }).join('');
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-sensor-filter') || 'all';
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderRows();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          renderRows();
        });
      }

      function openSensorRowHistory(row) {
        var mId = row.getAttribute('data-sensor-jump-machine');
        var slot = row.getAttribute('data-sensor-jump-slot') || 'in';
        if (mId) {
          self.openSensorHistoryModal(mId, slot);
        }
      }

      tbody.addEventListener('click', function (e) {
        var row = e.target.closest('[data-sensor-jump-machine]');
        if (row) openSensorRowHistory(row);
      });

      tbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var row = e.target.closest('[data-sensor-jump-machine]');
        if (!row) return;
        e.preventDefault();
        openSensorRowHistory(row);
      });

      renderRows();

      this._openModalShell();

      this._emit('sensor:list', { total: totalCount, online: onlineCount, offline: offlineCount });
      return this;
    }

    getAllTrolleys() {
      return deepClone(this._getAllTrolleys());
    }

    openTrolleyListModal(options) {
      this.hideTrolleyTooltip();
      var opts = options || {};
      var trolleys = this._getAllTrolleys();
      var totalCount = trolleys.length;
      var usedCount = trolleys.filter(function (t) { return t.category === 'used'; }).length;
      var unusedCount = totalCount - usedCount;
      var usedPct = pct(usedCount, totalCount);
      var unusedPct = pct(unusedCount, totalCount);
      var filterState = opts.filter === 'used' || opts.filter === 'unused' ? opts.filter : 'all';
      var queryState = opts.query ? String(opts.query) : '';

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.modalCard.classList.add('modal-card--kpi');
      }
      this.dom.modalEyebrow.textContent = 'TROLLEY INVENTORY';
      this.dom.modalTitle.textContent = 'All Trolleys (' + totalCount + ')';

      this.dom.modalBody.innerHTML =
        '<div class="kpi-modal-controls">' +
        '<div class="drawer-filter-cards" role="tablist" aria-label="Filter trolley category">' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--sky' + (filterState === 'all' ? ' is-active' : '') + '" data-trolley-filter="all" role="tab" aria-selected="' + (filterState === 'all' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label">All</span><span class="drawer-filter-pct">100%</span></div>' +
        '<div class="drawer-filter-val">' + totalCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--sky" style="width: 100%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--emerald' + (filterState === 'used' ? ' is-active' : '') + '" data-trolley-filter="used" role="tab" aria-selected="' + (filterState === 'used' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--emerald"></span>Used</span><span class="drawer-filter-pct text-emerald">' + usedPct + '%</span></div>' +
        '<div class="drawer-filter-val text-emerald">' + usedCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--emerald" style="width: ' + usedPct + '%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--slate' + (filterState === 'unused' ? ' is-active' : '') + '" data-trolley-filter="unused" role="tab" aria-selected="' + (filterState === 'unused' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--dim"></span>Unused</span><span class="drawer-filter-pct text-slate-light">' + unusedPct + '%</span></div>' +
        '<div class="drawer-filter-val text-slate-light">' + unusedCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--slate" style="width: ' + unusedPct + '%;"></span></div>' +
        '</button>' +
        '</div>' +
        '<div class="drawer-search-wrap">' +
        '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
        '<input type="search" class="drawer-search-input" id="trolley-modal-search" placeholder="Search Trolley ID, Order ID, position, status, load..." value="' + escapeHtml(queryState) + '" aria-label="Search trolley" />' +
        '</div>' +
        '</div>' +
        '<div class="kpi-table-wrap">' +
        '<table class="kpi-table">' +
        '<thead>' +
        '<tr>' +
        '<th>Trolley</th>' +
        '<th>Order ID</th>' +
        '<th>Category</th>' +
        '<th>Position</th>' +
        '<th>Major / Minor</th>' +
        '<th>Battery</th>' +
        '<th>Status</th>' +
        '<th>Load</th>' +
        '<th>Last Detect</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="trolley-modal-tbody"></tbody>' +
        '</table>' +
        '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<span class="drawer-footer-count" id="trolley-drawer-count">' + totalCount + ' / ' + totalCount + ' Trolleys</span>' +
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';
      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      var tbody = document.getElementById('trolley-modal-tbody');
      var countEl = document.getElementById('trolley-drawer-count');
      var filterBtns = Array.prototype.slice.call(this.dom.modalBody.querySelectorAll('[data-trolley-filter]'));
      var searchInput = document.getElementById('trolley-modal-search');

      function renderRows() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = trolleys.filter(function (t) {
          if (filterState === 'used' && t.category !== 'used') return false;
          if (filterState === 'unused' && t.category !== 'unused') return false;
          if (!q) return true;
          var hay = [t.id, t.orderId, t.categoryLabel, t.positionLabel, t.status, t.load, t.lastDetect, t.major + '/' + t.minor].join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        if (countEl) {
          countEl.textContent = filtered.length + ' / ' + totalCount + ' Trolleys';
        }

        if (!filtered.length) {
          tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="9">No trolleys match the current filter.</td></tr>';
          return;
        }

        tbody.innerHTML = filtered.map(function (t) {
          var catClass = t.category === 'used' ? 'used' : 'unused';
          var tone = t.tone === 'danger' ? 'danger' : (t.tone === 'warn' ? 'warn' : 'ok');
          var statusToneClass = tone === 'danger' ? 'text-red' : (tone === 'warn' ? 'text-amber' : 'text-emerald');
          var battLevel = t.battery <= 20 ? 'low' : (t.battery <= 49 ? 'warn' : 'ok');
          var battToneClass = battLevel === 'low' ? 'text-red' : (battLevel === 'warn' ? 'text-amber' : 'text-emerald');
          var symbolHref = self._getTrolleySymbolHref(t.visualColor || 'green', Boolean(t.isEmpty));
          var orderText = t.orderId || '-';
          var orderClass = orderText === '-' ? ' kpi-order-pill--empty' : '';

          return (
            '<tr class="kpi-table-row kpi-table-row--tone-' + tone + '" tabindex="0" ' +
            'data-trolley-jump-kind="' + escapeHtml(t.jumpKind) + '" ' +
            'data-trolley-jump-id="' + escapeHtml(t.id) + '" ' +
            (t.machineId ? 'data-trolley-jump-machine="' + escapeHtml(t.machineId) + '" ' : '') +
            (t.bayId ? 'data-trolley-jump-bay="' + escapeHtml(t.bayId) + '" ' : '') + '>' +
            '<td>' +
            '<div class="kpi-id-cell">' +
            '<svg class="kpi-table-trolley-svg" aria-hidden="true"><use href="' + symbolHref + '" /></svg>' +
            '<span class="drawer-item-id">' + escapeHtml(t.id) + '</span>' +
            '</div>' +
            '</td>' +
            '<td><span class="kpi-order-pill' + orderClass + '">' + escapeHtml(orderText) + '</span></td>' +
            '<td><span class="trolley-cat-pill trolley-cat-pill--' + catClass + '">' + escapeHtml(t.categoryLabel) + '</span></td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(t.positionLabel) + '</td>' +
            '<td><span class="drawer-meta-chip">' + escapeHtml(t.major) + ' / ' + escapeHtml(t.minor) + '</span></td>' +
            '<td>' +
            '<div class="drawer-batt-widget">' +
            '<span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + battLevel + '" style="width: ' + t.battery + '%;"></span></span>' +
            '<span class="drawer-batt-val ' + battToneClass + '">' + t.battery + '%</span>' +
            '</div>' +
            '</td>' +
            '<td>' +
            '<div class="kpi-status-cell">' +
            '<span class="drawer-tone-dot drawer-tone-dot--' + tone + '" aria-hidden="true"></span>' +
            '<span class="drawer-status-text ' + statusToneClass + '">' + escapeHtml(t.status) + '</span>' +
            '</div>' +
            '</td>' +
            '<td><span class="drawer-load-chip">' + escapeHtml(t.load) + '</span></td>' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(t.lastDetect || '-') + '</span></td>' +
            '</tr>'
          );
        }).join('');
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-trolley-filter') || 'all';
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderRows();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          renderRows();
        });
      }

      function openTrolleyRowHistory(row) {
        var tId = row.getAttribute('data-trolley-jump-id');
        if (tId) {
          self.openTrolleyHistoryModal(tId);
        }
      }

      tbody.addEventListener('click', function (e) {
        var row = e.target.closest('[data-trolley-jump-id]');
        if (row) openTrolleyRowHistory(row);
      });

      tbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var row = e.target.closest('[data-trolley-jump-id]');
        if (!row) return;
        e.preventDefault();
        openTrolleyRowHistory(row);
      });

      renderRows();

      this._openModalShell();

      this._emit('trolley:list', { total: totalCount, used: usedCount, unused: unusedCount });
      return this;
    }

    _jumpToTrolleyItem(kind, tId, mId, bId) {
      this.closeSecondaryModal(true);
      if (kind === 'produksi-slot') {
        this.closeDetailModal();
        if (this._state.activeTab !== 'produksi') {
          this._state.activeTab = 'produksi';
          this._state.searchQuery = '';
          this.render();
          this._emit('tab:change', { tab: 'produksi' });
        }
        if (tId) {
          this._scrollAndPulse('[data-slot-trolley="' + CSS.escape(tId) + '"] .slot-box');
        } else if (mId) {
          this._scrollAndPulse('[data-machine-id="' + CSS.escape(mId) + '"]');
        }
      } else if (kind === 'produksi-queue') {
        this.closeDetailModal(true);
        if (this._state.activeTab !== 'produksi') {
          this._state.activeTab = 'produksi';
          this._state.searchQuery = '';
          this.render();
          this._emit('tab:change', { tab: 'produksi' });
        }
        if (mId) {
          this._scrollAndPulse('[data-machine-id="' + CSS.escape(mId) + '"]');
          this.openQueueModal(mId, tId ? { highlightTrolleyId: tId } : {});
        }
      } else if (kind === 'storage') {
        this.closeDetailModal();
        this._state.activeTab = 'storage';
        this._state.storageFilter = 'all';
        this._state.searchQuery = '';
        this.render();
        this._emit('tab:change', { tab: 'storage' });
        if (bId) {
          this._scrollAndPulse('[data-bay-id="' + CSS.escape(bId) + '"]');
        }
      } else if (kind === 'missing') {
        this.closeDetailModal();
        this._state.activeTab = 'missing';
        this._state.missingFilter = 'all';
        this._state.searchQuery = '';
        this.render();
        this._emit('tab:change', { tab: 'missing' });
        if (tId) {
          this._scrollAndPulse('[data-missing-id="' + CSS.escape(tId) + '"]');
        }
      } else if (kind === 'machine' && mId) {
        this.closeDetailModal();
        if (this._state.activeTab !== 'produksi') {
          this._state.activeTab = 'produksi';
          this._state.searchQuery = '';
          this.render();
          this._emit('tab:change', { tab: 'produksi' });
        }
        this._scrollAndPulse('[data-machine-id="' + CSS.escape(mId) + '"]');
      }
      return this;
    }

    _getLowBatteryTrolleys() {
      return this._getAllTrolleys()
        .filter(function (t) { return typeof t.battery === 'number' && t.battery <= 20; })
        .sort(function (a, b) {
          if (a.battery !== b.battery) return a.battery - b.battery;
          return String(a.id).localeCompare(String(b.id));
        });
    }

    getLowBatteryTrolleys() {
      return deepClone(this._getLowBatteryTrolleys());
    }

    openLowBatteryListModal(options) {
      this.hideTrolleyTooltip();
      var opts = options || {};
      var lowTrolleys = this._getLowBatteryTrolleys();
      var totalCount = lowTrolleys.length;
      var criticalCount = lowTrolleys.filter(function (t) { return t.battery <= 10; }).length;
      var lowCount = totalCount - criticalCount;
      var critPct = pct(criticalCount, totalCount);
      var lowPct = pct(lowCount, totalCount);
      var filterState = opts.filter === 'critical' || opts.filter === 'low' ? opts.filter : 'all';
      var queryState = opts.query ? String(opts.query) : '';

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.modalCard.classList.add('modal-card--kpi');
      }
      this.dom.modalEyebrow.textContent = 'LOW BATTERY';
      this.dom.modalTitle.textContent = 'Low Battery (' + totalCount + ')';

      this.dom.modalBody.innerHTML =
        '<div class="kpi-modal-controls">' +
        '<div class="drawer-filter-cards" role="tablist" aria-label="Filter battery level">' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--sky' + (filterState === 'all' ? ' is-active' : '') + '" data-lowbatt-filter="all" role="tab" aria-selected="' + (filterState === 'all' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label">All</span><span class="drawer-filter-pct">100%</span></div>' +
        '<div class="drawer-filter-val">' + totalCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--sky" style="width: 100%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--red' + (filterState === 'critical' ? ' is-active' : '') + '" data-lowbatt-filter="critical" role="tab" aria-selected="' + (filterState === 'critical' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--red"></span><= 10%</span><span class="drawer-filter-pct text-red">' + critPct + '%</span></div>' +
        '<div class="drawer-filter-val text-red">' + criticalCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--red" style="width: ' + critPct + '%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--amber' + (filterState === 'low' ? ' is-active' : '') + '" data-lowbatt-filter="low" role="tab" aria-selected="' + (filterState === 'low' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--amber"></span>11-20%</span><span class="drawer-filter-pct text-amber">' + lowPct + '%</span></div>' +
        '<div class="drawer-filter-val text-amber">' + lowCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--amber" style="width: ' + lowPct + '%;"></span></div>' +
        '</button>' +
        '</div>' +
        '<div class="drawer-search-wrap">' +
        '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
        '<input type="search" class="drawer-search-input" id="lowbatt-modal-search" placeholder="Search Trolley ID, Order ID, position, status..." value="' + escapeHtml(queryState) + '" aria-label="Search low battery trolleys" />' +
        '</div>' +
        '</div>' +
        '<div class="kpi-table-wrap">' +
        '<table class="kpi-table">' +
        '<thead>' +
        '<tr>' +
        '<th>Trolley</th>' +
        '<th>Battery</th>' +
        '<th>Order ID</th>' +
        '<th>Position</th>' +
        '<th>Major / Minor</th>' +
        '<th>Status</th>' +
        '<th>Load</th>' +
        '<th>Last Detect</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="lowbatt-modal-tbody"></tbody>' +
        '</table>' +
        '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<span class="drawer-footer-count" id="lowbatt-drawer-count">' + totalCount + ' / ' + totalCount + ' Nodes</span>' +
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';
      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      var tbody = document.getElementById('lowbatt-modal-tbody');
      var countEl = document.getElementById('lowbatt-drawer-count');
      var filterBtns = Array.prototype.slice.call(this.dom.modalBody.querySelectorAll('[data-lowbatt-filter]'));
      var searchInput = document.getElementById('lowbatt-modal-search');

      function renderRows() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = lowTrolleys.filter(function (t) {
          if (filterState === 'critical' && t.battery > 10) return false;
          if (filterState === 'low' && (t.battery <= 10 || t.battery > 20)) return false;
          if (!q) return true;
          var hay = [t.id, t.battery + '%', t.orderId, t.positionLabel, t.status, t.load, t.lastDetect, t.major + '/' + t.minor].join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        if (countEl) {
          countEl.textContent = filtered.length + ' / ' + totalCount + ' Nodes';
        }

        if (!filtered.length) {
          tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="8">No low battery nodes match the current filter.</td></tr>';
          return;
        }

        tbody.innerHTML = filtered.map(function (t) {
          var symbolHref = self._getTrolleySymbolHref(t.visualColor || 'red', Boolean(t.isEmpty));
          var orderText = t.orderId || '-';
          var orderClass = orderText === '-' ? ' kpi-order-pill--empty' : '';
          var tone = t.battery <= 10 ? 'danger' : (t.tone === 'danger' ? 'danger' : 'warn');
          var statusToneClass = tone === 'danger' ? 'text-red' : 'text-amber';

          return (
            '<tr class="kpi-table-row kpi-table-row--tone-' + tone + '" tabindex="0" ' +
            'data-trolley-jump-kind="' + escapeHtml(t.jumpKind) + '" ' +
            'data-trolley-jump-id="' + escapeHtml(t.id) + '" ' +
            (t.machineId ? 'data-trolley-jump-machine="' + escapeHtml(t.machineId) + '" ' : '') +
            (t.bayId ? 'data-trolley-jump-bay="' + escapeHtml(t.bayId) + '" ' : '') + '>' +
            '<td>' +
            '<div class="kpi-id-cell">' +
            '<svg class="kpi-table-trolley-svg" aria-hidden="true"><use href="' + symbolHref + '" /></svg>' +
            '<span class="drawer-item-id">' + escapeHtml(t.id) + '</span>' +
            '</div>' +
            '</td>' +
            '<td>' +
            '<div class="drawer-batt-widget">' +
            '<span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--low" style="width: ' + t.battery + '%;"></span></span>' +
            '<span class="drawer-batt-val text-red">' + t.battery + '%</span>' +
            '</div>' +
            '</td>' +
            '<td><span class="kpi-order-pill' + orderClass + '">' + escapeHtml(orderText) + '</span></td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(t.positionLabel) + '</td>' +
            '<td><span class="drawer-meta-chip">' + escapeHtml(t.major) + ' / ' + escapeHtml(t.minor) + '</span></td>' +
            '<td>' +
            '<div class="kpi-status-cell">' +
            '<span class="drawer-tone-dot drawer-tone-dot--' + tone + '" aria-hidden="true"></span>' +
            '<span class="drawer-status-text ' + statusToneClass + '">' + escapeHtml(t.status) + '</span>' +
            '</div>' +
            '</td>' +
            '<td><span class="drawer-load-chip">' + escapeHtml(t.load) + '</span></td>' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(t.lastDetect || '-') + '</span></td>' +
            '</tr>'
          );
        }).join('');
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-lowbatt-filter') || 'all';
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderRows();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          renderRows();
        });
      }

      tbody.addEventListener('click', function (e) {
        var row = e.target.closest('[data-trolley-jump-kind]');
        if (!row) return;
        self._jumpToTrolleyItem(
          row.getAttribute('data-trolley-jump-kind'),
          row.getAttribute('data-trolley-jump-id'),
          row.getAttribute('data-trolley-jump-machine'),
          row.getAttribute('data-trolley-jump-bay')
        );
      });

      tbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var row = e.target.closest('[data-trolley-jump-kind]');
        if (!row) return;
        e.preventDefault();
        self._jumpToTrolleyItem(
          row.getAttribute('data-trolley-jump-kind'),
          row.getAttribute('data-trolley-jump-id'),
          row.getAttribute('data-trolley-jump-machine'),
          row.getAttribute('data-trolley-jump-bay')
        );
      });

      renderRows();
      this._openModalShell();
      this._emit('lowbatt:list', { total: totalCount, critical: criticalCount, low: lowCount });
      return this;
    }

    _getAllMachines() {
      var self = this;
      var stageLabels = { knitting: 'Knitting', dyeing: 'Dyeing', finishing: 'Finishing' };
      var list = [];

      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          var visualState = self._resolveMachineVisualState(m);
          var isInactive = visualState === 'inactive';
          var isOverTarget = self._isOverTarget(m);
          var inOnline = !(m.trolleyIn && m.trolleyIn.sensorOnline === false);
          var outOnline = !(m.trolleyOut && m.trolleyOut.sensorOnline === false);
          var queueList = inOnline ? self._getQueueItems(m) : [];
          var rawQueue = m.trolleyIn && typeof m.trolleyIn.queue === 'number' ? Math.max(0, m.trolleyIn.queue) : 0;
          var queueCount = inOnline
            ? ((m.trolleyIn && Array.isArray(m.trolleyIn.queueItems)) ? queueList.length : rawQueue)
            : 0;
          var stageKey = m.stage || 'knitting';
          var tone = visualState === 'error' ? 'danger' : (visualState === 'standby' ? 'warn' : (isInactive ? 'muted' : 'ok'));
          var defaultStatusText = isInactive ? 'Inactive' : (visualState === 'standby' ? 'Standby' : (visualState === 'error' ? 'Overtime / Error' : 'Running Normal'));

          list.push({
            id: m.id,
            code: m.code || m.id,
            title: m.title || '',
            lineId: line.id,
            lineName: line.name,
            stage: stageKey,
            stageLabel: stageLabels[stageKey] || stageKey,
            visualState: visualState,
            isActive: !isInactive,
            isOverTarget: isOverTarget,
            tone: tone,
            statusText: m.statusText || defaultStatusText,
            orderId: normalizeOrderId(m.orderId || m.metricValue) || '-',
            timerValue: m.timerValue || '00:00',
            targetTime: m.targetTime || '00:00',
            progressPct: isInactive ? 0 : (isOverTarget ? 100 : Math.max(0, Math.min(100, m.progressPct || 0))),
            inOnline: inOnline,
            trolleyInId: inOnline && m.trolleyIn && m.trolleyIn.id ? String(m.trolleyIn.id).toUpperCase() : '',
            outOnline: outOnline,
            trolleyOutId: outOnline && m.trolleyOut && m.trolleyOut.id ? String(m.trolleyOut.id).toUpperCase() : '',
            queueCount: queueCount,
            operator: m.operator || '-',
            material: m.material || '-'
          });
        });
      });

      return list;
    }

    getAllMachines() {
      return deepClone(this._getAllMachines());
    }

    openMachineListModal(options) {
      this.hideTrolleyTooltip();
      var opts = options || {};
      var machines = this._getAllMachines();
      var totalCount = machines.length;
      var activeCount = machines.filter(function (m) { return m.isActive; }).length;
      var inactiveCount = totalCount - activeCount;
      var activePct = pct(activeCount, totalCount);
      var inactivePct = pct(inactiveCount, totalCount);
      var filterState = opts.filter === 'active' || opts.filter === 'inactive' ? opts.filter : 'all';
      var queryState = opts.query ? String(opts.query) : '';

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.modalCard.classList.add('modal-card--kpi');
      }
      this.dom.modalEyebrow.textContent = 'PRODUCTION MACHINES';
      this.dom.modalTitle.textContent = 'All Machines (' + totalCount + ')';

      this.dom.modalBody.innerHTML =
        '<div class="kpi-modal-controls">' +
        '<div class="drawer-filter-cards" role="tablist" aria-label="Filter machine status">' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--sky' + (filterState === 'all' ? ' is-active' : '') + '" data-machine-filter="all" role="tab" aria-selected="' + (filterState === 'all' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label">All</span><span class="drawer-filter-pct">100%</span></div>' +
        '<div class="drawer-filter-val">' + totalCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--sky" style="width: 100%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--emerald' + (filterState === 'active' ? ' is-active' : '') + '" data-machine-filter="active" role="tab" aria-selected="' + (filterState === 'active' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--sky"></span>Active</span><span class="drawer-filter-pct text-emerald">' + activePct + '%</span></div>' +
        '<div class="drawer-filter-val text-emerald">' + activeCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--emerald" style="width: ' + activePct + '%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--amber' + (filterState === 'inactive' ? ' is-active' : '') + '" data-machine-filter="inactive" role="tab" aria-selected="' + (filterState === 'inactive' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--amber"></span>Inactive</span><span class="drawer-filter-pct text-amber">' + inactivePct + '%</span></div>' +
        '<div class="drawer-filter-val text-amber">' + inactiveCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--amber" style="width: ' + inactivePct + '%;"></span></div>' +
        '</button>' +
        '</div>' +
        '<div class="drawer-search-wrap">' +
        '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
        '<input type="search" class="drawer-search-input" id="machine-modal-search" placeholder="Search machine, line, stage, Order ID, operator, trolley..." value="' + escapeHtml(queryState) + '" aria-label="Search machine" />' +
        '</div>' +
        '</div>' +
        '<div class="kpi-table-wrap">' +
        '<table class="kpi-table">' +
        '<thead>' +
        '<tr>' +
        '<th>Machine</th>' +
        '<th>Line</th>' +
        '<th>Stage</th>' +
        '<th>Status</th>' +
        '<th>Order ID</th>' +
        '<th>Timer / Target</th>' +
        '<th>Progress</th>' +
        '<th>Slot IN / OUT</th>' +
        '<th>Operator</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="machine-modal-tbody"></tbody>' +
        '</table>' +
        '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<span class="drawer-footer-count" id="machine-drawer-count">' + totalCount + ' / ' + totalCount + ' Machines</span>' +
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';
      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      var tbody = document.getElementById('machine-modal-tbody');
      var countEl = document.getElementById('machine-drawer-count');
      var filterBtns = Array.prototype.slice.call(this.dom.modalBody.querySelectorAll('[data-machine-filter]'));
      var searchInput = document.getElementById('machine-modal-search');

      function renderRows() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = machines.filter(function (m) {
          if (filterState === 'active' && !m.isActive) return false;
          if (filterState === 'inactive' && m.isActive) return false;
          if (!q) return true;
          var hay = [m.code, m.lineName, m.stageLabel, m.statusText, m.orderId, m.operator, m.material, m.trolleyInId, m.trolleyOutId].join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        if (countEl) {
          countEl.textContent = filtered.length + ' / ' + totalCount + ' Machines';
        }

        if (!filtered.length) {
          tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="9">No machines match the current filter.</td></tr>';
          return;
        }

        tbody.innerHTML = filtered.map(function (m) {
          var iconHref = '#icon-' + m.stage;
          var orderClass = m.orderId === '-' ? ' kpi-order-pill--empty' : '';
          var progFill = (m.isOverTarget || m.visualState === 'error')
            ? 'low'
            : (m.visualState === 'running'
              ? 'sky'
              : (m.visualState === 'standby' && m.progressPct > 0 ? 'amber' : 'dim'));
          var progTextClass = (m.isOverTarget || m.visualState === 'error')
            ? 'text-red'
            : (m.visualState === 'running'
              ? 'text-sky'
              : (m.visualState === 'standby' && m.progressPct > 0 ? 'text-amber' : 'text-slate-light'));
          var statusPillClass = m.visualState === 'inactive'
            ? 'muted'
            : (m.visualState === 'error'
              ? 'danger'
              : (m.visualState === 'standby' ? 'warn' : 'ok'));
          var inChip = !m.inOnline
            ? '<span class="kpi-slot-chip kpi-slot-chip--offline">IN: OFFLINE</span>'
            : '<span class="kpi-slot-chip">IN: ' + escapeHtml(m.trolleyInId || 'READY') + '</span>';
          var outChip = !m.outOnline
            ? '<span class="kpi-slot-chip kpi-slot-chip--offline">OUT: OFFLINE</span>'
            : '<span class="kpi-slot-chip">OUT: ' + escapeHtml(m.trolleyOutId || 'READY') + '</span>';
          var antChip = m.queueCount > 0
            ? '<span class="kpi-slot-chip kpi-slot-chip--ant">QUE: ' + m.queueCount + '</span>'
            : '';

          return (
            '<tr class="kpi-table-row kpi-table-row--tone-' + m.tone + '" tabindex="0" data-machine-jump-id="' + escapeHtml(m.id) + '">' +
            '<td>' +
            '<div class="kpi-id-cell">' +
            '<span class="kpi-table-machine-icon kpi-table-machine-icon--' + escapeHtml(m.stage) + '">' +
            '<svg width="16" height="16" aria-hidden="true"><use href="' + iconHref + '" /></svg>' +
            '</span>' +
            '<span class="drawer-item-id">' + escapeHtml(m.code) + '</span>' +
            '</div>' +
            '</td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(m.lineName) + '</td>' +
            '<td><span class="kpi-stage-pill kpi-stage-pill--' + escapeHtml(m.stage) + '">' + escapeHtml(m.stageLabel) + '</span></td>' +
            '<td><span class="kpi-status-pill kpi-status-pill--' + statusPillClass + '">' + escapeHtml(m.statusText) + '</span></td>' +
            '<td><span class="kpi-order-pill' + orderClass + '">' + escapeHtml(m.orderId) + '</span></td>' +
            '<td><span class="' + (m.isOverTarget ? 'drawer-mono-muted text-red' : 'drawer-mono-muted') + '">' + escapeHtml(m.timerValue + ' / ' + m.targetTime) + '</span></td>' +
            '<td>' +
            '<div class="drawer-batt-widget">' +
            '<span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + progFill + '" style="width: ' + m.progressPct + '%;"></span></span>' +
            '<span class="drawer-batt-val ' + progTextClass + '">' + m.progressPct + '%</span>' +
            '</div>' +
            '</td>' +
            '<td><div class="kpi-slot-pair">' + inChip + outChip + antChip + '</div></td>' +
            '<td><span class="drawer-load-chip">' + escapeHtml(m.operator) + '</span></td>' +
            '</tr>'
          );
        }).join('');
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-machine-filter') || 'all';
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderRows();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          renderRows();
        });
      }

      tbody.addEventListener('click', function (e) {
        var row = e.target.closest('[data-machine-jump-id]');
        if (row) {
          self.openMachineHistoryModal(row.getAttribute('data-machine-jump-id'));
        }
      });

      tbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var row = e.target.closest('[data-machine-jump-id]');
        if (!row) return;
        e.preventDefault();
        self.openMachineHistoryModal(row.getAttribute('data-machine-jump-id'));
      });

      renderRows();
      this._openModalShell();
      this._emit('machine:list', { total: totalCount, active: activeCount, inactive: inactiveCount });
      return this;
    }

    _buildTrolleyHistoryLog(trolley) {
      if (!trolley) return [];
      var self = this;
      var events = [];
      var MIN = 60000;
      var HR = 60 * MIN;
      var nowMs = this._getFloorNowMs();
      var baseBatt = typeof trolley.battery === 'number' ? trolley.battery : 90;

      var pushEvt = function (ms, msg, tag, tone, cat, loc, ord, batt) {
        var cappedMs = Math.min(nowMs, ms);
        events.push({
          sortMs: cappedMs,
          seq: events.length,
          time: self._formatDateTimeShort(cappedMs),
          message: msg,
          tag: tag || '',
          tone: tone || 'sky',
          category: cat || 'process',
          location: loc || '-',
          orderId: ord || '-',
          battery: typeof batt === 'number' ? batt : baseBatt
        });
      };

      var numMatch = String(trolley.id || '').match(/(\d+)/);
      var trNum = numMatch ? parseInt(numMatch[1], 10) : 101;
      var lineKey = 'line-1';
      if (trNum >= 200 && trNum < 300) lineKey = 'line-2';
      else if (trNum >= 300 && trNum < 400) lineKey = 'line-3';
      else if (trNum >= 700) lineKey = 'line-4';
      else if (trNum >= 500 && trNum < 600) lineKey = ['line-1', 'line-2', 'line-3', 'line-4'][trNum % 4];

      var lineMachines = (this._state.lines || []).find(function (l) { return l.id === lineKey; });
      var machList = (lineMachines && lineMachines.machines && lineMachines.machines.length)
        ? lineMachines.machines
        : ((this._state.lines && this._state.lines[0] && this._state.lines[0].machines) || []);
      var kntMach = machList.find(function (m) { return m.stage === 'knitting'; }) || { code: 'KNT-01' };
      var dyeMach = machList.find(function (m) { return m.stage === 'dyeing'; }) || { code: 'DYE-01A' };
      var finMach = machList.find(function (m) { return m.stage === 'finishing'; }) || { code: 'FIN-01' };
      var lName = (lineMachines && lineMachines.name) || 'LINE 01';
      var detectMs = this._parseIndonesianDateTimeMs(trolley.lastDetect) || nowMs;

      // Ground top events in live state
      if (trolley.orderId && trolley.orderId !== '-') {
        var journey = this._resolveOrderJourney(trolley.orderId);
        if (journey && Array.isArray(journey.historyLog)) {
          journey.historyLog.forEach(function (ev) {
            if (String(ev.message || '').indexOf(trolley.id) === -1) return;
            var tagUpper = String(ev.tag || '').toUpperCase();
            var cat = 'process';
            if (/OVER TARGET|WRONG|SALAH|MISSING|OFFLINE|BATT/i.test(tagUpper)) cat = 'alert';
            else if (/QUEUE|ANTRIAN|EN ROUTE|MENUJU|STORAGE|BAY/i.test(tagUpper)) cat = 'transit';
            var locMatch = String(ev.message || '').match(/(?:machine|mesin|area|of|at)\s+([A-Z0-9-•\s]+)/i);
            var locText = trolley.positionLabel;
            if (locMatch && locMatch[1]) {
              locText = locMatch[1].replace(/\s*\(.*$/, '').trim();
            }
            pushEvt(ev.sortMs, ev.message, ev.tag, ev.tone, cat, locText, trolley.orderId, baseBatt);
          });
        }
        if (events.length === 0) {
          var liveTone = trolley.tone === 'danger' ? 'danger' : (trolley.tone === 'warn' ? 'warn' : 'ok');
          var liveCat = trolley.tone === 'danger' ? 'alert' : (trolley.jumpKind === 'produksi-queue' || trolley.jumpKind === 'storage-bay' ? 'transit' : 'process');
          pushEvt(detectMs, trolley.status || ('Detected at ' + trolley.positionLabel), 'ACTIVE', liveTone, liveCat, trolley.positionLabel, trolley.orderId, baseBatt);
        }
      } else if (trolley.jumpKind === 'missing') {
        var missItem = (this._state.missingTrolleys || []).find(function (m) { return m.id === trolley.id; });
        pushEvt(detectMs, 'Beacon signal lost for ' + trolley.id + ' (' + (trolley.status || trolley.positionLabel) + ')', 'MISSING', 'danger', 'alert', trolley.positionLabel, '-', baseBatt);
        if (missItem && Array.isArray(missItem.auditLogs)) {
          missItem.auditLogs.forEach(function (log, idx) {
            var logMs = self._parseIndonesianDateTimeMs(log.time) || (detectMs - (idx + 1) * 15 * MIN);
            pushEvt(logMs, log.event, idx === 0 ? 'SIGNAL LOST' : 'AUDIT LOG', idx === 0 ? 'warn' : 'sky', idx === 0 ? 'alert' : 'transit', trolley.positionLabel, '-', Math.min(100, baseBatt + idx + 1));
          });
        }
      } else {
        var bayTone = baseBatt <= 20 ? 'danger' : 'ok';
        var bayTag = baseBatt <= 20 ? 'LOW BATT' : 'STORAGE BAY';
        var bayCat = baseBatt <= 20 ? 'alert' : 'transit';
        pushEvt(detectMs, (baseBatt <= 20 ? 'Critical battery (' + baseBatt + '%) at ' : 'Ready for standby at ') + trolley.positionLabel, bayTag, bayTone, bayCat, trolley.positionLabel, '-', baseBatt);
      }

      if (baseBatt <= 20 && !events.some(function (e) { return e.tag === 'LOW BATT'; })) {
        pushEvt(Math.min(detectMs, nowMs - 4 * MIN), 'Low battery alert for trolley ' + trolley.id + ' (' + baseBatt + '%)', 'LOW BATT', 'danger', 'alert', trolley.positionLabel, trolley.orderId || '-', baseBatt);
      }

      var earliestMs = events.length
        ? Math.min.apply(null, events.map(function (e) { return e.sortMs; }))
        : nowMs;

      // Multi-shift historical cycles (7 cycles -> 36+ total events)
      var histCursorMs = Math.min(earliestMs - 95 * MIN, nowMs - 3 * HR);
      var basePastOrd = 40 + (trNum % 30);
      var stageCycle = [kntMach.code, dyeMach.code, finMach.code];
      for (var c = 0; c < 7; c++) {
        var cycleOrd = 'ORD-0' + String(basePastOrd + (6 - c)).padStart(2, '0');
        var mCode = stageCycle[c % stageCycle.length];
        var slotRole = c % 2 === 0 ? 'SLOT IN' : 'SLOT OUT';
        var battSample = Math.min(100, baseBatt + 2 + c * 2);
        var locStr = lName + ' • ' + mCode;

        var cExitMs = histCursorMs;
        var cSlotMs = cExitMs - (54 + ((trNum + c) % 24)) * MIN;
        var cQueueMs = cSlotMs - (4 + (c % 5)) * MIN;
        var cAssignMs = cQueueMs - 3 * MIN;
        var cBayMs = cAssignMs - 14 * MIN;

        if (c === 2 && trNum % 3 === 0) {
          pushEvt(cExitMs + MIN, 'Gate sensor ' + mCode + ' verified trolley ' + trolley.id + ' load complete', 'DONE', 'ok', 'process', locStr, cycleOrd, battSample);
        } else {
          pushEvt(cExitMs, 'Trolley ' + trolley.id + ' exited ' + slotRole + ' of machine ' + mCode, slotRole === 'SLOT IN' ? 'EXITED IN' : 'EXITED OUT', 'sky', 'process', locStr, cycleOrd, battSample);
        }

        if (c === 4 && baseBatt <= 25) {
          pushEvt(cExitMs - 18 * MIN, 'Trolley ' + trolley.id + ' battery voltage dropped (' + Math.min(100, battSample + 4) + '%)', 'BATT WARN', 'warn', 'alert', locStr, cycleOrd, Math.min(100, battSample + 4));
        }

        pushEvt(cSlotMs, 'Trolley ' + trolley.id + ' entered ' + slotRole + ' of machine ' + mCode + ' (' + cycleOrd + ')', slotRole, 'ok', 'process', locStr, cycleOrd, battSample);
        pushEvt(cQueueMs, 'Trolley ' + trolley.id + ' entered queue #1 of machine ' + mCode, 'QUEUED #1', 'warn', 'transit', locStr, cycleOrd, battSample);
        pushEvt(cAssignMs, 'Trolley ' + trolley.id + ' dispatched to machine ' + mCode, 'TO ' + mCode, 'sky', 'transit', 'TRANSIT', cycleOrd, Math.min(100, battSample + 1));
        pushEvt(cBayMs, 'Trolley ' + trolley.id + ' ready at Storage Transit after previous batch', 'STORAGE BAY', 'ok', 'transit', 'STORAGE BAY', '-', Math.min(100, battSample + 1));

        histCursorMs = cBayMs - (190 + (c * 25)) * MIN;
      }

      events.sort(function (a, b) {
        if (b.sortMs !== a.sortMs) return b.sortMs - a.sortMs;
        return b.seq - a.seq;
      });
      return events;
    }

    getTrolleyHistory(trolleyId) {
      var targetId = String(trolleyId || '').trim().toUpperCase();
      var trolley = this._getAllTrolleys().find(function (t) { return t.id === targetId; });
      if (!trolley) return [];
      return deepClone(this._buildTrolleyHistoryLog(trolley));
    }

    _buildMachineHistoryLog(machine) {
      if (!machine) return [];
      var self = this;
      var events = [];
      var MIN = 60000;
      var HR = 60 * MIN;
      var nowMs = this._getFloorNowMs();
      var targetSec = parseMMSS(machine.targetTime || '01:30') || 90;
      var targetMins = Math.max(15, targetSec);
      var timerMins = parseMMSS(machine.timerValue || '00:00');
      var mCode = machine.code || machine.id;

      var pushEvt = function (ms, msg, tag, tone, cat, ord, trId, dur, durState) {
        var cappedMs = Math.min(nowMs, ms);
        events.push({
          sortMs: cappedMs,
          seq: events.length,
          time: self._formatDateTimeShort(cappedMs),
          message: msg,
          tag: tag || '',
          tone: tone || 'sky',
          category: cat || 'process',
          orderId: ord || '-',
          trolleyId: trId || '-',
          duration: dur || '-',
          durationState: durState || 'muted'
        });
      };

      // Live machine telemetry & active order
      var actOrder = machine.orderId && machine.orderId !== '-' ? machine.orderId : '';
      if (machine.isOverTarget && actOrder) {
        pushEvt(nowMs, 'Machine ' + mCode + ' cycle time exceeded target (' + machine.timerValue + ' / ' + machine.targetTime + ')', 'OVER TARGET', 'danger', 'alert', actOrder, machine.trolleyOutId || machine.trolleyInId || '-', machine.timerValue, 'over');
      }
      if (!machine.inOnline) {
        pushEvt(nowMs - 2 * MIN, 'Machine ' + mCode + ' TROLLEY IN slot sensor OFFLINE', 'SENSOR OFFLINE', 'danger', 'alert', actOrder || '-', '-', '-', 'over');
      }
      if (!machine.outOnline) {
        pushEvt(nowMs - 3 * MIN, 'Machine ' + mCode + ' TROLLEY OUT slot sensor OFFLINE', 'SENSOR OFFLINE', 'danger', 'alert', actOrder || '-', '-', '-', 'over');
      }
      if (machine.trolleyOutId) {
        pushEvt(nowMs - 4 * MIN, 'Trolley ' + machine.trolleyOutId + ' detected in Slot OUT of machine ' + mCode, 'SLOT OUT', 'ok', 'process', actOrder || '-', machine.trolleyOutId, '-', 'muted');
      }
      if (machine.trolleyInId) {
        var errIn = machine.tone === 'danger' && /Wrong|Mismatch|Salah/i.test(machine.statusText || '');
        var inStartMs = nowMs - Math.max(6, timerMins || 22) * MIN;
        pushEvt(inStartMs, 'Trolley ' + machine.trolleyInId + ' entered Slot IN of machine ' + mCode + (errIn ? ' (' + machine.statusText + ')' : ''), errIn ? 'WRONG SLOT' : 'SLOT IN', errIn ? 'danger' : 'ok', errIn ? 'alert' : 'process', actOrder || '-', machine.trolleyInId, machine.timerValue !== '-' ? machine.timerValue : '-', machine.isOverTarget ? 'over' : 'ok');
      }

      var machObj = null;
      (this._state.lines || []).some(function (line) {
        var found = (line.machines || []).find(function (m) { return m.id === machine.id; });
        if (found) { machObj = found; return true; }
        return false;
      });
      if (machObj && machObj.trolleyIn && Array.isArray(machObj.trolleyIn.queueItems)) {
        machObj.trolleyIn.queueItems.forEach(function (q, qIdx) {
          var qOrd = normalizeOrderId(q.orderId) || '-';
          var waitM = parseInt(String(q.waitTime || '5').replace(/\D/g, ''), 10) || (5 + qIdx * 4);
          pushEvt(nowMs - waitM * MIN, 'Trolley ' + q.id + ' entered queue #' + (qIdx + 1) + ' of machine ' + mCode, 'QUEUED #' + (qIdx + 1), 'warn', 'transit', qOrd, q.id, '00:' + String(waitM).padStart(2, '0'), 'ok');
        });
      }
      if (actOrder) {
        var ordStartMs = nowMs - Math.max(10, (timerMins || 24) + 3) * MIN;
        pushEvt(ordStartMs, 'Order ' + actOrder + ' started on machine ' + mCode + ' (' + machine.material + ')', 'ORDER START', 'sky', 'process', actOrder, machine.trolleyInId || '-', '-', 'muted');
      }

      // Real completed orders that passed through this machine
      (this._state.completedOrders || []).forEach(function (co, idx) {
        var routeCodes = co.route ? [co.route.knitting, co.route.dyeing, co.route.finishing] : [co.machineCode];
        if (routeCodes.indexOf(mCode) === -1) return;
        var baseDoneMs = self._parseIndonesianDateTimeMs(co.completedAt) || (nowMs - (idx + 1) * 55 * MIN);
        var stageOffset = co.route && co.route.knitting === mCode ? 140 : (co.route && co.route.dyeing === mCode ? 70 : 0);
        var cOutMs = Math.min(nowMs - 10 * MIN, baseDoneMs - stageOffset * MIN);
        var durM = Math.max(35, targetMins - 12 - (idx % 9));
        var durStr = self._formatDurationFromMs(durM * MIN);
        var trSample = 'TR-' + (101 + ((idx + 2) % 8));
        pushEvt(cOutMs, 'Batch ' + co.orderId + ' completed on machine ' + mCode + ' (' + (co.material || '-') + ')', 'DONE', 'ok', 'process', co.orderId, trSample, durStr, 'ok');
        pushEvt(cOutMs - durM * MIN, 'Trolley ' + trSample + ' entered Slot IN of machine ' + mCode + ' (' + co.orderId + ')', 'SLOT IN', 'ok', 'process', co.orderId, trSample, '-', 'muted');
      });

      var earliestMs = events.length
        ? Math.min.apply(null, events.map(function (e) { return e.sortMs; }))
        : nowMs;

      // Historical multi-shift cycles on this machine (7 cycles -> 38+ total events)
      var histCursorMs = Math.min(earliestMs - 45 * MIN, nowMs - 4 * HR);
      var seedNum = String(mCode).split('').reduce(function (acc, ch) { return acc + ch.charCodeAt(0); }, 0);
      var trBase = (machine.lineName || '').indexOf('04') !== -1 ? 701 : ((machine.lineName || '').indexOf('03') !== -1 ? 301 : ((machine.lineName || '').indexOf('02') !== -1 ? 201 : 101));

      for (var c = 0; c < 7; c++) {
        var hOrd = 'ORD-0' + String(30 + ((seedNum + (6 - c)) % 35)).padStart(2, '0');
        var trIn = 'TR-' + (trBase + ((c * 2) % 8));
        var trOut = 'TR-' + (trBase + ((c * 2 + 1) % 8));
        var isHistOver = c === 2 || c === 5;
        var durMin = isHistOver ? (targetMins + 9) : Math.max(25, targetMins - 10 - (c % 8));
        var durTxt = self._formatDurationFromMs(durMin * MIN);

        var tEnd = histCursorMs;
        var tExitIn = tEnd - 18 * MIN;
        var tSlotOut = tExitIn - 12 * MIN;
        var tSlotIn = tEnd - durMin * MIN;
        var tQueue = tSlotIn - 4 * MIN;

        if (isHistOver) {
          pushEvt(tEnd, 'Batch ' + hOrd + ' finished over target (' + durTxt + ' / ' + machine.targetTime + ')', 'OVER TARGET', 'danger', 'alert', hOrd, trOut, durTxt, 'over');
        } else {
          pushEvt(tEnd, 'Trolley ' + trOut + ' exited Slot OUT of machine ' + mCode + ' (' + hOrd + ')', 'DONE', 'ok', 'process', hOrd, trOut, durTxt, 'ok');
        }
        pushEvt(tExitIn, 'Trolley ' + trIn + ' exited Slot IN of machine ' + mCode, 'EXITED IN', 'sky', 'process', hOrd, trIn, '-', 'muted');
        pushEvt(tSlotOut, 'Trolley ' + trOut + ' entered Slot OUT of machine ' + mCode, 'SLOT OUT', 'ok', 'process', hOrd, trOut, '-', 'muted');
        pushEvt(tSlotIn, 'Trolley ' + trIn + ' entered Slot IN of machine ' + mCode + ' (' + hOrd + ')', 'SLOT IN', 'ok', 'process', hOrd, trIn, '-', 'muted');
        pushEvt(tQueue, 'Trolley ' + trIn + ' entered queue #1 of machine ' + mCode, 'QUEUED #1', 'warn', 'transit', hOrd, trIn, '00:04', 'ok');

        if (c === 3) {
          pushEvt(tQueue - 6 * MIN, 'Sensor calibration completed for AR27 IN/OUT slots at ' + mCode, 'SENSOR CHECK', 'sky', 'alert', '-', '-', '-', 'muted');
        }

        histCursorMs = tQueue - (180 + c * 28) * MIN;
      }

      events.sort(function (a, b) {
        if (b.sortMs !== a.sortMs) return b.sortMs - a.sortMs;
        return b.seq - a.seq;
      });
      return events;
    }

    getMachineHistory(machineId) {
      var idStr = String(machineId || '').trim();
      var mach = this._getAllMachines().find(function (m) {
        return m.id === idStr || String(m.code).toUpperCase() === idStr.toUpperCase();
      });
      if (!mach) return [];
      return deepClone(this._buildMachineHistoryLog(mach));
    }

    _renderPaginatedHistoryModal(config) {
      this.hideTrolleyTooltip();
      if (this.dom.secondaryModalCard) {
        this.dom.secondaryModalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.secondaryModalCard.classList.add('modal-card--kpi');
      }
      if (this.dom.secondaryModalEyebrow) {
        this.dom.secondaryModalEyebrow.textContent = config.eyebrow || 'HISTORY';
      }
      if (this.dom.secondaryModalTitle) {
        this.dom.secondaryModalTitle.textContent = config.title || '-';
      }

      var items = Array.isArray(config.items) ? config.items : [];
      var totalCount = items.length;
      var filters = Array.isArray(config.filters) && config.filters.length
        ? config.filters
        : [
          { key: 'all', label: 'All' },
          { key: 'process', label: 'Process' },
          { key: 'transit', label: 'Queue / Transit' },
          { key: 'alert', label: 'Alert' }
        ];
      var filterKeys = filters.map(function (f) { return f.key; });

      var filterState = config.filter || 'all';
      if (filterKeys.indexOf(filterState) === -1) filterState = filterKeys[0] || 'all';
      var queryState = config.query ? String(config.query) : '';
      var pageSize = [10, 20, 50].indexOf(Number(config.pageSize)) !== -1 ? Number(config.pageSize) : 10;
      var currentPage = Math.max(1, parseInt(config.page, 10) || 1);

      var filterPillsHTML = filters.map(function (f) {
        var count = f.key === 'all'
          ? totalCount
          : items.filter(function (i) { return i.category === f.key; }).length;
        var active = filterState === f.key;
        return '<button type="button" class="history-filter-pill' + (active ? ' is-active' : '') + '" data-history-filter="' + escapeHtml(f.key) + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '">' + escapeHtml(f.label) + ' (' + count + ')</button>';
      }).join('');

      if (this.dom.secondaryModalBody) {
        this.dom.secondaryModalBody.innerHTML =
          '<div class="history-modal-body">' +
          (config.summaryHTML || '') +
          '<div class="history-modal-controls">' +
          '<div class="history-filter-pills" role="tablist" aria-label="Filter history category">' +
          filterPillsHTML +
          '</div>' +
          '<div class="drawer-search-wrap">' +
          '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
          '<input type="search" class="drawer-search-input" id="history-modal-search" placeholder="' + escapeHtml(config.searchPlaceholder || 'Search history...') + '" value="' + escapeHtml(queryState) + '" aria-label="Search history" />' +
          '</div>' +
          '</div>' +
          '<div class="kpi-table-wrap">' +
          '<table class="kpi-table">' +
          '<thead><tr>' +
          (config.columns || []).map(function (col) { return '<th>' + escapeHtml(col) + '</th>'; }).join('') +
          '</tr></thead>' +
          '<tbody id="history-modal-tbody"></tbody>' +
          '</table>' +
          '</div>' +
          '<div class="kpi-pagination-bar" id="history-pagination-bar">' +
          '<span class="kpi-page-info" id="history-page-info">0 Entries</span>' +
          '<div class="kpi-page-buttons" id="history-page-buttons"></div>' +
          '<label class="kpi-page-size-wrap">' +
          '<select class="kpi-page-size-select" id="history-page-size" aria-label="Rows per page">' +
          '<option value="10"' + (pageSize === 10 ? ' selected' : '') + '>10 / page</option>' +
          '<option value="20"' + (pageSize === 20 ? ' selected' : '') + '>20 / page</option>' +
          '<option value="50"' + (pageSize === 50 ? ' selected' : '') + '>50 / page</option>' +
          '</select>' +
          '</label>' +
          '</div>' +
          '</div>';
      }

      var self = this;
      if (this.dom.secondaryModalFooter) {
        this.dom.secondaryModalFooter.innerHTML =
          '<span class="drawer-footer-count" id="history-drawer-count">' + totalCount + ' Total Entries</span>' +
          '<div class="order-journey-footer-actions">' +
          (config.onJump ? '<button type="button" class="btn-action btn-action--primary" id="history-jump-floor-btn">Locate on Floor</button>' : '') +
          '<button type="button" class="btn-action btn-action--secondary" data-secondary-close>Close</button>' +
          '</div>';

        var jumpBtn = document.getElementById('history-jump-floor-btn');
        if (jumpBtn && config.onJump) {
          jumpBtn.addEventListener('click', function () {
            config.onJump();
          });
        }
        var closeBtn = this.dom.secondaryModalFooter.querySelector('[data-secondary-close]');
        if (closeBtn) {
          closeBtn.addEventListener('click', function () {
            self.closeSecondaryModal();
          });
        }
      }

      var tbody = document.getElementById('history-modal-tbody');
      var infoEl = document.getElementById('history-page-info');
      var btnsEl = document.getElementById('history-page-buttons');
      var sizeSelect = document.getElementById('history-page-size');
      var filterBtns = this.dom.secondaryModalBody
        ? Array.prototype.slice.call(this.dom.secondaryModalBody.querySelectorAll('[data-history-filter]'))
        : [];
      var searchInput = document.getElementById('history-modal-search');

      function buildPageList(totalPages, activePage) {
        if (totalPages <= 7) {
          var simple = [];
          for (var i = 1; i <= totalPages; i++) simple.push(i);
          return simple;
        }
        var pages = [1];
        if (activePage > 3) pages.push('...');
        var start = Math.max(2, activePage - 1);
        var end = Math.min(totalPages - 1, activePage + 1);
        for (var p = start; p <= end; p++) pages.push(p);
        if (activePage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
        return pages;
      }

      function renderPage() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = items.filter(function (ev) {
          if (filterState !== 'all' && ev.category !== filterState) return false;
          if (!q) return true;
          var hay = [ev.time, ev.status, ev.message, ev.tag, ev.location, ev.orderId, ev.trolleyId, ev.duration, ev.connection, ev.ip].filter(Boolean).join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        var filteredTotal = filtered.length;
        var totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        var startIdx = (currentPage - 1) * pageSize;
        var endIdx = Math.min(startIdx + pageSize, filteredTotal);
        var slice = filtered.slice(startIdx, endIdx);

        if (infoEl) {
          infoEl.textContent = filteredTotal
            ? ((startIdx + 1) + '–' + endIdx + ' of ' + filteredTotal + ' entries')
            : '0 entries';
        }

        if (tbody) {
          if (!slice.length) {
            tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="' + (config.columns ? config.columns.length : 6) + '">No history entries match the current filter.</td></tr>';
          } else {
            var highlightFirst = currentPage === 1 && filterState === 'all' && !q;
            tbody.innerHTML = slice.map(function (ev, idx) {
              return config.renderRow(ev, highlightFirst && idx === 0);
            }).join('');
          }
        }

        if (btnsEl) {
          var pageItems = buildPageList(totalPages, currentPage);
          var prevDisabled = currentPage <= 1 ? ' disabled' : '';
          var nextDisabled = currentPage >= totalPages ? ' disabled' : '';
          btnsEl.innerHTML =
            '<button type="button" class="kpi-page-btn" data-page-nav="' + (currentPage - 1) + '" aria-label="Previous page"' + prevDisabled + '>&lsaquo;</button>' +
            pageItems.map(function (p) {
              if (p === '...') return '<span class="kpi-page-ellipsis" aria-hidden="true">&hellip;</span>';
              return '<button type="button" class="kpi-page-btn' + (p === currentPage ? ' is-active' : '') + '" data-page-nav="' + p + '">' + p + '</button>';
            }).join('') +
            '<button type="button" class="kpi-page-btn" data-page-nav="' + (currentPage + 1) + '" aria-label="Next page"' + nextDisabled + '>&rsaquo;</button>';
        }
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-history-filter') || 'all';
          currentPage = 1;
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderPage();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          currentPage = 1;
          renderPage();
        });
      }

      if (sizeSelect) {
        sizeSelect.addEventListener('change', function () {
          pageSize = parseInt(sizeSelect.value, 10) || 10;
          currentPage = 1;
          renderPage();
        });
      }

      if (btnsEl) {
        btnsEl.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-page-nav]');
          if (!btn || btn.disabled) return;
          var nextPage = parseInt(btn.getAttribute('data-page-nav'), 10);
          if (!isNaN(nextPage)) {
            currentPage = nextPage;
            renderPage();
          }
        });
      }

      renderPage();
      this._openSecondaryModalShell();
      return this;
    }

    openTrolleyHistoryModal(trolleyId, options) {
      var targetId = String(trolleyId || '').trim().toUpperCase();
      var trolley = this._getAllTrolleys().find(function (t) { return t.id === targetId; });
      if (!trolley) return this;
      var opts = options || {};
      var self = this;
      var items = this._buildTrolleyHistoryLog(trolley);
      var catCls = trolley.category === 'used' ? 'used' : 'unused';
      var battLvl = trolley.battery <= 20 ? 'low' : (trolley.battery <= 49 ? 'warn' : 'ok');
      var battTxt = battLvl === 'low' ? 'text-red' : (battLvl === 'warn' ? 'text-amber' : 'text-emerald');

      var summaryHTML =
        '<div class="order-journey-summary">' +
        '<div class="order-sum-item"><span class="order-sum-lbl">TROLLEY</span><span class="drawer-item-id">' + escapeHtml(trolley.id) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">CATEGORY</span><span class="trolley-cat-pill trolley-cat-pill--' + catCls + '">' + escapeHtml(trolley.categoryLabel) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">POSITION</span><span class="drawer-load-chip">' + escapeHtml(trolley.positionLabel) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">ORDER ID</span><span class="kpi-order-pill' + (!trolley.orderId || trolley.orderId === '-' ? ' kpi-order-pill--empty' : '') + '">' + escapeHtml(trolley.orderId || '-') + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">BATTERY</span><div class="drawer-batt-widget"><span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + battLvl + '" style="width: ' + trolley.battery + '%;"></span></span><span class="drawer-batt-val ' + battTxt + '">' + trolley.battery + '%</span></div></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">LOAD</span><span class="drawer-meta-chip">' + escapeHtml(trolley.load || '-') + '</span></div>' +
        '</div>';

      this._renderPaginatedHistoryModal({
        eyebrow: 'TROLLEY HISTORY',
        title: trolley.id + ' • ' + (trolley.positionLabel || '-'),
        summaryHTML: summaryHTML,
        searchPlaceholder: 'Search timestamp, activity, event, location, Order ID...',
        columns: ['Timestamp', 'Activity', 'Event', 'Location', 'Order ID', 'Battery'],
        items: items,
        filter: opts.filter,
        query: opts.query,
        pageSize: opts.pageSize,
        page: opts.page,
        onJump: function () {
          self._jumpToTrolleyItem(trolley.jumpKind, trolley.id, trolley.machineId, trolley.bayId);
        },
        renderRow: function (ev, isLatest) {
          var tone = ev.tone || 'sky';
          var latestCls = isLatest ? ' history-table-row--latest history-table-row--latest-' + escapeHtml(tone) : '';
          var ordCls = !ev.orderId || ev.orderId === '-' ? ' kpi-order-pill--empty' : '';
          var rowBatt = ev.battery <= 20 ? 'text-red' : (ev.battery <= 49 ? 'text-amber' : 'text-emerald');
          return (
            '<tr class="kpi-table-row kpi-table-row--tone-' + escapeHtml(tone) + latestCls + '">' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(ev.time) + '</span></td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(ev.message) + '</td>' +
            '<td><span class="order-history-tag order-history-tag--' + escapeHtml(tone) + '">' + escapeHtml(ev.tag) + '</span></td>' +
            '<td><span class="drawer-load-chip">' + escapeHtml(ev.location) + '</span></td>' +
            '<td><span class="kpi-order-pill' + ordCls + '">' + escapeHtml(ev.orderId) + '</span></td>' +
            '<td><span class="drawer-batt-val ' + rowBatt + '">' + ev.battery + '%</span></td>' +
            '</tr>'
          );
        }
      });

      this._emit('trolley:history', { trolleyId: trolley.id, total: items.length });
      return this;
    }

    openMachineHistoryModal(machineId, options) {
      var idStr = String(machineId || '').trim();
      var mach = this._getAllMachines().find(function (m) {
        return m.id === idStr || String(m.code).toUpperCase() === idStr.toUpperCase();
      });
      if (!mach) return this;
      var opts = options || {};
      var self = this;
      var items = this._buildMachineHistoryLog(mach);
      var statusCls = mach.visualState === 'inactive'
        ? 'muted'
        : (mach.visualState === 'error' ? 'danger' : (mach.visualState === 'standby' ? 'warn' : 'ok'));
      var progCls = (mach.isOverTarget || mach.visualState === 'error')
        ? 'low'
        : (mach.visualState === 'running' ? 'sky' : (mach.visualState === 'standby' && mach.progressPct > 0 ? 'amber' : 'dim'));
      var progTxt = (mach.isOverTarget || mach.visualState === 'error')
        ? 'text-red'
        : (mach.visualState === 'running' ? 'text-sky' : (mach.visualState === 'standby' && mach.progressPct > 0 ? 'text-amber' : 'text-slate-light'));

      var summaryHTML =
        '<div class="order-journey-summary">' +
        '<div class="order-sum-item"><span class="order-sum-lbl">MACHINE</span><span class="drawer-item-id">' + escapeHtml(mach.code) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">LINE</span><span class="drawer-meta-chip">' + escapeHtml(mach.lineName) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">STAGE</span><span class="kpi-stage-pill kpi-stage-pill--' + escapeHtml(mach.stage) + '">' + escapeHtml(mach.stageLabel) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">STATUS</span><span class="kpi-status-pill kpi-status-pill--' + statusCls + '">' + escapeHtml(mach.statusText) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">ORDER ID</span><span class="kpi-order-pill' + (!mach.orderId || mach.orderId === '-' ? ' kpi-order-pill--empty' : '') + '">' + escapeHtml(mach.orderId || '-') + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">PROGRESS</span><div class="drawer-batt-widget"><span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + progCls + '" style="width: ' + mach.progressPct + '%;"></span></span><span class="drawer-batt-val ' + progTxt + '">' + mach.progressPct + '%</span></div></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">OPERATOR</span><span class="drawer-load-chip">' + escapeHtml(mach.operator || '-') + '</span></div>' +
        '</div>';

      this._renderPaginatedHistoryModal({
        eyebrow: 'MACHINE HISTORY',
        title: mach.code + ' • ' + mach.lineName + ' (' + mach.stageLabel + ')',
        summaryHTML: summaryHTML,
        searchPlaceholder: 'Search timestamp, activity, event, Order ID, trolley...',
        columns: ['Timestamp', 'Activity', 'Event', 'Order ID', 'Trolley', 'Duration'],
        items: items,
        filter: opts.filter,
        query: opts.query,
        pageSize: opts.pageSize,
        page: opts.page,
        onJump: function () {
          self._jumpToTrolleyItem('machine', '', mach.id, '');
        },
        renderRow: function (ev, isLatest) {
          var tone = ev.tone || 'sky';
          var latestCls = isLatest ? ' history-table-row--latest history-table-row--latest-' + escapeHtml(tone) : '';
          var ordCls = !ev.orderId || ev.orderId === '-' ? ' kpi-order-pill--empty' : '';
          var durCls = ev.durationState === 'over' ? 'order-dur--over' : (ev.durationState === 'ok' ? 'order-dur--ok' : 'drawer-mono-muted');
          return (
            '<tr class="kpi-table-row kpi-table-row--tone-' + escapeHtml(tone) + latestCls + '">' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(ev.time) + '</span></td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(ev.message) + '</td>' +
            '<td><span class="order-history-tag order-history-tag--' + escapeHtml(tone) + '">' + escapeHtml(ev.tag) + '</span></td>' +
            '<td><span class="kpi-order-pill' + ordCls + '">' + escapeHtml(ev.orderId) + '</span></td>' +
            '<td><span class="drawer-meta-chip">' + escapeHtml(ev.trolleyId) + '</span></td>' +
            '<td><span class="drawer-mono-muted ' + durCls + '">' + escapeHtml(ev.duration) + '</span></td>' +
            '</tr>'
          );
        }
      });

      this._emit('machine:history', { machineId: mach.id, code: mach.code, total: items.length });
      return this;
    }

    _formatSpanDuration(ms) {
      var mins = Math.max(0, Math.round((ms || 0) / 60000));
      if (mins < 1) return '<1m';
      var hrs = Math.floor(mins / 60);
      var rem = mins % 60;
      if (hrs > 0) {
        return String(hrs).padStart(2, '0') + 'h ' + String(rem).padStart(2, '0') + 'm';
      }
      return String(rem).padStart(2, '0') + 'm';
    }

    _findSensorRecord(machineIdOrSensorId, slotType) {
      var key = String(machineIdOrSensorId || '').trim();
      if (!key) return null;
      var slot = slotType ? String(slotType).toLowerCase() : '';
      var sensors = this._getAllSensors();
      return sensors.find(function (s) {
        if (slot && s.machineId === key && s.slotType === slot) return true;
        return String(s.sensorId).toUpperCase() === key.toUpperCase();
      }) || sensors.find(function (s) { return s.machineId === key; }) || null;
    }

    _buildSensorHistoryLog(sensor) {
      if (!sensor) return [];
      var self = this;
      var events = [];
      var MIN = 60000;
      var nowMs = this._getFloorNowMs();
      var conn = sensor.connection || 'ETHERNET';
      var ip = sensor.ip || '192.168.10.100';
      var seed = String(sensor.sensorId || sensor.machineId || 'A1').split('').reduce(function (acc, ch) {
        return acc + ch.charCodeAt(0);
      }, 0);

      var pushEvt = function (ms, status, msg, durMs, isOnline) {
        var cappedMs = Math.min(nowMs, ms);
        events.push({
          sortMs: cappedMs,
          seq: events.length,
          time: self._formatDateTimeShort(cappedMs),
          status: status,
          message: msg,
          category: isOnline ? 'online' : 'offline',
          tone: isOnline ? 'ok' : 'danger',
          duration: self._formatSpanDuration(durMs),
          durationState: isOnline ? 'ok' : 'over',
          connection: conn,
          ip: ip
        });
      };

      var wifiReasons = [
        'AP Wi-Fi roaming / weak signal',
        'Temporary Wi-Fi packet loss',
        'Sensor Wi-Fi DHCP reconnect',
        'Wi-Fi network heartbeat timeout'
      ];
      var ethReasons = [
        'PoE switch reset / link down',
        'Sensor restart during firmware update ' + (sensor.firmware || 'v2.4.8'),
        'Ethernet port heartbeat timeout',
        'Zone cable & gateway maintenance'
      ];
      var reasons = conn === 'WIFI' ? wifiReasons : ethReasons;

      var cursorMs;
      if (!sensor.online) {
        var offStartMs = this._parseIndonesianDateTimeMs(sensor.lastConnected) || (nowMs - 156 * MIN);
        var currentOffDurMs = Math.max(MIN, nowMs - offStartMs);
        pushEvt(offStartMs, 'OFFLINE', 'Sensor disconnected (heartbeat timeout)', currentOffDurMs, false);
        cursorMs = offStartMs;
        // Build 16 preceding ONLINE -> OFFLINE pairs + 1 initial ONLINE = 34 records total
        for (var i = 0; i < 16; i++) {
          var upMins = 180 + ((seed + i * 47) % 260);
          var upStartMs = cursorMs - upMins * MIN;
          pushEvt(upStartMs, 'ONLINE', 'Sensor reconnected via ' + conn + ' (' + ip + ')', cursorMs - upStartMs, true);

          var downMins = 4 + ((seed + i * 11) % 28);
          var downStartMs = upStartMs - downMins * MIN;
          pushEvt(downStartMs, 'OFFLINE', reasons[(seed + i) % reasons.length], upStartMs - downStartMs, false);
          cursorMs = downStartMs;
        }
        var initUpMins = 240 + (seed % 180);
        pushEvt(cursorMs - initUpMins * MIN, 'ONLINE', 'Sensor registered to production gateway', initUpMins * MIN, true);
      } else {
        var activeUpMins = 135 + ((seed * 7) % 220);
        var onStartMs = nowMs - activeUpMins * MIN;
        pushEvt(onStartMs, 'ONLINE', 'Sensor online & stable via ' + conn + ' (' + ip + ')', nowMs - onStartMs, true);
        cursorMs = onStartMs;
        // Build 16 preceding OFFLINE -> ONLINE pairs + 1 initial OFFLINE = 34 records total
        for (var j = 0; j < 16; j++) {
          var offMins = 3 + ((seed + j * 9) % 22);
          var offBeginMs = cursorMs - offMins * MIN;
          pushEvt(offBeginMs, 'OFFLINE', reasons[(seed + j) % reasons.length], cursorMs - offBeginMs, false);

          var prevUpMins = 190 + ((seed + j * 53) % 280);
          var prevUpBeginMs = offBeginMs - prevUpMins * MIN;
          pushEvt(prevUpBeginMs, 'ONLINE', 'Sensor reconnected via ' + conn + ' (' + ip + ')', offBeginMs - prevUpBeginMs, true);
          cursorMs = prevUpBeginMs;
        }
        var initOffMins = 5 + (seed % 12);
        pushEvt(cursorMs - initOffMins * MIN, 'OFFLINE', (sensor.model || 'AR27') + ' reader initialization reboot', initOffMins * MIN, false);
      }

      events.sort(function (a, b) {
        if (b.sortMs !== a.sortMs) return b.sortMs - a.sortMs;
        return b.seq - a.seq;
      });
      return events;
    }

    getSensorHistory(machineIdOrSensorId, slotType) {
      var sensor = this._findSensorRecord(machineIdOrSensorId, slotType);
      if (!sensor) return [];
      return deepClone(this._buildSensorHistoryLog(sensor));
    }

    openSensorHistoryModal(machineIdOrSensorId, slotType, options) {
      var sensor = this._findSensorRecord(machineIdOrSensorId, slotType);
      if (!sensor) return this;
      var opts = options || {};
      var self = this;
      var items = this._buildSensorHistoryLog(sensor);
      var statusCls = sensor.online ? 'online' : 'offline';
      var statusText = sensor.online ? 'ONLINE' : 'OFFLINE';
      var connCls = sensor.connection === 'WIFI' ? 'wifi' : 'ethernet';

      var summaryHTML =
        '<div class="order-journey-summary">' +
        '<div class="order-sum-item"><span class="order-sum-lbl">SENSOR ID</span><span class="drawer-item-id drawer-item-id--mono">' + escapeHtml(sensor.sensorId) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">POSITION</span><span class="drawer-load-chip">' + escapeHtml(sensor.positionLabel) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">STATUS</span><span class="sensor-status-pill sensor-status-pill--' + statusCls + '">' + statusText + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">MODEL</span><span class="drawer-meta-chip">' + escapeHtml(sensor.model) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">CONNECTION</span><span class="drawer-conn-pill drawer-conn-pill--' + connCls + '">' + escapeHtml(sensor.connection) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">IP</span><span class="drawer-mono-sky">' + escapeHtml(sensor.ip) + '</span></div>' +
        '<div class="order-sum-item"><span class="order-sum-lbl">FIRMWARE</span><span class="drawer-mono-muted">' + escapeHtml(sensor.firmware) + '</span></div>' +
        '</div>';

      this._renderPaginatedHistoryModal({
        eyebrow: 'SENSOR HISTORY',
        title: sensor.sensorId + ' • ' + sensor.positionLabel,
        summaryHTML: summaryHTML,
        filters: [
          { key: 'all', label: 'All' },
          { key: 'online', label: 'Online' },
          { key: 'offline', label: 'Offline' }
        ],
        searchPlaceholder: 'Search timestamp, ONLINE/OFFLINE status, details, IP...',
        columns: ['Timestamp', 'Status', 'Details', 'Duration', 'Connection', 'IP'],
        items: items,
        filter: opts.filter,
        query: opts.query,
        pageSize: opts.pageSize,
        page: opts.page,
        onJump: function () {
          self.closeSecondaryModal(true);
          self.closeDetailModal();
          if (self._state.activeTab !== 'produksi') {
            self._state.activeTab = 'produksi';
            self._state.searchQuery = '';
            self.render();
            self._emit('tab:change', { tab: 'produksi' });
          }
          var selector = '[data-tooltip-sensor-machine="' + CSS.escape(sensor.machineId) + '"][data-tooltip-sensor-slot="' + CSS.escape(sensor.slotType) + '"] .slot-box';
          self._scrollAndPulse(selector);
        },
        renderRow: function (ev, isLatest) {
          var isOn = ev.category === 'online';
          var pillCls = isOn ? 'online' : 'offline';
          var latestCls = isLatest ? ' history-table-row--latest history-table-row--latest-' + (isOn ? 'ok' : 'danger') : '';
          var durCls = isOn ? 'order-dur--ok' : 'order-dur--over';
          var rowConnCls = ev.connection === 'WIFI' ? 'wifi' : 'ethernet';
          return (
            '<tr class="kpi-table-row kpi-table-row--sensor-' + pillCls + latestCls + '">' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(ev.time) + '</span></td>' +
            '<td><span class="sensor-status-pill sensor-status-pill--' + pillCls + '">' + escapeHtml(ev.status) + '</span></td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(ev.message) + '</td>' +
            '<td><span class="drawer-mono-muted ' + durCls + '">' + escapeHtml(ev.duration) + '</span></td>' +
            '<td><span class="drawer-conn-pill drawer-conn-pill--' + rowConnCls + '">' + escapeHtml(ev.connection) + '</span></td>' +
            '<td><span class="drawer-mono-sky">' + escapeHtml(ev.ip) + '</span></td>' +
            '</tr>'
          );
        }
      });

      this._emit('sensor:history', {
        sensorId: sensor.sensorId,
        machineId: sensor.machineId,
        slotType: sensor.slotType,
        total: items.length
      });
      return this;
    }

    _resolveOrderColorMeta(orderId, fallbackText) {
      var ord = normalizeOrderId(orderId);
      var metaMap = this._state.orderMeta || {};
      var meta = ord && metaMap[ord] ? metaMap[ord] : null;
      var palette = {
        sky: '#38bdf8', navy: '#1e3a8a', olive: '#65a30d', teal: '#0d9488',
        maroon: '#881337', royal: '#2563eb', coral: '#f97316', denim: '#1d4ed8',
        emerald: '#10b981', charcoal: '#334155', hitam: '#18181b', black: '#18181b', cream: '#fef3c7',
        burgundy: '#9f1239', mustard: '#eab308', slate: '#64748b', forest: '#15803d',
        cobalt: '#3b82f6', plum: '#7e22ce', sage: '#84cc16', crimson: '#dc2626',
        putih: '#f8fafc', white: '#f8fafc', mocha: '#92400e', amber: '#f59e0b', violet: '#8b5cf6',
        tosca: '#14b8a6'
      };
      var colorName = meta && meta.colorName ? meta.colorName : '';
      var colorHex = meta && meta.colorHex ? meta.colorHex : '';
      var material = meta && meta.material ? meta.material : '';

      if (!colorName && fallbackText) {
        var keys = Object.keys(palette);
        var txt = String(fallbackText);
        for (var i = 0; i < keys.length; i++) {
          var re = new RegExp('(' + keys[i] + '(?:\\s*#\\d+)?)', 'i');
          var match = txt.match(re);
          if (match) {
            colorName = match[1];
            colorHex = palette[keys[i]];
            break;
          }
        }
      }

      if (colorName && !colorHex) {
        var lower = colorName.toLowerCase();
        var pKeys = Object.keys(palette);
        for (var j = 0; j < pKeys.length; j++) {
          if (lower.indexOf(pKeys[j]) !== -1) {
            colorHex = palette[pKeys[j]];
            break;
          }
        }
      }

      return {
        material: material,
        colorName: colorName || 'Natural',
        colorHex: colorHex || '#94a3b8',
        startedAt: meta && meta.startedAt ? meta.startedAt : '-',
        route: meta && meta.route ? deepClone(meta.route) : null
      };
    }

    _getOrderTrolleySlotTag(t) {
      if (!t) return '-';
      var pos = String(t.positionLabel || '');
      if (/TROLLEY IN/i.test(pos)) return 'SLOT IN';
      if (/TROLLEY OUT/i.test(pos)) return 'SLOT OUT';
      var qMatch = pos.match(/(?:Queue|Queued|Antrian)\s*#\d+/i);
      if (qMatch) return qMatch[0].toUpperCase();
      var bMatch = pos.match(/BAY [A-Z0-9-]+/i);
      if (bMatch) return bMatch[0].toUpperCase();
      return 'ACTIVE';
    }

    _getAllOrders() {
      var self = this;
      var stageLabels = {
        knitting: 'Knitting',
        dyeing: 'Dyeing',
        finishing: 'Finishing',
        transit: 'Storage Transit'
      };
      var machineLookup = {};
      var activeMap = {};

      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          machineLookup[m.id] = { line: line, machine: m };
          var ord = normalizeOrderId(m.orderId || m.metricValue);
          if (!ord || activeMap[ord]) return;
          var overTarget = self._isOverTarget(m);
          var stageKey = m.stage || 'knitting';
          var tone = (overTarget || self._resolveMachineVisualState(m) === 'error') ? 'danger' : 'warn';
          var metaInfo = self._resolveOrderColorMeta(ord, m.material);
          activeMap[ord] = {
            orderId: ord,
            status: 'proses',
            statusLabel: 'IN PROGRESS',
            tone: tone,
            isOverTarget: overTarget,
            stage: stageKey,
            stageLabel: stageLabels[stageKey] || stageKey,
            positionLabel: line.name + ' • ' + (m.code || m.id),
            material: metaInfo.material || m.material || '-',
            colorName: metaInfo.colorName,
            colorHex: metaInfo.colorHex,
            startedAt: metaInfo.startedAt,
            route: metaInfo.route,
            trolleys: [],
            trolleyObjects: [],
            progressPct: overTarget ? 100 : Math.max(0, Math.min(100, m.progressPct || 0)),
            lastUpdate: '-',
            clickable: true,
            jumpKind: 'machine',
            machineId: m.id,
            trolleyId: '',
            bayId: ''
          };
        });
      });

      this._getAllTrolleys().forEach(function (t) {
        var ord = normalizeOrderId(t.orderId);
        if (!ord) return;
        if (t.jumpKind === 'missing') return;
        var tItem = Object.assign({}, t, { slotTag: self._getOrderTrolleySlotTag(t) });
        if (activeMap[ord]) {
          var existing = activeMap[ord];
          if (existing.trolleys.indexOf(t.id) === -1) {
            existing.trolleys.push(t.id);
            existing.trolleyObjects.push(tItem);
          }
          if (existing.lastUpdate === '-' && t.lastDetect) {
            existing.lastUpdate = t.lastDetect;
          }
          if (t.tone === 'danger') {
            existing.tone = 'danger';
          }
          return;
        }

        var stageKey = 'transit';
        var prog = 0;
        if (t.jumpKind === 'produksi-queue' || t.jumpKind === 'produksi-slot') {
          var info = t.machineId ? machineLookup[t.machineId] : null;
          stageKey = info && info.machine && info.machine.stage ? info.machine.stage : 'knitting';
          prog = 0;
        }

        var metaInfo = self._resolveOrderColorMeta(ord, t.load);
        activeMap[ord] = {
          orderId: ord,
          status: 'proses',
          statusLabel: 'IN PROGRESS',
          tone: t.tone === 'danger' ? 'danger' : 'warn',
          isOverTarget: false,
          stage: stageKey,
          stageLabel: stageLabels[stageKey] || stageKey,
          positionLabel: t.positionLabel || '-',
          material: metaInfo.material || t.load || '-',
          colorName: metaInfo.colorName,
          colorHex: metaInfo.colorHex,
          startedAt: metaInfo.startedAt,
          route: metaInfo.route,
          trolleys: [t.id],
          trolleyObjects: [tItem],
          progressPct: prog,
          lastUpdate: t.lastDetect || '-',
          clickable: true,
          jumpKind: t.jumpKind,
          machineId: t.machineId || '',
          trolleyId: t.id,
          bayId: t.bayId || ''
        };
      });

      var activeOrders = Object.keys(activeMap).map(function (k) {
        var o = activeMap[k];
        o.trolleysLabel = o.trolleys.length ? o.trolleys.join(', ') : '-';
        return o;
      }).sort(function (a, b) {
        return a.orderId.localeCompare(b.orderId, undefined, { numeric: true });
      });

      var finishOrders = (this._state.completedOrders || [])
        .filter(function (co) {
          var ord = normalizeOrderId(co && co.orderId);
          return Boolean(ord && !activeMap[ord]);
        })
        .map(function (co) {
          var ord = normalizeOrderId(co.orderId);
          var stageKey = co.stage || 'finishing';
          var tCount = typeof co.trolleyCount === 'number' ? co.trolleyCount : 1;
          var metaInfo = self._resolveOrderColorMeta(ord, co.colorName || co.material);
          var cleanMat = co.material || metaInfo.material || '-';
          if (!co.colorName && cleanMat.indexOf('•') !== -1) {
            cleanMat = cleanMat.split('•').slice(1).join('•').trim();
          }
          return {
            orderId: ord,
            status: 'finish',
            statusLabel: 'DONE',
            tone: 'ok',
            isOverTarget: false,
            stage: stageKey,
            stageLabel: co.stageLabel || stageLabels[stageKey] || 'Finishing',
            positionLabel: (co.lineName || 'LINE 01') + ' • ' + (co.machineCode || 'FIN-01'),
            material: cleanMat,
            colorName: co.colorName || metaInfo.colorName,
            colorHex: co.colorHex || metaInfo.colorHex,
            startedAt: co.startedAt || metaInfo.startedAt || '-',
            route: co.route ? Object.assign({ lineId: co.lineId || '', lineName: co.lineName || 'LINE 01' }, co.route) : metaInfo.route,
            operator: co.operator || '-',
            trolleyCount: tCount,
            trolleys: [],
            trolleyObjects: [],
            trolleysLabel: tCount + (tCount === 1 ? ' Trolley' : ' Trolleys'),
            progressPct: 100,
            lastUpdate: co.completedAt || '-',
            clickable: true,
            jumpKind: '',
            machineId: '',
            trolleyId: '',
            bayId: ''
          };
        })
        .sort(function (a, b) {
          return b.orderId.localeCompare(a.orderId, undefined, { numeric: true });
        });

      return activeOrders.concat(finishOrders);
    }

    getAllOrders() {
      return deepClone(this._getAllOrders());
    }

    _getFloorNowMs() {
      return new Date(2026, 11, 11, 18, 48, 0).getTime();
    }

    _parseIndonesianDateTimeMs(str) {
      var text = String(str || '').trim();
      var months = {
        jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5,
        jul: 6, agu: 7, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11
      };
      var dm = text.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
      var tm = text.match(/(\d{2}):(\d{2})/);
      if (!tm && !dm) return null;
      var day = dm ? parseInt(dm[1], 10) : 11;
      var mKey = dm ? dm[2].slice(0, 3).toLowerCase() : 'dec';
      var month = months[mKey] !== undefined ? months[mKey] : 11;
      var year = dm ? parseInt(dm[3], 10) : 2026;
      var hh = tm ? parseInt(tm[1], 10) : 0;
      var mm = tm ? parseInt(tm[2], 10) : 0;
      return new Date(year, month, day, hh, mm, 0, 0).getTime();
    }

    _formatDateTimeShort(ms) {
      if (typeof ms !== 'number' || isNaN(ms)) return '-';
      var d = new Date(ms);
      var mNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      var day = String(d.getDate()).padStart(2, '0');
      var mon = mNames[d.getMonth()] || 'Dec';
      var yr = d.getFullYear();
      var hh = String(d.getHours()).padStart(2, '0');
      var mm = String(d.getMinutes()).padStart(2, '0');
      return day + ' ' + mon + ' ' + yr + ' • ' + hh + ':' + mm;
    }

    _formatClockOnly(ms) {
      if (typeof ms !== 'number' || isNaN(ms)) return '';
      var d = new Date(ms);
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    _formatDurationFromMs(diffMs) {
      var totalMins = Math.max(0, Math.round(diffMs / 60000));
      if (totalMins >= 1440) {
        var days = Math.floor(totalMins / 1440);
        var remH = Math.floor((totalMins % 1440) / 60);
        return days + 'd ' + remH + 'h';
      }
      var h = Math.floor(totalMins / 60);
      var m = totalMins % 60;
      return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    }

    _pickLineHistoryTrolleyId(lineId, orderNum, salt, usedSet) {
      var pools = {
        'line-1': ['TR-101', 'TR-102', 'TR-103', 'TR-104', 'TR-105', 'TR-106', 'TR-107', 'TR-109'],
        'line-2': ['TR-201', 'TR-202', 'TR-203', 'TR-204', 'TR-206', 'TR-207', 'TR-208', 'TR-209'],
        'line-3': ['TR-301', 'TR-302', 'TR-303', 'TR-304', 'TR-305', 'TR-306', 'TR-307', 'TR-308'],
        'line-4': ['TR-701', 'TR-702', 'TR-703', 'TR-704', 'TR-705', 'TR-706', 'TR-707', 'TR-708', 'TR-709', 'TR-710']
      };
      var pool = pools[lineId] || pools['line-1'];
      for (var step = 0; step < pool.length; step++) {
        var idx = (orderNum + salt + step) % pool.length;
        var cand = pool[idx];
        if (!usedSet.has(cand)) {
          usedSet.add(cand);
          return cand;
        }
      }
      return pool[(orderNum + salt) % pool.length];
    }

    _buildStageHistoryTrolleys(order, stageKey, activeStageIdx, lineId, usedHistorySet, timeOutStr) {
      var ordNumMatch = String(order.orderId || '').match(/(\d+)/);
      var ordNum = ordNumMatch ? parseInt(ordNumMatch[1], 10) : 1;
      var metaStageTrolleys = this._state.orderMeta && this._state.orderMeta[order.orderId] && this._state.orderMeta[order.orderId].stageTrolleys;
      var clockLabel = timeOutStr || '';
      if (metaStageTrolleys && Array.isArray(metaStageTrolleys[stageKey]) && metaStageTrolleys[stageKey].length) {
        return metaStageTrolleys[stageKey].map(function (tId) {
          return {
            id: String(tId).toUpperCase(),
            visualColor: 'green',
            isEmpty: false,
            slotTag: 'SLOT OUT',
            isHistory: true,
            timeLabel: clockLabel
          };
        });
      }

      var liveList = order.trolleyObjects || [];
      var tId = '';

      if (stageKey === 'knitting') {
        if (activeStageIdx === 1 && liveList.length) {
          var incoming = liveList.find(function (t) { return /IN|QUEUE|ANTRIAN|BAY/i.test(t.slotTag || ''); }) || liveList[0];
          tId = incoming.id;
          usedHistorySet.add(tId);
        } else {
          tId = this._pickLineHistoryTrolleyId(lineId, ordNum, 1, usedHistorySet);
        }
      } else if (stageKey === 'dyeing') {
        if (activeStageIdx === 2 && liveList.length) {
          var finIn = liveList.find(function (t) { return /SLOT IN|QUEUE|ANTRIAN|BAY/i.test(t.slotTag || ''); });
          if (finIn) {
            tId = finIn.id;
            usedHistorySet.add(tId);
          }
        }
        if (!tId) {
          tId = this._pickLineHistoryTrolleyId(lineId, ordNum, 4, usedHistorySet);
        }
      } else {
        tId = this._pickLineHistoryTrolleyId(lineId, ordNum, 7, usedHistorySet);
      }

      return [{
        id: tId,
        visualColor: 'green',
        isEmpty: false,
        slotTag: 'SLOT OUT',
        isHistory: true,
        timeLabel: clockLabel
      }];
    }

    _buildOrderHistoryLog(order, stages, intermediateNode, startMs, nowMs) {
      var self = this;
      var events = [];
      var MIN = 60000;
      var pushEvt = function (ms, msg, tag, tone) {
        var cappedMs = Math.min(nowMs, ms);
        events.push({
          sortMs: cappedMs,
          seq: events.length,
          time: self._formatDateTimeShort(cappedMs),
          message: msg,
          tag: tag || '',
          tone: tone || 'sky'
        });
      };

      pushEvt(startMs, 'Order ' + order.orderId + ' created (' + order.material + ' • ' + order.colorName + ')', 'ORDER CREATED', 'ok');

      var prevOutTrolleyId = '';
      var lastEventMs = startMs;
      stages.forEach(function (st, idx) {
        if (st.state === 'pending') return;

        var mCode = st.code;
        if (st.state === 'done') {
          var inTr = st.inTrolleyId || prevOutTrolleyId || (st.trolleys[0] && st.trolleys[0].id) || 'TR-100';
          var outTr = st.outTrolleyId || (st.trolleys[0] && st.trolleys[0].id) || inTr;
          var tInMs = st.inMs;
          var tOutMs = st.outMs;
          var durMs = Math.max(4 * MIN, tOutMs - tInMs);
          var floorBound = idx === 0 ? startMs + MIN : lastEventMs + MIN;
          var assignMs = Math.max(floorBound, tInMs - 6 * MIN);
          var queueMs = Math.max(assignMs + MIN, tInMs - 3 * MIN);
          var realInMs = Math.max(queueMs + MIN, tInMs);
          pushEvt(assignMs, 'Trolley ' + inTr + ' dispatched to machine ' + mCode, 'TO ' + mCode, 'sky');
          pushEvt(queueMs, 'Trolley ' + inTr + ' entered queue #1 of machine ' + mCode, 'QUEUED #1', 'warn');
          pushEvt(realInMs, 'Trolley ' + inTr + ' entered Slot IN of machine ' + mCode, 'SLOT IN', 'ok');
          if (outTr === inTr) {
            var exitInSameMs = Math.min(tOutMs - 2 * MIN, realInMs + Math.max(2 * MIN, Math.round(durMs * 0.42)));
            var slotOutSameMs = Math.min(tOutMs - MIN, exitInSameMs + Math.max(MIN, Math.round(durMs * 0.14)));
            pushEvt(exitInSameMs, 'Trolley ' + inTr + ' exited Slot IN of machine ' + mCode, 'EXITED IN', 'sky');
            pushEvt(slotOutSameMs, 'Trolley ' + outTr + ' entered Slot OUT of machine ' + mCode, 'SLOT OUT', 'ok');
          } else {
            var slotOutMs = realInMs + Math.max(2 * MIN, Math.round(durMs * 0.48));
            var exitInMs = Math.min(tOutMs - MIN, slotOutMs + Math.max(MIN, Math.round(durMs * 0.12)));
            pushEvt(slotOutMs, 'Trolley ' + outTr + ' entered Slot OUT of machine ' + mCode, 'SLOT OUT', 'ok');
            pushEvt(exitInMs, 'Trolley ' + inTr + ' exited Slot IN of machine ' + mCode, 'EXITED IN', 'sky');
          }
          pushEvt(tOutMs, 'Trolley ' + outTr + ' exited Slot OUT of machine ' + mCode + ' (Duration ' + st.durationText + ')', 'STAGE ' + (idx + 1) + ' DONE', st.durationState === 'over' ? 'danger' : 'ok');
          lastEventMs = tOutMs;
          prevOutTrolleyId = outTr;
          return;
        }

        if (intermediateNode && intermediateNode.afterStageKey === st.key) {
          return;
        }

        if (st.state === 'queue') {
          var qTr = (st.trolleys[0] && st.trolleys[0].id) || prevOutTrolleyId || 'TR-100';
          var qRank = st.queuePos || 1;
          var qEnter = Math.max(lastEventMs + 2 * MIN, st.inMs);
          pushEvt(Math.max(lastEventMs + MIN, qEnter - 3 * MIN), 'Trolley ' + qTr + ' dispatched to machine ' + mCode, 'TO ' + mCode, 'warn');
          pushEvt(qEnter, 'Trolley ' + qTr + ' entered queue #' + qRank + ' of machine ' + mCode + ' (Duration ' + st.durationText + ')', 'QUEUED #' + qRank, st.durationState === 'over' ? 'danger' : 'warn');
          lastEventMs = qEnter;
          return;
        }

        // Active / Over Target / Standby stage
        var slotInTr = st.trolleys.find(function (t) { return !t.isHistory && /SLOT IN/i.test(t.slotTag || ''); });
        var slotOutTr = st.trolleys.find(function (t) { return !t.isHistory && /SLOT OUT/i.test(t.slotTag || ''); });
        var mainTrId = (slotInTr && slotInTr.id) || st.inTrolleyId || prevOutTrolleyId || (slotOutTr && slotOutTr.id) || 'TR-100';
        var actAssignMs = Math.max(lastEventMs + MIN, st.inMs - 6 * MIN);
        var actQueueMs = Math.max(actAssignMs + MIN, st.inMs - 3 * MIN);
        var actInMs = Math.max(actQueueMs + MIN, st.inMs);

        pushEvt(actAssignMs, 'Trolley ' + mainTrId + ' dispatched to machine ' + mCode, 'TO ' + mCode, 'sky');
        pushEvt(actQueueMs, 'Trolley ' + mainTrId + ' entered queue #1 of machine ' + mCode, 'QUEUED #1', 'warn');

        if (slotInTr) {
          var isErrIn = slotInTr.visualColor === 'red';
          pushEvt(
            actInMs,
            'Trolley ' + slotInTr.id + ' entered Slot IN of machine ' + mCode + (isErrIn ? ' (' + slotInTr.status + ')' : ''),
            isErrIn ? 'WRONG SLOT' : 'SLOT IN',
            isErrIn ? 'danger' : 'ok'
          );
          lastEventMs = actInMs;
        } else {
          var spanMs = Math.max(4 * MIN, nowMs - actInMs);
          var exitInActiveMs = Math.min(nowMs - 2 * MIN, actInMs + Math.round(spanMs * 0.45));
          pushEvt(actInMs, 'Trolley ' + mainTrId + ' entered Slot IN of machine ' + mCode, 'SLOT IN', 'ok');
          pushEvt(Math.max(actInMs + MIN, exitInActiveMs), 'Trolley ' + mainTrId + ' exited Slot IN of machine ' + mCode, 'EXITED IN', 'sky');
          lastEventMs = Math.max(actInMs + MIN, exitInActiveMs);
        }

        if (slotOutTr) {
          var outAtMs = Math.min(nowMs, Math.max(lastEventMs + MIN, nowMs - 2 * MIN));
          pushEvt(outAtMs, 'Trolley ' + slotOutTr.id + ' entered Slot OUT of machine ' + mCode, 'SLOT OUT', slotOutTr.visualColor === 'red' ? 'danger' : 'ok');
          lastEventMs = outAtMs;
        }

        if (st.durationState === 'over') {
          var overMs = Math.min(nowMs, Math.max(lastEventMs, nowMs));
          pushEvt(overMs, 'Machine ' + mCode + ' cycle time exceeded target (' + st.durationText + ' / ' + st.targetText + ')', 'OVER TARGET', 'danger');
          lastEventMs = overMs;
        }
      });

      if (intermediateNode) {
        var trObj = (intermediateNode.trolleys && intermediateNode.trolleys[0]) || {};
        var trId = trObj.id || prevOutTrolleyId || 'TR-501';
        var tNodeInMs = Math.max(lastEventMs + 2 * MIN, intermediateNode.inMs);
        var tNodeEndMs = Math.min(nowMs, Math.max(tNodeInMs + 2 * MIN, intermediateNode.endMs));
        var destM = String(intermediateNode.targetLabel || '').replace(/^(?:Menuju|To)\s+/i, '') || 'MACHINE';
        pushEvt(tNodeInMs, 'Trolley ' + trId + ' entered ' + intermediateNode.positionLabel, 'STORAGE BAY', 'sky');
        pushEvt(tNodeEndMs, 'Trolley ' + trId + ' dispatched to machine ' + destM, 'TO ' + destM, 'warn');
        lastEventMs = tNodeEndMs;
      }

      if (order.status === 'finish') {
        var finStage = stages[2];
        var doneMs = Math.max(lastEventMs, (finStage && finStage.outMs) || self._parseIndonesianDateTimeMs(order.lastUpdate) || nowMs);
        pushEvt(doneMs, 'Order ' + order.orderId + ' completed at ' + order.positionLabel + ' (' + order.trolleysLabel + ')', 'DONE', 'ok');
      }

      // Newest event on top
      events.sort(function (a, b) {
        if (b.sortMs !== a.sortMs) return b.sortMs - a.sortMs;
        return b.seq - a.seq;
      });
      return events;
    }

    _resolveOrderJourney(orderId) {
      var ord = normalizeOrderId(orderId);
      if (!ord) return null;
      var order = this._getAllOrders().find(function (o) { return o.orderId === ord; });
      if (!order) return null;

      var self = this;
      var MIN = 60000;
      var lines = this._state.lines || [];
      var machineByCode = {};
      var machineById = {};
      lines.forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          var item = { line: line, machine: m };
          if (m.code) machineByCode[String(m.code).toUpperCase()] = item;
          machineById[m.id] = item;
        });
      });

      var route = order.route ? Object.assign({}, order.route) : {};
      var primaryRef = order.machineId && machineById[order.machineId] ? machineById[order.machineId] : null;
      if (!primaryRef && order.trolleyObjects.length && order.trolleyObjects[0].status) {
        var codeMatch = String(order.trolleyObjects[0].status).match(/(?:mesin|machine|to|at|of|exited)\s+([A-Z]{2,5}-[A-Z0-9]+)/i);
        if (codeMatch && machineByCode[codeMatch[1].toUpperCase()]) {
          primaryRef = machineByCode[codeMatch[1].toUpperCase()];
        }
      }
      var targetLine = (route.lineId && lines.find(function (l) { return l.id === route.lineId; })) ||
        (primaryRef && primaryRef.line) ||
        lines[0];
      var resolvedLineId = targetLine ? targetLine.id : 'line-1';

      var findStageCode = function (stageKey) {
        if (route[stageKey]) return route[stageKey];
        if (primaryRef && primaryRef.machine && primaryRef.machine.stage === stageKey) {
          return primaryRef.machine.code;
        }
        if (targetLine && targetLine.machines) {
          var found = targetLine.machines.find(function (m) { return m.stage === stageKey; });
          if (found) return found.code;
        }
        return '-';
      };

      var kntCode = findStageCode('knitting');
      var dyeCode = findStageCode('dyeing');
      var finCode = findStageCode('finishing');
      var lineName = (route.lineName || (targetLine && targetLine.name) || 'LINE 01');

      var stageDefs = [
        { key: 'knitting', title: 'STAGE 1 • KNITTING', shortName: 'Knitting', code: kntCode, iconHref: '#icon-knitting', defaultTarget: '01:50' },
        { key: 'dyeing', title: 'STAGE 2 • DYEING', shortName: 'Dyeing', code: dyeCode, iconHref: '#icon-dyeing', defaultTarget: '01:25' },
        { key: 'finishing', title: 'STAGE 3 • FINISHING', shortName: 'Finishing', code: finCode, iconHref: '#icon-finishing', defaultTarget: '02:05' }
      ];

      var activeStageIdx = -1;
      var intermediateNode = null;
      var overallPct = 0;

      if (order.status === 'finish') {
        activeStageIdx = 3;
      } else if (order.stage === 'knitting') {
        activeStageIdx = 0;
      } else if (order.stage === 'dyeing') {
        activeStageIdx = 1;
      } else if (order.stage === 'finishing') {
        activeStageIdx = 2;
      } else if (order.stage === 'transit') {
        var firstTrolley = order.trolleyObjects[0] || {};
        var destMatch = String(firstTrolley.status || '').match(/(?:mesin|machine|to|at|of|exited)\s+([A-Z]{2,5}-[A-Z0-9]+)/i);
        var destCode = destMatch ? destMatch[1].toUpperCase() : '';

        if (destCode && /^FIN/i.test(destCode)) {
          activeStageIdx = 2;
          intermediateNode = {
            afterStageKey: 'dyeing',
            kind: 'transit',
            title: 'STORAGE TRANSIT',
            badge: 'TRANSIT',
            tone: 'warn',
            positionLabel: order.positionLabel,
            targetLabel: 'To ' + (destCode || finCode),
            trolleys: order.trolleyObjects
          };
        } else {
          activeStageIdx = 1;
          intermediateNode = {
            afterStageKey: 'knitting',
            kind: 'transit',
            title: 'STORAGE TRANSIT',
            badge: 'TRANSIT',
            tone: 'warn',
            positionLabel: order.positionLabel,
            targetLabel: 'To ' + (destCode || dyeCode),
            trolleys: order.trolleyObjects
          };
        }
      }

      var nowMs = this._getFloorNowMs();
      var startMs = this._parseIndonesianDateTimeMs(order.startedAt) || (nowMs - 180 * MIN);
      var finishMs = order.status === 'finish'
        ? (this._parseIndonesianDateTimeMs(order.lastUpdate) || nowMs)
        : nowMs;

      var activeRef = activeStageIdx >= 0 && activeStageIdx < 3
        ? machineByCode[String(stageDefs[activeStageIdx].code).toUpperCase()]
        : null;
      var activeMach = activeRef ? activeRef.machine : null;
      var isQueueOrder = order.jumpKind === 'produksi-queue';
      var qRankMatch = String(order.positionLabel || '').match(/(?:Queue|Queued|Antrian)\s*#(\d+)/i);
      var queuePos = isQueueOrder ? (qRankMatch ? parseInt(qRankMatch[1], 10) : 1) : 0;

      // Sync overall progress bar directly to machine progressPct when running in a stage
      if (order.status === 'finish') {
        overallPct = 100;
      } else if (isQueueOrder || intermediateNode) {
        overallPct = 0;
      } else if (activeMach) {
        overallPct = order.isOverTarget ? 100 : Math.max(0, Math.min(100, activeMach.progressPct || 0));
      } else {
        overallPct = Math.max(0, Math.min(100, order.progressPct || 0));
      }

      var activeElapsedMins = isQueueOrder
        ? (8 + queuePos * 6)
        : (activeMach ? Math.max(8, parseMMSS(activeMach.timerValue)) : 25);
      var activeInMs = (activeStageIdx >= 0 && order.status !== 'finish')
        ? Math.max(startMs + (activeStageIdx * 34 + 6) * MIN, nowMs - activeElapsedMins * MIN)
        : finishMs;

      var gapMs = 8 * MIN;
      var doneCount = order.status === 'finish' ? 3 : Math.max(0, activeStageIdx);
      var boundaryEndMs = order.status === 'finish'
        ? finishMs
        : (intermediateNode
          ? Math.max(startMs + 50 * MIN, nowMs - 24 * MIN)
          : Math.max(startMs + (doneCount * 28) * MIN, activeInMs - gapMs));

      var usedHistorySet = new Set(order.trolleys || []);
      var runningCursorMs = startMs + 6 * MIN;
      var prevStageOutTrolleyId = '';

      var stages = stageDefs.map(function (def, idx) {
        var ref = machineByCode[String(def.code).toUpperCase()];
        var mach = ref ? ref.machine : null;
        var targetStr = (mach && mach.targetTime) ? mach.targetTime : def.defaultTarget;
        var targetMins = Math.max(20, parseMMSS(targetStr));

        var st = {
          key: def.key,
          title: def.title,
          shortName: def.shortName,
          code: def.code,
          lineName: (ref && ref.line ? ref.line.name : lineName),
          iconHref: def.iconHref,
          operator: mach ? mach.operator : (order.operator || '-'),
          targetText: targetStr,
          targetMins: targetMins,
          progressPct: 0,
          state: 'pending',
          statusLabel: 'PENDING',
          tone: 'pending',
          queuePos: 0,
          timeIn: '-',
          timeOut: '-',
          durationText: '-',
          durationState: 'muted',
          inMs: 0,
          outMs: 0,
          inTrolleyId: '',
          outTrolleyId: '',
          trolleys: []
        };

        if (order.status === 'finish' || idx < activeStageIdx) {
          var sInMs = runningCursorMs;
          var remainingStages = doneCount - idx;
          var sliceMs = Math.floor(Math.max(24 * MIN, (boundaryEndMs - sInMs - (remainingStages - 1) * gapMs) / remainingStages));
          var maxSafeMs = Math.max(24 * MIN, (targetMins - 4) * MIN);
          var durMs = (order.status === 'finish' && idx === 2 && boundaryEndMs - sInMs <= targetMins * MIN)
            ? (boundaryEndMs - sInMs)
            : Math.min(sliceMs, maxSafeMs);
          var sOutMs = (order.status === 'finish' && idx === 2) ? finishMs : (sInMs + durMs);
          if (order.status === 'finish' && idx === 2) {
            durMs = Math.max(20 * MIN, sOutMs - sInMs);
          }
          runningCursorMs = sOutMs + gapMs;

          var exactDurMs = Math.max(0, sOutMs - sInMs);
          var exactDurMins = Math.round(exactDurMs / MIN);
          var inClock = self._formatClockOnly(sInMs);
          var outClock = self._formatClockOnly(sOutMs);
          var histTrolleys = self._buildStageHistoryTrolleys(order, def.key, activeStageIdx, resolvedLineId, usedHistorySet, outClock);
          var outId = (histTrolleys[0] && histTrolleys[0].id) || 'TR-101';
          usedHistorySet.add(outId);
          var ordNumMatch = String(order.orderId || '').match(/(\d+)/);
          var ordNumVal = ordNumMatch ? parseInt(ordNumMatch[1], 10) : 1;
          var inId = prevStageOutTrolleyId;
          if (!inId) {
            inId = (ordNumVal % 2 === 0)
              ? self._pickLineHistoryTrolleyId(resolvedLineId, ordNumVal, 0, usedHistorySet)
              : outId;
          }
          prevStageOutTrolleyId = outId;

          var stageTrolleys = histTrolleys.slice();
          if (inId && !stageTrolleys.some(function (t) { return /SLOT IN/i.test(t.slotTag || ''); })) {
            stageTrolleys.unshift({
              id: inId,
              visualColor: 'green',
              isEmpty: false,
              slotTag: 'SLOT IN',
              isHistory: true,
              timeLabel: inClock
            });
          }

          st.state = 'done';
          st.statusLabel = 'DONE';
          st.tone = 'done';
          st.progressPct = 100;
          st.inMs = sInMs;
          st.outMs = sOutMs;
          st.timeIn = self._formatDateTimeShort(sInMs);
          st.timeOut = self._formatDateTimeShort(sOutMs);
          st.durationText = self._formatDurationFromMs(exactDurMs);
          st.durationState = exactDurMins > targetMins ? 'over' : 'ok';
          st.inTrolleyId = inId;
          st.outTrolleyId = outId;
          st.trolleys = stageTrolleys;
          if (order.status === 'finish' && def.key === 'finishing') {
            st.operator = order.operator || st.operator;
          }
          return st;
        }

        if (idx === activeStageIdx && !intermediateNode) {
          var isErr = order.isOverTarget || order.tone === 'danger';

          if (isQueueOrder) {
            var qInMs = Math.max(startMs + 4 * MIN, nowMs - activeElapsedMins * MIN);
            var qDurMs = Math.max(0, nowMs - qInMs);
            var qDurMins = Math.round(qDurMs / MIN);
            st.state = 'queue';
            st.tone = 'warn';
            st.statusLabel = 'QUEUED #' + queuePos;
            st.queuePos = queuePos;
            st.progressPct = 0;
            st.inMs = qInMs;
            st.outMs = null;
            st.timeIn = self._formatDateTimeShort(qInMs);
            st.timeOut = '-';
            st.durationText = self._formatDurationFromMs(qDurMs);
            st.durationState = qDurMins > targetMins ? 'over' : 'ok';
            st.trolleys = order.trolleyObjects;
            return st;
          }

          var actInMs = activeInMs;
          var actDurMs = Math.max(0, nowMs - actInMs);
          var actDurMins = Math.round(actDurMs / MIN);
          var slotInTr = order.trolleyObjects.find(function (t) { return /SLOT IN/i.test(t.slotTag || ''); });

          st.state = isErr ? 'danger' : 'active';
          st.tone = isErr ? 'danger' : 'active';
          st.statusLabel = order.isOverTarget ? 'OVER TARGET' : 'IN PROGRESS';
          st.progressPct = overallPct;
          st.inMs = actInMs;
          st.outMs = null;
          st.timeIn = self._formatDateTimeShort(actInMs);
          st.timeOut = '-';
          st.durationText = self._formatDurationFromMs(actDurMs);
          st.durationState = (actDurMins > targetMins || order.isOverTarget) ? 'over' : 'ok';
          st.inTrolleyId = (slotInTr && slotInTr.id) || prevStageOutTrolleyId || (order.trolleys[0] || '');
          var activeTrolleys = (order.trolleyObjects || []).slice();
          if (!slotInTr && st.inTrolleyId && !activeTrolleys.some(function (t) { return /SLOT IN/i.test(t.slotTag || ''); })) {
            activeTrolleys.unshift({
              id: st.inTrolleyId,
              visualColor: 'green',
              isEmpty: false,
              slotTag: 'SLOT IN',
              isHistory: true,
              timeLabel: self._formatClockOnly(actInMs)
            });
          }
          st.trolleys = activeTrolleys;
          return st;
        }

        return st;
      });

      if (intermediateNode) {
        var tNodeInMs = Math.max(runningCursorMs, nowMs - 24 * MIN);
        var tLastDetectMs = this._parseIndonesianDateTimeMs(order.lastUpdate) || nowMs;
        var tDurMs = Math.max(0, nowMs - tNodeInMs);
        var tDurMins = Math.round(tDurMs / MIN);
        intermediateNode.inMs = tNodeInMs;
        intermediateNode.endMs = Math.min(nowMs, Math.max(tNodeInMs + 5 * MIN, tLastDetectMs));
        intermediateNode.timeIn = this._formatDateTimeShort(tNodeInMs);
        intermediateNode.timeOut = '-';
        intermediateNode.durationText = this._formatDurationFromMs(tDurMs);
        intermediateNode.durationState = tDurMins > 45 ? 'over' : 'ok';
      }

      var outputObj = {
        state: order.status === 'finish' ? 'done' : 'pending',
        statusLabel: order.status === 'finish' ? 'DONE' : 'PENDING',
        trolleysLabel: order.status === 'finish' ? order.trolleysLabel : (order.trolleys.length + (order.trolleys.length === 1 ? ' Trolley' : ' Trolleys')),
        completedAt: order.status === 'finish' ? order.lastUpdate : 'Est. complete today'
      };

      var historyLog = this._buildOrderHistoryLog(order, stages, intermediateNode, startMs, nowMs);

      return {
        order: order,
        lineName: lineName,
        overallPct: overallPct,
        stages: stages,
        intermediateNode: intermediateNode,
        output: outputObj,
        historyLog: historyLog
      };
    }

    getOrderJourney(orderId) {
      return deepClone(this._resolveOrderJourney(orderId));
    }

    _renderOrderTrolleyDockHTML(trolleys) {
      if (!trolleys || !trolleys.length) return '';
      var self = this;
      var slotRank = function (t) {
        var tag = String((t && t.slotTag) || '');
        if (/QUEUE|ANTRIAN/i.test(tag)) return 0;
        if (/SLOT IN/i.test(tag)) return 1;
        if (/SLOT OUT/i.test(tag)) return 3;
        return 2;
      };
      var ordered = trolleys.slice().sort(function (a, b) {
        return slotRank(a) - slotRank(b);
      });
      return (
        '<div class="order-trolley-dock">' +
        ordered.map(function (t) {
          var sym = self._getTrolleySymbolHref(t.visualColor || 'green', Boolean(t.isEmpty));
          var colTone = t.isHistory
            ? 'history'
            : (t.visualColor === 'red' ? 'red' : (t.visualColor === 'yellow' ? 'yellow' : 'green'));
          var subText = t.isHistory
            ? [t.slotTag || 'SLOT OUT', t.timeLabel || 'DONE'].filter(Boolean).join(' • ')
            : (escapeHtml(t.slotTag || '-') + ' • ' + t.battery + '%');
          return (
            '<div class="order-trolley-chip order-trolley-chip--' + colTone + '">' +
            '<svg class="order-trolley-svg" aria-hidden="true"><use href="' + sym + '" /></svg>' +
            '<div class="order-trolley-chip-info">' +
            '<span class="order-trolley-chip-id">' + escapeHtml(t.id) + '</span>' +
            '<span class="order-trolley-chip-slot">' + escapeHtml(subText) + '</span>' +
            '</div>' +
            '</div>'
          );
        }).join('') +
        '</div>'
      );
    }

    openOrderJourneyModal(orderId) {
      this.hideTrolleyTooltip();
      var journey = this._resolveOrderJourney(orderId);
      if (!journey) return this;
      var order = journey.order;
      var hasTransit = Boolean(journey.intermediateNode);

      if (this.dom.secondaryModalCard) {
        this.dom.secondaryModalCard.classList.remove('modal-card--wide', 'modal-card--drawer');
        this.dom.secondaryModalCard.classList.add('modal-card--kpi', 'modal-card--journey');
      }
      if (this.dom.secondaryModalEyebrow) {
        this.dom.secondaryModalEyebrow.textContent = 'ORDER PROCESS FLOW';
      }
      if (this.dom.secondaryModalTitle) {
        this.dom.secondaryModalTitle.textContent = order.orderId + ' • ' + order.material;
      }

      var statusBadgeClass = order.status === 'finish' ? 'ok' : (order.isOverTarget || order.tone === 'danger' ? 'danger' : 'warn');
      var stageProgBarClass = function (st) {
        if (st.tone === 'done') return 'ok';
        if (st.durationState === 'over' || st.tone === 'danger') return 'low';
        if (st.state === 'active') {
          if (st.key === 'dyeing') return 'purple';
          if (st.key === 'finishing') return 'warn';
          return 'sky';
        }
        return 'dim';
      };
      var progFillClass = order.status === 'finish'
        ? 'ok'
        : (order.isOverTarget || order.tone === 'danger'
          ? 'low'
          : (order.stage === 'dyeing' ? 'purple' : (order.stage === 'finishing' ? 'warn' : (order.stage === 'knitting' && journey.overallPct > 0 ? 'sky' : 'dim'))));
      var progTextClass = order.status === 'finish' ? 'text-emerald' : (order.isOverTarget || order.tone === 'danger' ? 'text-red' : 'text-amber');

      var self = this;
      var renderTimingGrid = function (tIn, tOut, durText, durState) {
        var durCls = durState === 'over' ? 'order-dur--over' : (durState === 'ok' ? 'order-dur--ok' : 'order-dur--muted');
        return (
          '<div class="order-stage-timing">' +
          '<div class="order-timing-row"><span class="order-timing-lbl">IN</span><span class="order-timing-val">' + escapeHtml(tIn || '-') + '</span></div>' +
          '<div class="order-timing-row"><span class="order-timing-lbl">OUT</span><span class="order-timing-val">' + escapeHtml(tOut || '-') + '</span></div>' +
          '<div class="order-timing-row"><span class="order-timing-lbl">DURATION</span><span class="order-timing-val ' + durCls + '">' + escapeHtml(durText || '-') + '</span></div>' +
          '</div>'
        );
      };

      var renderTransitHTML = function (node) {
        if (!node) return '';
        return (
          '<div class="order-flow-arrow" aria-hidden="true">&#10132;</div>' +
          '<article class="order-node order-node--intermediate order-node--' + escapeHtml(node.tone) + '">' +
          '<div class="order-node-head">' +
          '<span class="order-node-step">' + escapeHtml(node.title) + '</span>' +
          '<span class="order-node-pill order-node-pill--' + (node.tone === 'danger' ? 'danger' : 'warn') + '">' + escapeHtml(node.badge) + '</span>' +
          '</div>' +
          '<div class="order-node-machine">' +
          '<div class="order-node-machine-text">' +
          '<span class="order-node-code">' + escapeHtml(node.targetLabel) + '</span>' +
          '<span class="order-node-line">' + escapeHtml(node.positionLabel) + '</span>' +
          '</div>' +
          '</div>' +
          renderTimingGrid(node.timeIn, node.timeOut, node.durationText, node.durationState) +
          self._renderOrderTrolleyDockHTML(node.trolleys) +
          '</article>'
        );
      };

      var stageNodesHTML = journey.stages.map(function (st) {
        var pillCls = st.tone === 'done' ? 'ok' : (st.tone === 'danger' ? 'danger' : (st.tone === 'active' || st.tone === 'warn' ? 'warn' : 'muted'));
        var barCls = stageProgBarClass(st);
        var colorBadge = st.key === 'dyeing'
          ? '<span class="kpi-color-chip kpi-color-chip--inline"><span class="kpi-color-swatch" style="background-color: ' + escapeHtml(order.colorHex) + ';"></span>' + escapeHtml(order.colorName) + '</span>'
          : '';
        var cardHTML =
          '<div class="order-flow-arrow" aria-hidden="true">&#10132;</div>' +
          '<article class="order-node order-node--' + escapeHtml(st.tone) + '">' +
          '<div class="order-node-head">' +
          '<span class="order-node-step">' + escapeHtml(st.title) + '</span>' +
          '<span class="order-node-pill order-node-pill--' + pillCls + '">' + escapeHtml(st.statusLabel) + '</span>' +
          '</div>' +
          '<div class="order-node-machine">' +
          '<span class="kpi-table-machine-icon kpi-table-machine-icon--' + escapeHtml(st.key) + '">' +
          '<svg width="14" height="14" aria-hidden="true"><use href="' + escapeHtml(st.iconHref) + '" /></svg>' +
          '</span>' +
          '<div class="order-node-machine-text">' +
          '<div class="order-node-machine-top">' +
          '<span class="order-node-code">' + escapeHtml(st.code) + '</span>' +
          colorBadge +
          '</div>' +
          '<span class="order-node-line">' + escapeHtml(st.lineName) + ' • Op: ' + escapeHtml(st.operator) + '</span>' +
          '</div>' +
          '</div>' +
          '<div class="order-node-prog-row">' +
          '<span class="drawer-batt-track order-node-prog-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + barCls + '" style="width: ' + st.progressPct + '%;"></span></span>' +
          '<span class="drawer-batt-val">' + st.progressPct + '%</span>' +
          '</div>' +
          renderTimingGrid(st.timeIn, st.timeOut, st.durationText, st.durationState) +
          self._renderOrderTrolleyDockHTML(st.trolleys) +
          '</article>';

        if (journey.intermediateNode && journey.intermediateNode.afterStageKey === st.key) {
          return cardHTML + renderTransitHTML(journey.intermediateNode);
        }
        return cardHTML;
      }).join('');

      var historyItems = journey.historyLog || [];
      var historyHTML =
        '<section class="order-history-panel" aria-label="Order process history">' +
        '<div class="order-history-head">' +
        '<span class="order-history-title">PROCESS HISTORY</span>' +
        '<span class="order-history-count">' + historyItems.length + ' Events</span>' +
        '</div>' +
        '<div class="order-history-list">' +
        historyItems.map(function (ev, idx) {
          var tone = ev.tone || 'sky';
          var latestCls = idx === 0 ? ' order-history-row--latest order-history-row--latest-' + escapeHtml(tone) : '';
          return (
            '<div class="order-history-row' + latestCls + '">' +
            '<div class="order-history-rail" aria-hidden="true"><span class="order-history-dot order-history-dot--' + escapeHtml(tone) + '"></span></div>' +
            '<span class="order-history-time">' + escapeHtml(ev.time) + '</span>' +
            '<span class="order-history-msg order-history-msg--' + escapeHtml(tone) + '">' + escapeHtml(ev.message) + '</span>' +
            '<span class="order-history-tag order-history-tag--' + escapeHtml(tone) + '">' + escapeHtml(ev.tag) + '</span>' +
            '</div>'
          );
        }).join('') +
        '</div>' +
        '</section>';

      if (this.dom.secondaryModalBody) {
        this.dom.secondaryModalBody.innerHTML =
          '<div class="order-journey-body">' +
          '<div class="order-journey-summary">' +
          '<div class="order-sum-item"><span class="order-sum-lbl">ORDER ID</span><span class="kpi-order-pill">' + escapeHtml(order.orderId) + '</span></div>' +
          '<div class="order-sum-item"><span class="order-sum-lbl">STATUS</span><span class="kpi-status-pill kpi-status-pill--' + statusBadgeClass + '">' + escapeHtml(order.statusLabel) + '</span></div>' +
          '<div class="order-sum-item"><span class="order-sum-lbl">LINE</span><span class="drawer-meta-chip">' + escapeHtml(journey.lineName) + '</span></div>' +
          '<div class="order-sum-item"><span class="order-sum-lbl">MATERIAL</span><span class="drawer-load-chip">' + escapeHtml(order.material) + '</span></div>' +
          '<div class="order-sum-item"><span class="order-sum-lbl">COLOR</span><span class="kpi-color-chip"><span class="kpi-color-swatch" style="background-color: ' + escapeHtml(order.colorHex) + ';"></span>' + escapeHtml(order.colorName) + '</span></div>' +
          '<div class="order-sum-item"><span class="order-sum-lbl">STARTED</span><span class="drawer-mono-muted">' + escapeHtml(order.startedAt || '-') + '</span></div>' +
          '<div class="order-sum-item"><span class="order-sum-lbl">TOTAL PROGRESS</span><div class="drawer-batt-widget"><span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + progFillClass + '" style="width: ' + journey.overallPct + '%;"></span></span><span class="drawer-batt-val ' + progTextClass + '">' + journey.overallPct + '%</span></div></div>' +
          '</div>' +
          '<div class="order-flow-canvas">' +
          '<div class="order-flow-track' + (hasTransit ? ' order-flow-track--with-transit' : '') + '">' +
          '<article class="order-node order-node--endpoint order-node--done">' +
          '<div class="order-node-head"><span class="order-node-step">ORDER IN</span><span class="order-node-pill order-node-pill--ok">START</span></div>' +
          '<div class="order-node-endpoint-id">' + escapeHtml(order.orderId) + '</div>' +
          '<div class="order-node-meta">' + escapeHtml(order.material) + '</div>' +
          '<span class="kpi-color-chip kpi-color-chip--compact"><span class="kpi-color-swatch" style="background-color: ' + escapeHtml(order.colorHex) + ';"></span>' + escapeHtml(order.colorName) + '</span>' +
          '<div class="order-node-meta-row"><span class="drawer-mono-muted">' + escapeHtml(order.startedAt || '-') + '</span></div>' +
          '</article>' +
          stageNodesHTML +
          '<div class="order-flow-arrow" aria-hidden="true">&#10132;</div>' +
          '<article class="order-node order-node--endpoint order-node--' + (journey.output.state === 'done' ? 'done' : 'pending') + '">' +
          '<div class="order-node-head"><span class="order-node-step">OUTPUT</span><span class="order-node-pill order-node-pill--' + (journey.output.state === 'done' ? 'ok' : 'muted') + '">' + escapeHtml(journey.output.statusLabel) + '</span></div>' +
          '<div class="order-node-endpoint-id">' + escapeHtml(journey.output.trolleysLabel) + '</div>' +
          '<div class="order-node-meta">' + escapeHtml(journey.lineName) + '</div>' +
          '<div class="order-node-meta-row"><span class="drawer-mono-muted">' + escapeHtml(journey.output.completedAt) + '</span></div>' +
          '</article>' +
          '</div>' +
          '</div>' +
          historyHTML +
          '</div>';
      }

      var canJumpFloor = Boolean(order.status === 'proses' && (order.jumpKind || order.machineId));
      if (this.dom.secondaryModalFooter) {
        this.dom.secondaryModalFooter.innerHTML =
          '<span class="drawer-footer-count">' + historyItems.length + ' Recorded Events</span>' +
          '<div class="order-journey-footer-actions">' +
          (canJumpFloor ? '<button type="button" class="btn-action btn-action--primary" id="order-journey-jump">Locate on Floor</button>' : '') +
          '<button type="button" class="btn-action btn-action--secondary" data-secondary-close>Close</button>' +
          '</div>';

        var jumpBtn = document.getElementById('order-journey-jump');
        if (jumpBtn) {
          jumpBtn.addEventListener('click', function () {
            self._jumpToTrolleyItem(order.jumpKind, order.trolleyId, order.machineId, order.bayId);
          });
        }

        var closeBtn = this.dom.secondaryModalFooter.querySelector('[data-secondary-close]');
        if (closeBtn) {
          closeBtn.addEventListener('click', function () {
            self.closeSecondaryModal();
          });
        }
      }

      this._openSecondaryModalShell();
      this._emit('order:journey', { orderId: order.orderId, overallPct: journey.overallPct, status: order.status });
      return this;
    }

    openOrderListModal(options) {
      this.hideTrolleyTooltip();
      var opts = options || {};
      var orders = this._getAllOrders();
      var totalCount = orders.length;
      var prosesCount = orders.filter(function (o) { return o.status === 'proses'; }).length;
      var finishCount = totalCount - prosesCount;
      var prosesPct = pct(prosesCount, totalCount);
      var finishPct = pct(finishCount, totalCount);
      var filterState = opts.filter === 'proses' || opts.filter === 'finish' ? opts.filter : 'all';
      var queryState = opts.query ? String(opts.query) : '';

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.modalCard.classList.add('modal-card--kpi');
      }
      this.dom.modalEyebrow.textContent = 'TODAY ORDER';
      this.dom.modalTitle.textContent = 'Today Order (' + totalCount + ')';

      this.dom.modalBody.innerHTML =
        '<div class="kpi-modal-controls">' +
        '<div class="drawer-filter-cards" role="tablist" aria-label="Filter order status">' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--sky' + (filterState === 'all' ? ' is-active' : '') + '" data-order-filter="all" role="tab" aria-selected="' + (filterState === 'all' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label">All</span><span class="drawer-filter-pct">100%</span></div>' +
        '<div class="drawer-filter-val">' + totalCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--sky" style="width: 100%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--amber' + (filterState === 'proses' ? ' is-active' : '') + '" data-order-filter="proses" role="tab" aria-selected="' + (filterState === 'proses' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--amber"></span>In Progress</span><span class="drawer-filter-pct text-amber">' + prosesPct + '%</span></div>' +
        '<div class="drawer-filter-val text-amber">' + prosesCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--amber" style="width: ' + prosesPct + '%;"></span></div>' +
        '</button>' +
        '<button type="button" class="drawer-filter-card drawer-filter-card--emerald' + (filterState === 'finish' ? ' is-active' : '') + '" data-order-filter="finish" role="tab" aria-selected="' + (filterState === 'finish' ? 'true' : 'false') + '">' +
        '<div class="drawer-filter-top"><span class="drawer-filter-label"><span class="dot dot--emerald"></span>Done</span><span class="drawer-filter-pct text-emerald">' + finishPct + '%</span></div>' +
        '<div class="drawer-filter-val text-emerald">' + finishCount + '</div>' +
        '<div class="drawer-filter-bar"><span class="drawer-filter-fill drawer-filter-fill--emerald" style="width: ' + finishPct + '%;"></span></div>' +
        '</button>' +
        '</div>' +
        '<div class="drawer-search-wrap">' +
        '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
        '<input type="search" class="drawer-search-input" id="order-modal-search" placeholder="Search Order ID, status, stage, position, material, color, trolley..." value="' + escapeHtml(queryState) + '" aria-label="Search order" />' +
        '</div>' +
        '</div>' +
        '<div class="kpi-table-wrap">' +
        '<table class="kpi-table">' +
        '<thead>' +
        '<tr>' +
        '<th>Order ID</th>' +
        '<th>Status</th>' +
        '<th>Stage</th>' +
        '<th>Position</th>' +
        '<th>Material</th>' +
        '<th>Color</th>' +
        '<th>Trolley</th>' +
        '<th>Progress</th>' +
        '<th>Last Update</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="order-modal-tbody"></tbody>' +
        '</table>' +
        '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<span class="drawer-footer-count" id="order-drawer-count">' + totalCount + ' / ' + totalCount + ' Orders</span>' +
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';
      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      var tbody = document.getElementById('order-modal-tbody');
      var countEl = document.getElementById('order-drawer-count');
      var filterBtns = Array.prototype.slice.call(this.dom.modalBody.querySelectorAll('[data-order-filter]'));
      var searchInput = document.getElementById('order-modal-search');

      function renderRows() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = orders.filter(function (o) {
          if (filterState === 'proses' && o.status !== 'proses') return false;
          if (filterState === 'finish' && o.status !== 'finish') return false;
          if (!q) return true;
          var hay = [o.orderId, o.statusLabel, o.stageLabel, o.positionLabel, o.material, o.colorName, o.trolleysLabel, o.lastUpdate].join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        if (countEl) {
          countEl.textContent = filtered.length + ' / ' + totalCount + ' Orders';
        }

        if (!filtered.length) {
          tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="9">No orders match the current filter.</td></tr>';
          return;
        }

        tbody.innerHTML = filtered.map(function (o) {
          var rowTone = o.status === 'finish' ? 'ok' : (o.tone === 'danger' ? 'danger' : 'warn');
          var statusPill = o.status === 'finish' ? 'ok' : (o.isOverTarget ? 'danger' : 'warn');
          var progFill = o.status === 'finish' ? 'ok' : (o.isOverTarget ? 'low' : 'warn');
          var progText = o.status === 'finish' ? 'text-emerald' : (o.isOverTarget ? 'text-red' : 'text-amber');
          var rowClass = 'kpi-table-row kpi-table-row--tone-' + rowTone;

          return (
            '<tr class="' + rowClass + '" tabindex="0" data-order-journey-id="' + escapeHtml(o.orderId) + '">' +
            '<td>' +
            '<div class="kpi-id-cell">' +
            '<span class="kpi-table-order-icon kpi-table-order-icon--' + escapeHtml(o.status) + '">' +
            '<svg width="14" height="14" aria-hidden="true"><use href="#kpi-icon-order" /></svg>' +
            '</span>' +
            '<span class="kpi-order-pill">' + escapeHtml(o.orderId) + '</span>' +
            '</div>' +
            '</td>' +
            '<td><span class="kpi-status-pill kpi-status-pill--' + statusPill + '">' + escapeHtml(o.statusLabel) + '</span></td>' +
            '<td><span class="kpi-stage-pill kpi-stage-pill--' + escapeHtml(o.stage) + '">' + escapeHtml(o.stageLabel) + '</span></td>' +
            '<td class="kpi-cell-pos">' + escapeHtml(o.positionLabel) + '</td>' +
            '<td><span class="drawer-load-chip">' + escapeHtml(o.material) + '</span></td>' +
            '<td><span class="kpi-color-chip"><span class="kpi-color-swatch" style="background-color: ' + escapeHtml(o.colorHex) + ';"></span>' + escapeHtml(o.colorName) + '</span></td>' +
            '<td><span class="drawer-meta-chip">' + escapeHtml(o.trolleysLabel) + '</span></td>' +
            '<td>' +
            '<div class="drawer-batt-widget">' +
            '<span class="drawer-batt-track" aria-hidden="true"><span class="drawer-batt-fill drawer-batt-fill--' + progFill + '" style="width: ' + o.progressPct + '%;"></span></span>' +
            '<span class="drawer-batt-val ' + progText + '">' + o.progressPct + '%</span>' +
            '</div>' +
            '</td>' +
            '<td><span class="drawer-mono-muted">' + escapeHtml(o.lastUpdate) + '</span></td>' +
            '</tr>'
          );
        }).join('');
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-order-filter') || 'all';
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderRows();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          renderRows();
        });
      }

      tbody.addEventListener('click', function (e) {
        var row = e.target.closest('[data-order-journey-id]');
        if (!row) return;
        self.openOrderJourneyModal(row.getAttribute('data-order-journey-id'));
      });

      tbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var row = e.target.closest('[data-order-journey-id]');
        if (!row) return;
        e.preventDefault();
        self.openOrderJourneyModal(row.getAttribute('data-order-journey-id'));
      });

      renderRows();
      this._openModalShell();
      this._emit('order:list', { total: totalCount, proses: prosesCount, finish: finishCount });
      return this;
    }

    _syncModalScrollLock() {
      var anyOpen = (this.dom.modal && !this.dom.modal.hidden) ||
        (this.dom.secondaryModal && !this.dom.secondaryModal.hidden);
      if (anyOpen) {
        document.documentElement.classList.add('modal-open');
        document.body.classList.add('modal-open');
      } else {
        document.documentElement.classList.remove('modal-open');
        document.body.classList.remove('modal-open', 'drawer-open');
      }
    }

    _openModalShell() {
      var modal = this.dom.modal;
      if (!modal) return this;
      if (this._modalCloseTimer) {
        clearTimeout(this._modalCloseTimer);
        this._modalCloseTimer = null;
      }
      modal.classList.remove('modal-backdrop--drawer', 'is-closing');
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
      if (modal.hidden) {
        modal.classList.remove('is-open');
        modal.hidden = false;
        void modal.offsetWidth;
      }
      modal.classList.add('is-open');
      if (this.dom.modalCloseBtn) {
        this.dom.modalCloseBtn.focus();
      }
      return this;
    }

    closeDetailModal(immediate) {
      this.hideTrolleyTooltip();
      var modal = this.dom.modal;
      if (!modal) return this;

      if (this._modalCloseTimer) {
        clearTimeout(this._modalCloseTimer);
        this._modalCloseTimer = null;
      }

      var self = this;
      var card = this.dom.modalCard;
      var finishClose = function () {
        modal.hidden = true;
        modal.classList.remove('is-open', 'is-closing', 'modal-backdrop--drawer');
        self._syncModalScrollLock();
        if (card) {
          card.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--kpi', 'modal-card--journey');
        }
      };

      if (modal.hidden) {
        finishClose();
        return this;
      }

      var reduceMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
      if (immediate || reduceMotion) {
        finishClose();
        return this;
      }

      modal.classList.remove('is-open');
      modal.classList.add('is-closing');
      this._modalCloseTimer = setTimeout(function () {
        self._modalCloseTimer = null;
        finishClose();
      }, 190);
      return this;
    }

    _openSecondaryModalShell() {
      var modal = this.dom.secondaryModal;
      if (!modal) return this;
      if (this._secondaryModalCloseTimer) {
        clearTimeout(this._secondaryModalCloseTimer);
        this._secondaryModalCloseTimer = null;
      }
      modal.classList.remove('is-closing');
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
      if (modal.hidden) {
        modal.classList.remove('is-open');
        modal.hidden = false;
        void modal.offsetWidth;
      }
      modal.classList.add('is-open');
      if (this.dom.secondaryModalCloseBtn) {
        this.dom.secondaryModalCloseBtn.focus();
      }
      return this;
    }

    closeSecondaryModal(immediate) {
      this.hideTrolleyTooltip();
      var modal = this.dom.secondaryModal;
      if (!modal) return this;

      if (this._secondaryModalCloseTimer) {
        clearTimeout(this._secondaryModalCloseTimer);
        this._secondaryModalCloseTimer = null;
      }

      var self = this;
      var card = this.dom.secondaryModalCard;
      var finishClose = function () {
        modal.hidden = true;
        modal.classList.remove('is-open', 'is-closing');
        self._syncModalScrollLock();
        if (card) {
          card.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--kpi', 'modal-card--journey');
        }
      };

      if (modal.hidden) {
        finishClose();
        return this;
      }

      var reduceMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
      if (immediate || reduceMotion) {
        finishClose();
        return this;
      }

      modal.classList.remove('is-open');
      modal.classList.add('is-closing');
      this._secondaryModalCloseTimer = setTimeout(function () {
        self._secondaryModalCloseTimer = null;
        finishClose();
      }, 190);
      return this;
    }

    _resolveTrolleyVisualColor(trolleyId, baseColor, forceOverTargetOut) {
      var c = baseColor || 'empty';
      if (c === 'empty') return 'empty';
      if (c === 'red') return 'red';
      if (forceOverTargetOut) return 'yellow';
      var idUpper = trolleyId ? String(trolleyId).toUpperCase() : '';
      var meta = (idUpper && this._state.trolleyMeta) ? this._state.trolleyMeta[idUpper] : null;
      if (meta && meta.status && /en route|to slot|menuju/i.test(meta.status)) {
        return 'yellow';
      }
      return 'green';
    }

    _isTrolleyEmpty(trolleyId, fallbackLoad, explicitFlag) {
      if (typeof explicitFlag === 'boolean') return explicitFlag;
      var idUpper = trolleyId ? String(trolleyId).toUpperCase() : '';
      var meta = (idUpper && this._state.trolleyMeta) ? this._state.trolleyMeta[idUpper] : null;
      if (meta && typeof meta.isEmpty === 'boolean') return meta.isEmpty;
      var rawLoad = meta && meta.load !== undefined ? meta.load : fallbackLoad;
      if (rawLoad === null || rawLoad === undefined) return false;
      var trimmed = String(rawLoad).trim();
      return trimmed === '' || /^(kosong|empty|-|none)$/i.test(trimmed);
    }

    _getTrolleySymbolHref(color, isEmpty) {
      var suffix = isEmpty ? '-empty' : '';
      if (color === 'green') return '#trolley-green' + suffix;
      if (color === 'yellow') return '#trolley-yellow' + suffix;
      if (color === 'red') return '#trolley-red' + suffix;
      return '#trolley-ready';
    }

    _buildTrolleyMetaView(trolleyId, ctx) {
      var idUpper = String(trolleyId || '').toUpperCase();
      var metaMap = this._state.trolleyMeta || {};
      var meta = metaMap[idUpper] || {};
      var c = ctx || {};

      var numMatch = idUpper.match(/(\d+)/);
      var numericId = numMatch ? parseInt(numMatch[1], 10) : 1;
      var fallbackMajor = 100 + Math.floor(numericId / 100);
      var fallbackMinor = numericId % 100;

      var major = meta.major !== undefined ? meta.major : fallbackMajor;
      var minor = meta.minor !== undefined ? meta.minor : fallbackMinor;
      var battery = typeof meta.battery === 'number' ? meta.battery : (typeof c.battery === 'number' ? c.battery : 85);
      battery = Math.max(0, Math.min(100, Math.round(battery)));

      var status = meta.status || c.status || 'On route';
      var orderId = meta.orderId !== undefined
        ? (normalizeOrderId(meta.orderId) || '-')
        : (normalizeOrderId(c.orderId) || '-');
      var load = meta.load || c.load || 'Empty';
      var lastDetect = (meta.lastDetect !== undefined && meta.lastDetect !== '')
        ? String(meta.lastDetect)
        : (c.lastDetect ? String(c.lastDetect) : '11 Dec 2026 • 18:48:10');
      var tone = meta.tone || '';

      if (!tone) {
        if (c.visualColor === 'red') tone = 'danger';
        else if (c.visualColor === 'yellow') tone = 'warn';
        else tone = 'ok';
      }

      if (battery <= 20 || /wrong|mismatch|error|anomaly|missing|overdue|replace|offline|alert|depleted|dead|check|critical|out of zone|salah|anomali|ganti|habis|perlu cek|keluar zona/i.test(status)) {
        tone = 'danger';
      } else if (tone === 'ok' && (battery <= 49 || /en route|exited|lost|menuju|keluar dari|hilang/i.test(status))) {
        tone = 'warn';
      }

      return {
        id: idUpper,
        orderId: orderId,
        major: major,
        minor: minor,
        battery: battery,
        status: status,
        tone: tone,
        load: load,
        lastDetect: lastDetect
      };
    }

    _getAllTrolleys() {
      var self = this;
      var list = [];
      var seenIds = new Set();

      // Category Used/Unused determined by Order ID presence across Produksi, Storage, Missing
      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          var inOnline = !(m.trolleyIn && m.trolleyIn.sensorOnline === false);
          var outOnline = !(m.trolleyOut && m.trolleyOut.sensorOnline === false);

          if (inOnline && m.trolleyIn && m.trolleyIn.id) {
            var inIdUpper = String(m.trolleyIn.id).toUpperCase();
            if (!seenIds.has(inIdUpper)) {
              seenIds.add(inIdUpper);
              var inColor = self._resolveTrolleyVisualColor(inIdUpper, m.trolleyIn.color || '', false);
              var inCode = m.code || m.id;
              var inStatus = inColor === 'red'
                ? 'Wrong slot at ' + inCode + ' Slot IN'
                : 'In Slot IN of ' + inCode;
              var inMeta = self._buildTrolleyMetaView(inIdUpper, {
                visualColor: inColor,
                orderId: m.orderId || m.metricValue || '',
                status: inStatus,
                load: m.material || m.batch || 'Production Load'
              });
              var inIsEmpty = self._isTrolleyEmpty(inIdUpper, inMeta.load, m.trolleyIn.isEmpty);
              var inHasOrder = Boolean(normalizeOrderId(inMeta.orderId));
              list.push(Object.assign(inMeta, {
                visualColor: inColor,
                isEmpty: inIsEmpty,
                category: inHasOrder ? 'used' : 'unused',
                categoryLabel: inHasOrder ? 'USED' : 'UNUSED',
                isMissing: false,
                jumpKind: 'produksi-slot',
                machineId: m.id,
                positionLabel: line.name + ' • ' + m.code + ' (TROLLEY IN)'
              }));
            }
          }

          if (inOnline) {
            self._getQueueItems(m).forEach(function (q, idx) {
              if (!q || !q.id) return;
              var qIdUpper = String(q.id).toUpperCase();
              if (seenIds.has(qIdUpper)) return;
              seenIds.add(qIdUpper);
              var qColor = self._resolveTrolleyVisualColor(qIdUpper, q.color || 'green', false);
              var qCode = m.code || m.id;
              var qStatus = qColor === 'red'
                ? 'Wrong queue at ' + qCode
                : 'Queued at ' + qCode;
              var qLoad = [q.material, q.batch && q.batch !== '-' ? '(' + q.batch + ')' : ''].filter(Boolean).join(' ');
              var qMeta = self._buildTrolleyMetaView(qIdUpper, {
                battery: q.battery,
                visualColor: qColor,
                orderId: q.orderId || q.batch || '',
                status: qStatus,
                load: qLoad
              });
              var qIsEmpty = self._isTrolleyEmpty(qIdUpper, qMeta.load, q.isEmpty);
              var qHasOrder = Boolean(normalizeOrderId(qMeta.orderId));
              list.push(Object.assign(qMeta, {
                visualColor: qColor,
                isEmpty: qIsEmpty,
                category: qHasOrder ? 'used' : 'unused',
                categoryLabel: qHasOrder ? 'USED' : 'UNUSED',
                isMissing: false,
                jumpKind: 'produksi-queue',
                machineId: m.id,
                positionLabel: line.name + ' • ' + m.code + ' (Queue #' + (idx + 1) + ')'
              }));
            });
          }

          if (outOnline && m.trolleyOut && m.trolleyOut.id) {
            var outIdUpper = String(m.trolleyOut.id).toUpperCase();
            if (!seenIds.has(outIdUpper)) {
              seenIds.add(outIdUpper);
              var outOverTarget = self._isOverTarget(m);
              var outColor = self._resolveTrolleyVisualColor(outIdUpper, m.trolleyOut.color || '', outOverTarget);
              var outCode = m.code || m.id;
              var outStatus = outColor === 'red'
                ? 'Wrong route at ' + outCode + ' Slot OUT'
                : 'In Slot OUT of ' + outCode;
              var outMeta = self._buildTrolleyMetaView(outIdUpper, {
                visualColor: outColor,
                orderId: m.orderId || m.metricValue || '',
                status: outStatus,
                load: m.material || m.batch || 'Production Load'
              });
              if (outOverTarget && outMeta.tone === 'ok') {
                outMeta.tone = 'warn';
              }
              var outIsEmpty = self._isTrolleyEmpty(outIdUpper, outMeta.load, m.trolleyOut.isEmpty);
              var outHasOrder = Boolean(normalizeOrderId(outMeta.orderId));
              list.push(Object.assign(outMeta, {
                visualColor: outColor,
                isEmpty: outIsEmpty,
                category: outHasOrder ? 'used' : 'unused',
                categoryLabel: outHasOrder ? 'USED' : 'UNUSED',
                isMissing: false,
                jumpKind: 'produksi-slot',
                machineId: m.id,
                positionLabel: line.name + ' • ' + m.code + ' (TROLLEY OUT)'
              }));
            }
          }
        });
      });

      var missingIds = new Set();
      (this._state.missingTrolleys || []).forEach(function (miss) {
        if (miss && miss.id) missingIds.add(miss.id.toUpperCase());
      });

      (this._state.storageAreas || []).forEach(function (area) {
        (area.bays || []).forEach(function (bay) {
          if (bay.state === 'empty' || !bay.trolleyId) return;
          var idUpper = bay.trolleyId.toUpperCase();
          if (missingIds.has(idUpper) || seenIds.has(idUpper)) return;
          seenIds.add(idUpper);

          var bColor = bay.state === 'alert' ? 'red' : (bay.state === 'transit' ? 'yellow' : 'green');
          var bVisual = self._resolveTrolleyVisualColor(idUpper, bColor, false);
          var bStatus = bay.footLabel === 'Status' && bay.footValue
            ? (bay.state === 'ready' ? 'Ready for use' : bay.footValue)
            : (bay.state === 'transit' ? 'En route to Slot IN' : 'Ready for use');
          var bLoad = bay.footLabel === 'Batch' && bay.footValue ? bay.footValue : 'Empty';
          var bMeta = self._buildTrolleyMetaView(idUpper, {
            battery: bay.battery,
            visualColor: bVisual,
            orderId: bay.orderId || '',
            status: bStatus,
            load: bLoad
          });
          var bIsEmpty = self._isTrolleyEmpty(idUpper, bMeta.load, bay.isEmpty);
          var bHasOrder = Boolean(normalizeOrderId(bMeta.orderId));
          list.push(Object.assign(bMeta, {
            visualColor: bVisual,
            isEmpty: bIsEmpty,
            category: bHasOrder ? 'used' : 'unused',
            categoryLabel: bHasOrder ? 'USED' : 'UNUSED',
            isMissing: false,
            jumpKind: 'storage',
            bayId: bay.id,
            positionLabel: area.name + ' • BAY ' + bay.code
          }));
        });
      });

      (this._state.missingTrolleys || []).forEach(function (miss) {
        if (!miss || !miss.id) return;
        var idUpper = miss.id.toUpperCase();
        if (seenIds.has(idUpper)) return;
        seenIds.add(idUpper);

        var mColor = (miss.severity === 'warning' && miss.trolleyVisual !== 'red') ? 'yellow' : 'red';
        var missLastDetect = '';
        if (miss.lastSeenTitle) {
          missLastDetect = miss.lastSeenMode === 'clock'
            ? ('11 Dec 2026 • ' + miss.lastSeenTitle)
            : miss.lastSeenTitle;
        }
        var mMeta = self._buildTrolleyMetaView(idUpper, {
          battery: miss.batteryPct,
          visualColor: mColor,
          orderId: miss.orderId || '',
          status: miss.pillText || 'Trolley missing',
          load: miss.batchTitle || 'Unknown',
          lastDetect: missLastDetect
        });
        var mIsEmpty = self._isTrolleyEmpty(idUpper, mMeta.load, !miss.isLoaded);
        var mHasOrder = Boolean(normalizeOrderId(mMeta.orderId));
        list.push(Object.assign(mMeta, {
          visualColor: mColor,
          isEmpty: mIsEmpty,
          category: mHasOrder ? 'used' : 'unused',
          categoryLabel: mHasOrder ? 'USED' : 'UNUSED',
          isMissing: true,
          jumpKind: 'missing',
          positionLabel: 'MISSING • ' + (miss.lastPositionTitle || '-')
        }));
      });

      return list;
    }

    _resolveTrolleyTooltipData(anchorEl) {
      var trolleyId = (anchorEl.getAttribute('data-tooltip-trolley') || '').toUpperCase();
      var source = anchorEl.getAttribute('data-tooltip-source') || '';
      var ctx = { visualColor: '', battery: null, orderId: '', status: '', load: '', lastDetect: '' };

      if (source === 'queue') {
        var mId = anchorEl.getAttribute('data-tooltip-machine');
        var machine = this._findMachine(mId);
        if (machine && machine.trolleyIn && Array.isArray(machine.trolleyIn.queueItems)) {
          var qItem = machine.trolleyIn.queueItems.find(function (q) {
            return q.id && String(q.id).toUpperCase() === trolleyId;
          });
          if (qItem) {
            ctx.visualColor = qItem.color || '';
            if (typeof qItem.battery === 'number') ctx.battery = qItem.battery;
            ctx.orderId = qItem.orderId || qItem.batch || '';
            var qCode = machine.code || machine.id;
            ctx.status = ctx.visualColor === 'red'
              ? 'Wrong queue at ' + qCode
              : 'Queued at ' + qCode;
            ctx.load = [qItem.material, qItem.batch && qItem.batch !== '-' ? '(' + qItem.batch + ')' : ''].filter(Boolean).join(' ');
          }
        }
      } else if (source === 'storage') {
        var bayId = anchorEl.getAttribute('data-tooltip-bay');
        var bay = this._findBay(null, bayId);
        if (bay) {
          ctx.visualColor = bay.state === 'alert' ? 'red' : (bay.state === 'transit' ? 'yellow' : 'green');
          if (typeof bay.battery === 'number') ctx.battery = bay.battery;
          ctx.orderId = bay.orderId || '';
          ctx.status = bay.footLabel === 'Status' && bay.footValue
            ? (bay.state === 'ready' ? 'Ready for use' : bay.footValue)
            : (bay.state === 'transit' ? 'En route to Slot IN' : 'Ready for use');
          ctx.load = bay.footLabel === 'Batch' && bay.footValue ? bay.footValue : 'Empty';
        }
      } else if (source === 'missing') {
        var miss = (this._state.missingTrolleys || []).find(function (m) {
          return m.id && String(m.id).toUpperCase() === trolleyId;
        });
        if (miss) {
          ctx.visualColor = (miss.severity === 'warning' && miss.trolleyVisual !== 'red') ? 'yellow' : 'red';
          if (typeof miss.batteryPct === 'number') ctx.battery = miss.batteryPct;
          ctx.orderId = miss.orderId || '';
          ctx.status = miss.pillText || 'Trolley missing';
          ctx.load = miss.batchTitle || 'Unknown';
          if (miss.lastSeenTitle) {
            ctx.lastDetect = miss.lastSeenMode === 'clock'
              ? ('11 Dec 2026 • ' + miss.lastSeenTitle)
              : miss.lastSeenTitle;
          }
        }
      } else if (source.indexOf('produksi-') === 0) {
        var prodMachineId = anchorEl.getAttribute('data-tooltip-machine');
        var prodMachine = this._findMachine(prodMachineId);
        var slotObj = prodMachine ? (source === 'produksi-out' ? prodMachine.trolleyOut : prodMachine.trolleyIn) : null;
        var isOverTargetOut = source === 'produksi-out' && prodMachine && this._isOverTarget(prodMachine);
        ctx.visualColor = this._resolveTrolleyVisualColor(trolleyId, (slotObj && slotObj.color) || '', isOverTargetOut);
        var pCode = prodMachine ? (prodMachine.code || prodMachine.id) : '-';
        if (ctx.visualColor === 'red') {
          ctx.status = source === 'produksi-out'
            ? 'Wrong route at ' + pCode + ' Slot OUT'
            : 'Wrong slot at ' + pCode + ' Slot IN';
        } else {
          ctx.status = source === 'produksi-out'
            ? 'In Slot OUT of ' + pCode
            : 'In Slot IN of ' + pCode;
        }
        if (prodMachine) {
          ctx.orderId = prodMachine.orderId || prodMachine.metricValue || '';
          ctx.load = prodMachine.material || prodMachine.batch || 'Production Load';
        }
        var builtProd = this._buildTrolleyMetaView(trolleyId, ctx);
        if (isOverTargetOut && builtProd.tone === 'ok') {
          builtProd.tone = 'warn';
        }
        return builtProd;
      }

      return this._buildTrolleyMetaView(trolleyId, ctx);
    }

    _resolveHoverTarget(el) {
      if (!el || !el.closest) return null;
      if (el.closest('[data-queue-machine]')) return null;
      var trolleyAnchor = el.closest('[data-tooltip-trolley]');
      if (trolleyAnchor) {
        return { kind: 'trolley', el: trolleyAnchor };
      }
      var sensorAnchor = el.closest('[data-tooltip-sensor-machine]');
      if (sensorAnchor) {
        return { kind: 'sensor', el: sensorAnchor };
      }
      return null;
    }

    _buildSensorRecord(line, machine, slotType) {
      var mId = machine ? machine.id : '';
      var normalizedSlot = slotType === 'out' ? 'out' : 'in';
      var key = mId + ':' + normalizedSlot;
      var sensorMap = this._state.sensorMeta || {};
      var meta = sensorMap[key] || {};

      var slotObj = machine ? (normalizedSlot === 'out' ? machine.trolleyOut : machine.trolleyIn) : null;
      var online = typeof meta.online === 'boolean'
        ? meta.online
        : !(slotObj && slotObj.sensorOnline === false);

      var hash = 2166136261;
      for (var i = 0; i < key.length; i++) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      var fallbackId = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
      var numMatch = mId.match(/\d+/g);
      var tailNum = numMatch ? (parseInt(numMatch.join(''), 10) * 2 + (normalizedSlot === 'out' ? 2 : 1)) : 150;
      var fallbackIp = '192.168.10.' + (100 + (tailNum % 140));

      var rawConn = meta.connection ? String(meta.connection).toUpperCase() : '';
      var connection = rawConn === 'WIFI' ? 'WIFI' : 'ETHERNET';

      var lineName = (line && line.name) ? line.name : '-';
      var machineCode = (machine && machine.code) ? machine.code : mId;
      var slotLabel = normalizedSlot === 'out' ? 'TROLLEY OUT' : 'TROLLEY IN';

      return {
        machineId: mId,
        lineId: line ? line.id : '',
        lineName: lineName,
        machineCode: machineCode,
        machineName: (machine && machine.name) ? machine.name : '',
        slotType: normalizedSlot,
        slotLabel: slotLabel,
        positionLabel: lineName + ' • ' + machineCode + ' (' + slotLabel + ')',
        sensorId: meta.sensorId || fallbackId,
        model: meta.model || 'AR27',
        connection: connection,
        ip: meta.ip || fallbackIp,
        firmware: meta.firmware || 'v2.4.8',
        lastConnected: meta.lastConnected || (online ? '11 Dec 2026 • 18:48:10' : '11 Dec 2026 • 16:00:00'),
        online: online
      };
    }

    _getAllSensors() {
      var self = this;
      var list = [];
      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (machine) {
          list.push(self._buildSensorRecord(line, machine, 'in'));
          list.push(self._buildSensorRecord(line, machine, 'out'));
        });
      });
      return list;
    }

    _resolveSensorTooltipData(anchorEl) {
      var machineId = anchorEl.getAttribute('data-tooltip-sensor-machine') || '';
      var slotType = (anchorEl.getAttribute('data-tooltip-sensor-slot') || 'in').toLowerCase() === 'out' ? 'out' : 'in';
      var foundLine = null;
      var foundMachine = null;
      var lines = this._state.lines || [];
      for (var i = 0; i < lines.length; i++) {
        var m = (lines[i].machines || []).find(function (item) { return item.id === machineId; });
        if (m) {
          foundLine = lines[i];
          foundMachine = m;
          break;
        }
      }
      return this._buildSensorRecord(foundLine, foundMachine || { id: machineId }, slotType);
    }

    _positionTooltip(anchorEl, kind) {
      var tip = this.dom.tooltip;
      if (!tip || !anchorEl) return;

      var targetEl = anchorEl;
      if (kind === 'sensor') {
        targetEl = anchorEl.querySelector('.slot-box') || anchorEl;
      } else {
        targetEl = anchorEl.classList.contains('trolley-graphic')
          ? anchorEl
          : ((anchorEl.closest('.slot-box') ? anchorEl.closest('.slot-box').querySelector('.trolley-graphic') : null) ||
            anchorEl.querySelector('.trolley-graphic') ||
            anchorEl);
      }

      var rect = targetEl.getBoundingClientRect();
      var tipW = tip.offsetWidth || 276;
      var tipH = tip.offsetHeight || 136;
      var pad = 10;
      var gap = 8;

      var placement = 'top';
      var top = rect.top - tipH - gap;
      if (top < pad) {
        placement = 'bottom';
        top = rect.bottom + gap;
      }
      top = Math.max(pad, Math.min(window.innerHeight - tipH - pad, top));

      var targetCenterX = rect.left + rect.width / 2;
      var left = targetCenterX - tipW / 2;
      left = Math.max(pad, Math.min(window.innerWidth - tipW - pad, left));

      var arrowX = Math.max(16, Math.min(tipW - 16, targetCenterX - left));
      tip.style.setProperty('--tooltip-arrow-x', Math.round(arrowX) + 'px');
      tip.classList.toggle('trolley-tooltip--top', placement === 'top');
      tip.classList.toggle('trolley-tooltip--bottom', placement === 'bottom');

      tip.style.left = Math.round(left) + 'px';
      tip.style.top = Math.round(top) + 'px';
    }

    showTrolleyTooltip(anchorEl) {
      var tip = this.dom.tooltip;
      if (!tip || !anchorEl) return;
      var info = this._resolveTrolleyTooltipData(anchorEl);
      if (!info.id) return;

      var battClass = info.battery <= 20 ? 'low' : (info.battery <= 49 ? 'warn' : 'ok');
      var tone = info.tone || 'ok';
      var toneLabel = tone === 'danger' ? 'ERROR' : (tone === 'warn' ? 'WARNING' : 'NORMAL');

      tip.innerHTML =
        '<div class="tooltip-head">' +
        '<div class="tooltip-id-wrap">' +
        '<span class="tooltip-dot tooltip-dot--' + tone + '"></span>' +
        '<span class="tooltip-id">' + escapeHtml(info.id) + '</span>' +
        '</div>' +
        '<span class="tooltip-badge tooltip-badge--' + tone + '">' + toneLabel + '</span>' +
        '</div>' +
        '<div class="tooltip-rows">' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Major / Minor</span>' +
        '<span class="tooltip-val tooltip-val--mono">' + escapeHtml(info.major) + ' / ' + escapeHtml(info.minor) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Remaining Battery</span>' +
        '<span class="tooltip-batt-wrap">' +
        '<span class="tooltip-batt-bar"><span class="tooltip-batt-fill tooltip-batt-fill--' + battClass + '" style="width:' + info.battery + '%;"></span></span>' +
        '<span class="tooltip-batt-pct tooltip-batt-pct--' + battClass + '">' + info.battery + '%</span>' +
        '</span>' +
        '</div>' +
        '<div class="tooltip-row tooltip-row--status">' +
        '<span class="tooltip-label">Status</span>' +
        '<span class="tooltip-val tooltip-val--wrap tooltip-val--' + tone + '">' + escapeHtml(info.status) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Order ID</span>' +
        '<span class="tooltip-val tooltip-val--mono">' + escapeHtml(info.orderId || '-') + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Load</span>' +
        '<span class="tooltip-val">' + escapeHtml(info.load) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Last Detect</span>' +
        '<span class="tooltip-val tooltip-val--time">' + escapeHtml(info.lastDetect || '-') + '</span>' +
        '</div>' +
        '</div>';

      tip.hidden = false;
      this._activeTooltipAnchor = anchorEl;
      this._activeTooltipKind = 'trolley';
      this._positionTooltip(anchorEl, 'trolley');
      tip.classList.add('is-visible');
    }

    showSensorTooltip(anchorEl) {
      var tip = this.dom.tooltip;
      if (!tip || !anchorEl) return;
      var info = this._resolveSensorTooltipData(anchorEl);
      var tone = info.online ? 'ok' : 'danger';
      var badgeLabel = info.online ? 'ONLINE' : 'OFFLINE';

      tip.innerHTML =
        '<div class="tooltip-head">' +
        '<div class="tooltip-id-wrap">' +
        '<span class="tooltip-dot tooltip-dot--' + tone + '"></span>' +
        '<span class="tooltip-id">' + escapeHtml(info.sensorId) + '</span>' +
        '</div>' +
        '<span class="tooltip-badge tooltip-badge--' + tone + '">' + badgeLabel + '</span>' +
        '</div>' +
        '<div class="tooltip-rows">' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Sensor ID</span>' +
        '<span class="tooltip-val tooltip-val--mono">' + escapeHtml(info.sensorId) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Model</span>' +
        '<span class="tooltip-val">' + escapeHtml(info.model) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Connection</span>' +
        '<span class="tooltip-val">' + escapeHtml(info.connection) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">IP</span>' +
        '<span class="tooltip-val tooltip-val--mono">' + escapeHtml(info.ip) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Firmware</span>' +
        '<span class="tooltip-val tooltip-val--mono">' + escapeHtml(info.firmware) + '</span>' +
        '</div>' +
        '<div class="tooltip-row">' +
        '<span class="tooltip-label">Last Connected</span>' +
        '<span class="tooltip-val tooltip-val--time">' + escapeHtml(info.lastConnected) + '</span>' +
        '</div>' +
        '</div>';

      tip.hidden = false;
      this._activeTooltipAnchor = anchorEl;
      this._activeTooltipKind = 'sensor';
      this._positionTooltip(anchorEl, 'sensor');
      tip.classList.add('is-visible');
    }

    hideTrolleyTooltip() {
      var tip = this.dom.tooltip;
      this._activeTooltipAnchor = null;
      this._activeTooltipKind = null;
      if (!tip) return;
      tip.classList.remove('is-visible', 'trolley-tooltip--top', 'trolley-tooltip--bottom');
      tip.hidden = true;
    }

    showToast(message) {
      if (!this.dom.toastRegion) return;
      var el = document.createElement('div');
      el.className = 'toast-item';
      el.textContent = message;
      this.dom.toastRegion.appendChild(el);
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 3200);
    }

    /* ------------------------------------------------------------------
       INTERNAL LOOKUPS & PARTIAL UPDATES
       ------------------------------------------------------------------ */

    _findMachine(machineId) {
      for (var i = 0; i < this._state.lines.length; i++) {
        var m = this._state.lines[i].machines.find(function (item) { return item.id === machineId; });
        if (m) return m;
      }
      return null;
    }

    _findBay(areaId, bayIdOrCode) {
      for (var i = 0; i < this._state.storageAreas.length; i++) {
        var area = this._state.storageAreas[i];
        if (areaId && area.id !== areaId) continue;
        var bay = area.bays.find(function (b) { return b.id === bayIdOrCode || b.code === bayIdOrCode; });
        if (bay) return bay;
      }
      return null;
    }

    _isMachineInactive(machine) {
      if (!machine) return false;
      var st = String(machine.status || machine.state || '').toLowerCase();
      if (st === 'inactive' || machine.inactive === true || machine.isInactive === true) return true;
      if (machine.led === 'gray' || machine.statusTone === 'gray') return true;
      return /\b(inactive|non[-\s]?aktif|off|mati|maintenance|shutdown)\b/i.test(String(machine.statusText || ''));
    }

    _isMachineStandby(machine) {
      if (!machine || this._isMachineInactive(machine)) return false;
      var st = String(machine.status || machine.state || '').toLowerCase();
      if (st === 'standby' || machine.standby === true) return true;
      if (machine.led === 'amber' || machine.statusTone === 'amber') return true;
      return /\b(standby|idle|loading|persiapan|menunggu)\b/i.test(String(machine.statusText || ''));
    }

    _isOverTarget(machine) {
      if (!machine || this._isMachineInactive(machine) || this._isMachineStandby(machine)) return false;
      var target = parseMMSS(machine.targetTime);
      var cur = parseMMSS(machine.timerValue);
      return target > 0 && cur > target;
    }

    _resolveMachineVisualState(machine) {
      if (!machine || this._isMachineInactive(machine)) return 'inactive';
      var st = String(machine.status || machine.state || '').toLowerCase();
      if (this._isOverTarget(machine) ||
        st === 'error' ||
        st === 'overtime' ||
        machine.error === true ||
        machine.led === 'red' ||
        machine.statusTone === 'red' ||
        /\b(error|eror|overtime|over\s*target|alarm|fault|trip|macet|gangguan)\b/i.test(String(machine.statusText || ''))) {
        return 'error';
      }
      if (this._isMachineStandby(machine)) return 'standby';
      return 'running';
    }

    _patchTimersInDOM() {
      var self = this;
      this._state.lines.forEach(function (line) {
        line.machines.forEach(function (m) {
          var timerEl = document.getElementById(m.id + '-TIMER');
          var timerBoxEl = document.getElementById(m.id + '-TIMER-BOX');
          var barEl = document.getElementById(m.id + '-PROGRESS');
          var cardEl = document.querySelector('[data-machine-id="' + CSS.escape(m.id) + '"]');
          var visualState = self._resolveMachineVisualState(m);
          var isInactive = visualState === 'inactive';
          var isStandby = visualState === 'standby';
          var isError = visualState === 'error';
          var overTarget = self._isOverTarget(m);
          if (timerEl) {
            timerEl.textContent = m.timerValue;
            timerEl.classList.toggle('metric-time--overtarget', overTarget);
          }
          if (timerBoxEl) {
            timerBoxEl.classList.toggle('metric-box--overtarget', overTarget);
          }
          if (cardEl) {
            cardEl.setAttribute('data-machine-state', visualState);
            cardEl.classList.toggle('machine-card--inactive', isInactive);
            cardEl.classList.toggle('machine-card--standby', isStandby);
            cardEl.classList.toggle('machine-card--running', visualState === 'running');
            cardEl.classList.toggle('machine-card--overtarget', isError);
            cardEl.classList.toggle('machine-card--error', isError);
            var ledEl = cardEl.querySelector('.machine-led');
            if (ledEl) {
              ledEl.classList.remove('machine-led--green', 'machine-led--amber', 'machine-led--red', 'machine-led--gray');
              ledEl.classList.add('machine-led--' + (isInactive ? 'gray' : (isError ? 'red' : (isStandby ? 'amber' : 'green'))));
            }
          }
          if (barEl) {
            var widthPct = isInactive ? 0 : (overTarget ? 100 : Math.max(0, Math.min(100, m.progressPct || 0)));
            barEl.style.width = widthPct + '%';
            barEl.classList.toggle('machine-progress-fill--overtarget', overTarget);
          }
          if (m.trolleyOut && m.trolleyOut.sensorOnline !== false && m.trolleyOut.id) {
            var outSlot = document.querySelector('[data-tooltip-sensor-machine="' + CSS.escape(m.id) + '"][data-tooltip-sensor-slot="out"]');
            if (outSlot) {
              var effectiveOutColor = self._resolveTrolleyVisualColor(m.trolleyOut.id, m.trolleyOut.color || 'green', overTarget);
              var isOutEmpty = self._isTrolleyEmpty(m.trolleyOut.id, m.trolleyOut.load, m.trolleyOut.isEmpty);
              var useEl = outSlot.querySelector('.trolley-svg use');
              var pillEl = outSlot.querySelector('.trolley-id-pill');
              var sym = self._getTrolleySymbolHref(effectiveOutColor, isOutEmpty);
              if (useEl && useEl.getAttribute('href') !== sym) {
                useEl.setAttribute('href', sym);
              }
              if (pillEl) {
                pillEl.classList.remove('trolley-id-pill--green', 'trolley-id-pill--yellow', 'trolley-id-pill--red');
                pillEl.classList.add('trolley-id-pill--' + (effectiveOutColor === 'red' ? 'red' : (effectiveOutColor === 'yellow' ? 'yellow' : 'green')));
              }
            }
          }
        });
      });
    }

    _levenshteinDistance(a, b) {
      var m = a.length;
      var n = b.length;
      if (m === 0) return n;
      if (n === 0) return m;
      var prev = [];
      for (var j = 0; j <= n; j++) prev[j] = j;
      for (var i = 1; i <= m; i++) {
        var cur = [i];
        var ca = a.charAt(i - 1);
        for (var k = 1; k <= n; k++) {
          var cost = ca === b.charAt(k - 1) ? 0 : 1;
          cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + cost);
        }
        prev = cur;
      }
      return prev[n];
    }

    _collectSearchCandidates() {
      var self = this;
      var map = {};
      var stageLabels = { knitting: 'Knitting', dyeing: 'Dyeing', finishing: 'Finishing' };

      var addCandidate = function (value, badge, badgeTone, sub, tab, categoryTerms) {
        var valStr = value !== null && value !== undefined ? String(value).trim() : '';
        if (!valStr || valStr === '-') return;
        var key = valStr.toUpperCase();
        var terms = (categoryTerms || []).map(function (t) { return String(t).toUpperCase(); }).filter(Boolean);
        var visibleSubUpper = String(sub || '').toUpperCase();
        if (map[key]) {
          terms.forEach(function (t) {
            if (map[key].categoryTerms.indexOf(t) === -1) {
              map[key].categoryTerms.push(t);
            }
          });
          return;
        }
        map[key] = {
          value: valStr,
          badge: badge,
          badgeTone: badgeTone,
          sub: sub || '',
          tab: tab || 'produksi',
          categoryTerms: terms,
          visibleSubUpper: visibleSubUpper
        };
      };

      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          var mCode = m.code || m.id;
          var stLabel = stageLabels[m.stage] || m.stage || '';
          addCandidate(mCode, 'Machine', 'machine', line.name + (stLabel ? ' • ' + stLabel : ''), 'produksi', ['MESIN', 'MACHINE']);

          var ord = normalizeOrderId(m.orderId || m.metricValue);
          if (ord) {
            addCandidate(ord, 'Order', 'order', mCode + ' • ' + line.name, 'produksi', ['ORDER', 'ORDER ID']);
          }

          var inOnline = !(m.trolleyIn && m.trolleyIn.sensorOnline === false);
          var outOnline = !(m.trolleyOut && m.trolleyOut.sensorOnline === false);
          if (inOnline && m.trolleyIn && m.trolleyIn.id) {
            var inId = String(m.trolleyIn.id).toUpperCase();
            addCandidate(inId, 'Trolley', 'trolley', 'Slot IN ' + mCode + ' • ' + line.name, 'produksi', ['TROLI', 'TROLLEY']);
          }
          if (outOnline && m.trolleyOut && m.trolleyOut.id) {
            var outId = String(m.trolleyOut.id).toUpperCase();
            addCandidate(outId, 'Trolley', 'trolley', 'Slot OUT ' + mCode + ' • ' + line.name, 'produksi', ['TROLI', 'TROLLEY']);
          }
          if (inOnline) {
            self._getQueueItems(m).forEach(function (q) {
              if (!q || !q.id) return;
              var qId = String(q.id).toUpperCase();
              var qOrd = normalizeOrderId(q.orderId) || normalizeOrderId(q.batch);
              addCandidate(qId, 'Queue', 'queue', 'Queue ' + mCode + ' • ' + line.name, 'produksi', ['QUEUE', 'ANTRIAN', 'TROLI', 'TROLLEY']);
              if (qOrd) {
                addCandidate(qOrd, 'Order', 'order', qId + ' • Queue ' + mCode, 'produksi', ['ORDER', 'ORDER ID']);
              }
            });
          }
        });
      });

      (this._state.storageAreas || []).forEach(function (area) {
        (area.bays || []).forEach(function (bay) {
          if (bay.trolleyId) {
            var bTrId = String(bay.trolleyId).toUpperCase();
            addCandidate(bTrId, 'Trolley', 'trolley', area.name + ' • Bay ' + bay.code, 'storage', ['TROLI', 'TROLLEY']);
          }
          if (bay.code) {
            addCandidate(bay.code, 'Bay', 'bay', area.name + ' • ' + (bay.trolleyId || 'Empty'), 'storage', ['BAY', 'STORAGE']);
          }
          var bayOrd = normalizeOrderId(bay.orderId);
          if (bayOrd) {
            addCandidate(bayOrd, 'Order', 'order', area.name + ' • Bay ' + bay.code, 'storage', ['ORDER', 'ORDER ID']);
          }
        });
      });

      (this._state.missingTrolleys || []).forEach(function (item) {
        if (!item || !item.id) return;
        var mId = String(item.id).toUpperCase();
        addCandidate(mId, 'Missing', 'missing', 'Missing • ' + (item.lastPositionTitle || '-'), 'missing', ['MISSING', 'TROLI', 'TROLLEY']);
      });

      return Object.keys(map).map(function (k) { return map[k]; });
    }

    _scoreSearchCandidate(cand, qUpper, qCompact, activeTab) {
      var vUpper = cand.value.toUpperCase();
      var vCompact = vUpper.replace(/[^A-Z0-9]/g, '');
      var score = 0;

      if (vUpper === qUpper || (qCompact && vCompact === qCompact)) {
        score = 1000;
      } else if (vUpper.indexOf(qUpper) === 0 || (qCompact && vCompact.indexOf(qCompact) === 0)) {
        score = 850 - Math.min(40, Math.abs(vUpper.length - qUpper.length));
      } else {
        var subIdx = vUpper.indexOf(qUpper);
        var compactSubIdx = qCompact ? vCompact.indexOf(qCompact) : -1;
        if (subIdx !== -1 || compactSubIdx !== -1) {
          var useIdx = subIdx !== -1 ? subIdx : compactSubIdx;
          score = 700 - Math.min(80, useIdx * 5);
        } else if (qCompact.length >= 2) {
          // Tight subsequence match (e.g. "d01" -> "DYE-01A", "tr14" -> "TR-104")
          var ci = 0;
          var firstIdx = -1;
          var lastIdx = -1;
          for (var vi = 0; vi < vCompact.length && ci < qCompact.length; vi++) {
            if (vCompact.charAt(vi) === qCompact.charAt(ci)) {
              if (firstIdx === -1) firstIdx = vi;
              lastIdx = vi;
              ci += 1;
            }
          }
          if (ci === qCompact.length) {
            var span = lastIdx - firstIdx + 1;
            var skipped = span - qCompact.length;
            if (firstIdx <= 2 && skipped <= 2) {
              score = 520 - skipped * 15 - firstIdx * 5;
            }
          }
        }

        if (score === 0 && qCompact.length >= 4 && Math.abs(vCompact.length - qCompact.length) <= 1 && vCompact.charAt(0) === qCompact.charAt(0)) {
          if (this._levenshteinDistance(qCompact, vCompact) === 1) {
            score = 480;
          }
        }

        if (score === 0 && qUpper.length >= 2) {
          if (cand.badgeTone === 'bay') {
            var bayFull = 'BAY ' + vUpper;
            var bayFullCompact = 'BAY' + vCompact;
            if (bayFull === qUpper || (qCompact && bayFullCompact === qCompact)) {
              score = 900;
            } else if (bayFull.indexOf(qUpper) === 0 || (qCompact && bayFullCompact.indexOf(qCompact) === 0)) {
              score = 640 - Math.min(30, Math.abs(bayFull.length - qUpper.length));
            }
          }
          if (score === 0 && Array.isArray(cand.categoryTerms)) {
            var matchedCategory = cand.categoryTerms.some(function (term) {
              return term.indexOf(qUpper) === 0;
            });
            if (matchedCategory) {
              score = 600;
            }
          }
          if (score === 0 && cand.visibleSubUpper) {
            var hasVisibleWordPrefix = cand.visibleSubUpper.split(/[^A-Z0-9-]+/).some(function (tok) {
              return tok && tok.indexOf(qUpper) === 0;
            });
            if (hasVisibleWordPrefix || (qUpper.indexOf(' ') !== -1 && cand.visibleSubUpper.indexOf(qUpper) !== -1)) {
              score = 420;
            }
          }
        }
      }

      if (score > 0 && cand.tab === activeTab) {
        score += 12;
      }
      return score;
    }

    getSearchRecommendations(rawQuery, limit) {
      var qStr = typeof rawQuery === 'string' ? rawQuery.trim() : '';
      if (!qStr) return [];
      var maxItems = typeof limit === 'number' && limit > 0 ? limit : 5;
      var qUpper = qStr.toUpperCase();
      var qCompact = qUpper.replace(/[^A-Z0-9]/g, '');
      var activeTab = this._state.activeTab;
      var self = this;

      var scored = [];
      this._collectSearchCandidates().forEach(function (cand) {
        var score = self._scoreSearchCandidate(cand, qUpper, qCompact, activeTab);
        if (score > 0) {
          scored.push({
            value: cand.value,
            badge: cand.badge,
            badgeTone: cand.badgeTone,
            sub: cand.sub,
            tab: cand.tab,
            score: score
          });
        }
      });

      scored.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.value.localeCompare(b.value);
      });

      return scored.slice(0, maxItems);
    }

    _highlightMatchHTML(text, rawQuery) {
      var str = String(text || '');
      var q = String(rawQuery || '').trim();
      if (!q) return escapeHtml(str);
      var idx = str.toUpperCase().indexOf(q.toUpperCase());
      if (idx === -1) return escapeHtml(str);
      return (
        escapeHtml(str.slice(0, idx)) +
        '<mark class="search-suggest-mark">' + escapeHtml(str.slice(idx, idx + q.length)) + '</mark>' +
        escapeHtml(str.slice(idx + q.length))
      );
    }

    _openSearchSuggestions(rawQuery) {
      var dropdown = this.dom.searchDropdown;
      var input = this.dom.searchInput;
      if (!dropdown || !input) return;

      var qStr = typeof rawQuery === 'string' ? rawQuery.trim() : '';
      if (!qStr) {
        this._closeSearchSuggestions();
        return;
      }

      var items = this.getSearchRecommendations(qStr, 5);
      this._searchSuggestions = items;
      this._searchActiveIdx = -1;
      input.removeAttribute('aria-activedescendant');

      if (!items.length) {
        dropdown.innerHTML = '<div class="search-suggest-empty" role="status">Not found</div>';
      } else {
        var self = this;
        dropdown.innerHTML = items.map(function (item, idx) {
          return (
            '<button type="button" class="search-suggest-item" role="option" id="search-suggest-opt-' + idx + '" data-suggest-idx="' + idx + '" aria-selected="false">' +
            '<span class="search-suggest-main">' +
            '<span class="search-suggest-val">' + self._highlightMatchHTML(item.value, qStr) + '</span>' +
            '<span class="search-suggest-sub">' + escapeHtml(item.sub) + '</span>' +
            '</span>' +
            '<span class="search-suggest-badge search-suggest-badge--' + escapeHtml(item.badgeTone) + '">' + escapeHtml(item.badge) + '</span>' +
            '</button>'
          );
        }).join('');
      }

      dropdown.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    _closeSearchSuggestions() {
      var dropdown = this.dom.searchDropdown;
      var input = this.dom.searchInput;
      this._searchSuggestions = [];
      this._searchActiveIdx = -1;
      if (dropdown) {
        dropdown.hidden = true;
        dropdown.innerHTML = '';
      }
      if (input) {
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-activedescendant');
      }
    }

    _setActiveSuggestionIndex(idx) {
      var dropdown = this.dom.searchDropdown;
      var input = this.dom.searchInput;
      if (!dropdown || dropdown.hidden || !this._searchSuggestions.length) return;
      this._searchActiveIdx = idx;
      var opts = dropdown.querySelectorAll('[data-suggest-idx]');
      for (var i = 0; i < opts.length; i++) {
        var active = i === idx;
        opts[i].classList.toggle('is-active', active);
        opts[i].setAttribute('aria-selected', active ? 'true' : 'false');
        if (active && input) {
          input.setAttribute('aria-activedescendant', opts[i].id);
        }
      }
    }

    _selectSearchRecommendation(idx) {
      var item = this._searchSuggestions[idx];
      if (!item) return;
      var val = item.value;
      this._closeSearchSuggestions();
      this.setSearch(val);
    }

    _findBestSearchMatch(queryUpper) {
      if (!queryUpper) return null;
      var activeTab = this._state.activeTab;
      var activeMatch = this._findMatchInTab(activeTab, queryUpper);
      if (activeMatch) return activeMatch;

      var order = ['produksi', 'storage', 'missing'];
      for (var i = 0; i < order.length; i++) {
        if (order[i] === activeTab) continue;
        var found = this._findMatchInTab(order[i], queryUpper);
        if (found) return found;
      }
      return null;
    }

    _findMatchInTab(tabId, queryUpper) {
      if (tabId === 'produksi') {
        var partialProduksi = null;
        for (var i = 0; i < this._state.lines.length; i++) {
          var line = this._state.lines[i];
          for (var j = 0; j < line.machines.length; j++) {
            var m = line.machines[j];
            var inOnline = !(m.trolleyIn && m.trolleyIn.sensorOnline === false);
            var outOnline = !(m.trolleyOut && m.trolleyOut.sensorOnline === false);
            var inId = inOnline && m.trolleyIn && m.trolleyIn.id ? m.trolleyIn.id.toUpperCase() : '';
            var outId = outOnline && m.trolleyOut && m.trolleyOut.id ? m.trolleyOut.id.toUpperCase() : '';
            var qItems = inOnline ? this._getQueueItems(m) : [];

            for (var qIdx = 0; qIdx < qItems.length; qIdx++) {
              var qUpper = qItems[qIdx].id ? String(qItems[qIdx].id).toUpperCase() : '';
              if (qUpper === queryUpper) {
                return {
                  tab: 'produksi',
                  lineId: line.id,
                  machineId: m.id,
                  selector: '#' + CSS.escape(m.id) + ' .trolley-slot--in .slot-box',
                  inQueue: true,
                  queueTrolleyId: qItems[qIdx].id
                };
              }
            }

            if (inId === queryUpper) {
              return { tab: 'produksi', lineId: line.id, machineId: m.id, selector: '[data-slot-trolley="' + CSS.escape(inId) + '"]', inQueue: false };
            }
            if (outId === queryUpper) {
              return { tab: 'produksi', lineId: line.id, machineId: m.id, selector: '[data-slot-trolley="' + CSS.escape(outId) + '"]', inQueue: false };
            }

            if (!partialProduksi) {
              var matchedQItem = qItems.find(function (q) {
                var qMeta = (q.id && this._state.trolleyMeta) ? this._state.trolleyMeta[String(q.id).toUpperCase()] : null;
                var qOrder = normalizeOrderId(q.orderId) || normalizeOrderId(qMeta && qMeta.orderId) || normalizeOrderId(q.batch);
                return (q.id && String(q.id).toUpperCase().indexOf(queryUpper) !== -1) ||
                  (qOrder && qOrder.toUpperCase().indexOf(queryUpper) !== -1);
              }.bind(this));
              if (matchedQItem) {
                partialProduksi = {
                  tab: 'produksi',
                  lineId: line.id,
                  machineId: m.id,
                  selector: '#' + CSS.escape(m.id) + ' .trolley-slot--in .slot-box',
                  inQueue: true,
                  queueTrolleyId: matchedQItem.id
                };
              } else if (inId && inId.indexOf(queryUpper) !== -1) {
                partialProduksi = { tab: 'produksi', lineId: line.id, machineId: m.id, selector: '[data-slot-trolley="' + CSS.escape(inId) + '"]', inQueue: false };
              } else if (outId && outId.indexOf(queryUpper) !== -1) {
                partialProduksi = { tab: 'produksi', lineId: line.id, machineId: m.id, selector: '[data-slot-trolley="' + CSS.escape(outId) + '"]', inQueue: false };
              } else {
                var mHay = [line.name, m.code, m.orderId, m.metricValue, m.material, m.operator, m.title].filter(Boolean).join(' ').toUpperCase();
                if (mHay.indexOf(queryUpper) !== -1) {
                  partialProduksi = { tab: 'produksi', lineId: line.id, machineId: m.id, selector: '#' + CSS.escape(m.id), inQueue: false };
                }
              }
            }
          }
        }
        return partialProduksi;
      }

      if (tabId === 'storage') {
        var partialStorage = null;
        for (var a = 0; a < this._state.storageAreas.length; a++) {
          var area = this._state.storageAreas[a];
          for (var b = 0; b < area.bays.length; b++) {
            var bay = area.bays[b];
            var tId = bay.trolleyId ? bay.trolleyId.toUpperCase() : '';
            var bCode = bay.code ? bay.code.toUpperCase() : '';
            var bMeta = (tId && this._state.trolleyMeta) ? this._state.trolleyMeta[tId] : null;
            var bOrder = normalizeOrderId(bay.orderId) || normalizeOrderId(bMeta && bMeta.orderId);
            var bSelector = '[data-bay-code="' + CSS.escape(bay.code) + '"]';

            if (tId === queryUpper || bCode === queryUpper) {
              return { tab: 'storage', areaId: area.id, bayCode: bay.code, bayState: bay.state, selector: bSelector };
            }

            if (!partialStorage) {
              var bHay = [bay.code, bay.trolleyId, bOrder, bay.footValue].filter(Boolean).join(' ').toUpperCase();
              if (bHay.indexOf(queryUpper) !== -1) {
                partialStorage = { tab: 'storage', areaId: area.id, bayCode: bay.code, bayState: bay.state, selector: bSelector };
              }
            }
          }
        }
        return partialStorage;
      }

      if (tabId === 'missing') {
        var partialMissing = null;
        for (var k = 0; k < this._state.missingTrolleys.length; k++) {
          var item = this._state.missingTrolleys[k];
          var mId = item.id ? item.id.toUpperCase() : '';
          var mMeta = (mId && this._state.trolleyMeta) ? this._state.trolleyMeta[mId] : null;
          var mOrder = normalizeOrderId(item.orderId) || normalizeOrderId(mMeta && mMeta.orderId);
          var mSelector = '[data-missing-id="' + CSS.escape(item.id) + '"]';

          if (mId === queryUpper) {
            return { tab: 'missing', trolleyId: item.id, selector: mSelector };
          }

          if (!partialMissing) {
            var missHay = [item.id, mOrder, item.mac, item.lastPositionTitle, item.gateway, item.batchTitle].filter(Boolean).join(' ').toUpperCase();
            if (missHay.indexOf(queryUpper) !== -1) {
              partialMissing = { tab: 'missing', trolleyId: item.id, selector: mSelector };
            }
          }
        }
        return partialMissing;
      }

      return null;
    }

    _scrollAndPulse(selector, instant) {
      var self = this;
      var target = self.dom.floorContent.querySelector(selector);
      if (!target) return;
      target.classList.add('is-highlighted');
      if (instant) {
        target.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
      } else {
        requestAnimationFrame(function () {
          target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        });
      }
      clearTimeout(self._highlightTimer);
      self._highlightTimer = setTimeout(function () {
        target.classList.remove('is-highlighted');
        self._highlightedTarget = null;
      }, 3200);
    }

    /* ------------------------------------------------------------------
       RENDER PIPELINE
       ------------------------------------------------------------------ */

    _syncDerivedKPIs() {
      var kpi = this._state.kpi || (this._state.kpi = {});
      var sensorTotal = 0;
      var sensorOffline = 0;

      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          sensorTotal += 2;
          var inOnline = !(m.trolleyIn && m.trolleyIn.sensorOnline === false);
          var outOnline = !(m.trolleyOut && m.trolleyOut.sensorOnline === false);
          if (!inOnline) sensorOffline += 1;
          if (!outOnline) sensorOffline += 1;
        });
      });

      var storageTotalBays = 0;
      var storageOccupiedBays = 0;

      (this._state.storageAreas || []).forEach(function (area) {
        (area.bays || []).forEach(function (bay) {
          storageTotalBays += 1;
          if (bay.state !== 'empty') {
            storageOccupiedBays += 1;
          }
        });
      });

      var allTrolleys = this._getAllTrolleys();
      var trolleysUsed = 0;
      allTrolleys.forEach(function (t) {
        if (t.category === 'used') trolleysUsed += 1;
      });
      var trolleysUnused = allTrolleys.length - trolleysUsed;

      var allMachines = this._getAllMachines();
      var machineActive = allMachines.filter(function (m) { return m.isActive; }).length;
      var machineTotal = allMachines.length;

      var lowBattList = this._getLowBatteryTrolleys();

      var allOrders = this._getAllOrders();
      var orderProses = allOrders.filter(function (o) { return o.status === 'proses'; }).length;
      var orderTotal = allOrders.length;

      kpi.orders = {
        total: orderTotal,
        proses: orderProses,
        finish: orderTotal - orderProses
      };
      kpi.sensors = {
        total: sensorTotal,
        online: sensorTotal - sensorOffline,
        offline: sensorOffline
      };
      kpi.machines = {
        total: machineTotal,
        active: machineActive,
        inactive: machineTotal - machineActive
      };
      kpi.trolleys = {
        total: allTrolleys.length,
        used: trolleysUsed,
        unused: trolleysUnused
      };
      kpi.storageBays = {
        total: storageTotalBays,
        ready: storageOccupiedBays,
        empty: storageTotalBays - storageOccupiedBays
      };
      var prevMaxNodes = (kpi.lowBattery && kpi.lowBattery.maxNodes) || 15;
      kpi.lowBattery = {
        nodes: lowBattList.length,
        maxNodes: prevMaxNodes
      };
    }

    render() {
      this.hideTrolleyTooltip();
      this._renderHeaderZone();
      this._renderKPIs();
      this._updateToolbar();
      this._renderSubbar();
      this._renderFloor();
    }

    _renderHeaderZone() {
      var tab = this._state.activeTab;
      var dot = this.dom.zoneDot;
      var badge = this.dom.zoneBadge;

      dot.className = 'zone-dot';
      badge.className = 'zone-badge';

      if (tab === 'produksi') {
        var lineCount = this._state.lines.length;
        var machineCount = this._state.lines.reduce(function (acc, l) { return acc + l.machines.length; }, 0);
        dot.classList.add('zone-dot--green');
        badge.textContent = 'LIVE FLOOR';
        this.dom.zoneTitle.textContent = 'Production';
        this.dom.zoneSubtitle.textContent = lineCount + ' Lines • ' + machineCount + ' Machines';
      } else if (tab === 'storage') {
        var areaCount = this._state.storageAreas.length;
        dot.classList.add('zone-dot--sky');
        badge.classList.add('zone-badge--sky');
        badge.textContent = 'STORAGE ZONE';
        this.dom.zoneTitle.textContent = 'Trolley Storage';
        this.dom.zoneSubtitle.textContent = areaCount + ' Areas • 18+ Bays';
      } else {
        var missing = this._state.missingTrolleys;
        var overdueCount = missing.filter(function (m) { return m.isOverdue; }).length;
        dot.classList.add('zone-dot--red');
        badge.classList.add('zone-badge--red');
        badge.textContent = 'LOST SIGNAL';
        this.dom.zoneTitle.textContent = 'Missing Trolley';
        this.dom.zoneSubtitle.textContent = missing.length + ' Unreachable • ' + overdueCount + ' Overdue';
      }
    }

    _renderKPIs() {
      var kpi = this._state.kpi;

      // Orders
      var ordPct = pct(kpi.orders.finish, kpi.orders.total);
      this.dom.kpiOrderPct.textContent = ordPct + '%';
      this.dom.kpiOrderTotal.textContent = kpi.orders.total;
      this.dom.kpiOrderProses.textContent = kpi.orders.proses;
      this.dom.kpiOrderFinish.textContent = kpi.orders.finish;
      var finW = kpi.orders.total > 0 ? (kpi.orders.finish / kpi.orders.total) * 100 : 0;
      var proW = kpi.orders.total > 0 ? (kpi.orders.proses / kpi.orders.total) * 100 : 0;
      this.dom.kpiOrderBarFinish.style.width = finW.toFixed(2) + '%';
      this.dom.kpiOrderBarProses.style.width = proW.toFixed(2) + '%';

      // Trolleys (unified global calculation across all tabs)
      var troPct = pct(kpi.trolleys.used, kpi.trolleys.total);
      this.dom.kpiCardTrolley.classList.remove('kpi-card--trolley-active');
      this.dom.kpiTrolleyLabel.classList.remove('kpi-label--sky');
      this.dom.kpiTrolleyLabel.textContent = 'TROLLEY';
      this.dom.kpiTrolleyPct.textContent = troPct + '%';
      this.dom.kpiTrolleyTotal.textContent = kpi.trolleys.total;
      this.dom.kpiTrolleyUsedLabel.textContent = 'Used';
      this.dom.kpiTrolleyUsed.textContent = kpi.trolleys.used;
      this.dom.kpiTrolleyUnusedLabel.textContent = 'Unused';
      this.dom.kpiTrolleyUnused.textContent = kpi.trolleys.unused;
      this.dom.kpiTrolleyBar.style.width = (kpi.trolleys.total > 0 ? (kpi.trolleys.used / kpi.trolleys.total) * 100 : 0).toFixed(2) + '%';

      // Machines
      var macPct = pct(kpi.machines.active, kpi.machines.total);
      this.dom.kpiMachinePct.textContent = macPct + '%';
      this.dom.kpiMachineTotal.textContent = kpi.machines.total;
      this.dom.kpiMachineActive.textContent = kpi.machines.active;
      this.dom.kpiMachineInactive.textContent = kpi.machines.inactive;
      var macActW = kpi.machines.total > 0 ? (kpi.machines.active / kpi.machines.total) * 100 : 0;
      var macInactW = kpi.machines.total > 0 ? (kpi.machines.inactive / kpi.machines.total) * 100 : 0;
      this.dom.kpiMachineBarActive.style.width = macActW.toFixed(2) + '%';
      this.dom.kpiMachineBarInactive.style.width = macInactW.toFixed(2) + '%';

      // Sensors
      var senPct = pct(kpi.sensors.online, kpi.sensors.total);
      this.dom.kpiSensorPct.textContent = senPct + '%';
      this.dom.kpiSensorTotal.textContent = kpi.sensors.total;
      this.dom.kpiSensorOnline.textContent = kpi.sensors.online;
      this.dom.kpiSensorOffline.textContent = kpi.sensors.offline;
      var senOnW = kpi.sensors.total > 0 ? (kpi.sensors.online / kpi.sensors.total) * 100 : 0;
      var senOffW = kpi.sensors.total > 0 ? (kpi.sensors.offline / kpi.sensors.total) * 100 : 0;
      this.dom.kpiSensorBarOnline.style.width = senOnW.toFixed(2) + '%';
      this.dom.kpiSensorBarOffline.style.width = senOffW.toFixed(2) + '%';

      // Low battery
      this.dom.kpiLowBattery.textContent = kpi.lowBattery.nodes;
      var maxNodes = kpi.lowBattery.maxNodes || 15;
      var battW = Math.min(100, (kpi.lowBattery.nodes / maxNodes) * 100);
      this.dom.kpiLowBatteryBar.style.width = battW.toFixed(2) + '%';
      this._renderAlertBanner();
    }

    _jumpToAlertTarget(alert) {
      if (!alert) return this;
      this.closeSecondaryModal(true);
      if (alert.jumpKind === 'sensor') {
        this.closeDetailModal();
        if (this._state.activeTab !== 'produksi') {
          this._state.activeTab = 'produksi';
          this._state.searchQuery = '';
          this.render();
          this._emit('tab:change', { tab: 'produksi' });
        }
        var selector = '[data-tooltip-sensor-machine="' + CSS.escape(alert.machineId) + '"][data-tooltip-sensor-slot="' + CSS.escape(alert.slotType || 'in') + '"] .slot-box';
        this._scrollAndPulse(selector);
      } else {
        this._jumpToTrolleyItem(alert.jumpKind, alert.trolleyId || '', alert.machineId || '', alert.bayId || '');
      }
      return this;
    }

    _getUnhandledAlerts() {
      var self = this;
      if (Array.isArray(this._alertOverride)) {
        return this._alertOverride.map(function (item, idx) {
          return {
            id: item.id || ('OVR-' + idx),
            category: item.category || 'overtarget',
            targetLabel: item.targetLabel || item.machineId || item.trolleyId || '-',
            tag: item.tag || 'ALERT',
            message: item.message || '-',
            time: item.time || 'Just now',
            jumpKind: item.jumpKind || 'machine',
            machineId: item.machineId || '',
            slotType: item.slotType || '',
            trolleyId: item.trolleyId || '',
            bayId: item.bayId || ''
          };
        });
      }

      var alerts = [];
      // 1. Machine Over Target / Overtime / Error
      (this._state.lines || []).forEach(function (line) {
        (line.machines || []).forEach(function (m) {
          var overTarget = self._isOverTarget(m);
          var isError = self._resolveMachineVisualState(m) === 'error';
          if (!overTarget && !isError) return;
          alerts.push({
            id: 'over-' + m.id,
            category: 'overtarget',
            targetLabel: m.code || m.id,
            tag: overTarget ? 'OVER TARGET' : 'MACHINE ERROR',
            message: overTarget
              ? m.code + ' (' + line.name + ') exceeded target (' + (m.timerValue || '-') + ' / ' + (m.targetTime || '-') + ')'
              : m.code + ' (' + line.name + '): ' + (m.statusText || 'Overtime / Error'),
            time: 'Active • ' + (m.orderId || '-'),
            jumpKind: 'machine',
            machineId: m.id
          });
        });
      });

      // 2. Misplaced / danger trolleys on floor or queue
      this._getAllTrolleys().forEach(function (t) {
        if (t.tone !== 'danger' || !/Wrong|Mismatch|Salah/i.test(t.status || '')) return;
        var isQueue = t.jumpKind === 'produksi-queue';
        alerts.push({
          id: 'err-tr-' + t.id,
          category: 'placement',
          targetLabel: t.id,
          tag: isQueue ? 'WRONG QUEUE' : 'WRONG SLOT',
          message: t.id + ': ' + t.status,
          time: t.lastDetect || '-',
          jumpKind: t.jumpKind || 'produksi-slot',
          trolleyId: t.id,
          machineId: t.machineId || '',
          bayId: t.bayId || ''
        });
      });

      // 3. Offline Sensors
      this._getAllSensors().forEach(function (s) {
        if (s.online) return;
        alerts.push({
          id: 'sen-off-' + s.sensorId,
          category: 'sensor',
          targetLabel: s.sensorId,
          tag: 'SENSOR OFFLINE',
          message: 'Sensor ' + s.sensorId + ' offline at ' + s.positionLabel,
          time: s.lastConnected || '-',
          jumpKind: 'sensor',
          machineId: s.machineId,
          slotType: s.slotType || 'in'
        });
      });

      // 4. Missing Trolleys
      var missingIds = {};
      (this._state.missingTrolleys || []).forEach(function (m) {
        missingIds[m.id] = true;
        alerts.push({
          id: 'miss-' + m.id,
          category: 'missing',
          targetLabel: m.id,
          tag: 'MISSING',
          message: m.id + ' signal lost at ' + (m.lastPositionTitle || '-') + ' (' + (m.pillText || 'LOST') + ')',
          time: m.lastSeenTitle || '-',
          jumpKind: 'missing',
          trolleyId: m.id
        });
      });

      // 5. Low Battery Trolleys (excluding already listed missing)
      this._getAllTrolleys().forEach(function (t) {
        if (missingIds[t.id] || t.battery > 20) return;
        alerts.push({
          id: 'batt-' + t.id,
          category: 'battery',
          targetLabel: t.id,
          tag: 'LOW BATT',
          message: 'Critical battery ' + t.id + ' (' + t.battery + '%) at ' + t.positionLabel,
          time: t.lastDetect || '-',
          jumpKind: t.jumpKind || 'storage-bay',
          trolleyId: t.id,
          machineId: t.machineId || '',
          bayId: t.bayId || ''
        });
      });

      return alerts;
    }

    getUnhandledAlerts() {
      return deepClone(this._getUnhandledAlerts());
    }

    setAlertBannerOverride(alertsOrNull) {
      this._alertOverride = Array.isArray(alertsOrNull) ? deepClone(alertsOrNull) : null;
      this._renderAlertBanner(true);
      this._emit('alerts:update', { alerts: this.getUnhandledAlerts() });
      return this;
    }

    _renderAlertBanner(force) {
      var card = this.dom.alertCard;
      var track = this.dom.alertTrack;
      var countEl = this.dom.alertCount;
      var popover = this.dom.alertPopover;
      if (!card || !track) return;

      var alerts = this._getUnhandledAlerts();
      var sig = alerts.length + '|' + alerts.map(function (a) { return a.id + ':' + a.tag + ':' + a.message; }).join('|');
      if (!force && sig === this._lastAlertSignature) return;
      this._lastAlertSignature = sig;

      if (alerts.length === 0) {
        this._topUnhandledAlerts = [];
        card.classList.remove('alert-ticker-card--error');
        card.classList.add('alert-ticker-card--ok');
        card.setAttribute('aria-label', 'Operational status: All systems normal');
        if (countEl) countEl.hidden = true;
        track.className = 'alert-ticker-track';
        track.style.removeProperty('--ticker-duration');
        track.innerHTML = '<span class="alert-ticker-ok-text">All systems normal</span>';

        if (popover) {
          popover.innerHTML =
            '<div class="alert-popover-head">' +
            '<span class="alert-popover-title">SYSTEM STATUS</span>' +
            '<span class="alert-popover-count alert-popover-count--ok">0 Alerts</span>' +
            '</div>' +
            '<div class="alert-popover-ok">' +
            '<span class="dot dot--emerald" aria-hidden="true"></span>' +
            '<span>All systems normal — no unhandled alerts.</span>' +
            '</div>';
        }
        return;
      }

      var top5 = alerts.slice(0, 5);
      this._topUnhandledAlerts = top5;
      card.classList.remove('alert-ticker-card--ok');
      card.classList.add('alert-ticker-card--error');
      card.setAttribute('aria-label', alerts.length + ' unhandled alerts');
      if (countEl) {
        countEl.textContent = String(alerts.length);
        countEl.hidden = false;
      }

      var segHTML = alerts.map(function (a) {
        return '<span class="alert-ticker-item"><span class="alert-ticker-tag">[' + escapeHtml(a.tag) + ']</span><span class="alert-ticker-text">' + escapeHtml(a.message) + '</span></span>';
      }).join('<span class="alert-ticker-sep" aria-hidden="true">&bull;</span>');

      var totalChars = alerts.reduce(function (acc, a) {
        return acc + String(a.tag || '').length + String(a.message || '').length + 8;
      }, 0);
      var durationSec = Math.max(36, Math.round(totalChars / 6.5));
      track.className = 'alert-ticker-track alert-ticker-track--running';
      track.style.setProperty('--ticker-duration', durationSec + 's');
      track.innerHTML =
        '<span class="alert-ticker-seg">' + segHTML + '</span>' +
        '<span class="alert-ticker-seg" aria-hidden="true">' + segHTML + '</span>';

      if (popover) {
        var extraCount = alerts.length - top5.length;
        popover.innerHTML =
          '<div class="alert-popover-head">' +
          '<span class="alert-popover-title">ACTIVE ALERTS</span>' +
          '<span class="alert-popover-count">Top ' + top5.length + ' / ' + alerts.length + ' Total</span>' +
          '</div>' +
          '<div class="alert-popover-list">' +
          top5.map(function (a, i) {
            return (
              '<button type="button" class="alert-popover-item" data-alert-idx="' + i + '">' +
              '<div class="alert-popover-item-top">' +
              '<span class="alert-popover-tag">' + escapeHtml(a.tag) + '</span>' +
              '<span class="alert-popover-time">' + escapeHtml(a.time) + '</span>' +
              '</div>' +
              '<span class="alert-popover-msg">' + escapeHtml(a.message) + '</span>' +
              '</button>'
            );
          }).join('') +
          '</div>' +
          '<div class="alert-popover-foot">' +
          '<span>' + (extraCount > 0 ? '+' + extraCount + ' more alerts on floor' : 'Total ' + alerts.length + ' active alerts') + '</span>' +
          '<button type="button" class="alert-popover-open-all" id="alert-popover-open-all" data-open-all-errors>View All Alerts (' + alerts.length + ') &rarr;</button>' +
          '</div>';
      }
    }

    openAllErrorsModal(options) {
      this.hideTrolleyTooltip();
      this.closeSecondaryModal(true);
      var opts = options || {};
      var items = this._getUnhandledAlerts();
      var totalCount = items.length;

      var categories = [
        { key: 'all', label: 'All' },
        { key: 'overtarget', label: 'Over Target' },
        { key: 'placement', label: 'Wrong Slot' },
        { key: 'sensor', label: 'Sensor Offline' },
        { key: 'missing', label: 'Missing' },
        { key: 'battery', label: 'Low Batt' }
      ];
      var validKeys = categories.map(function (c) { return c.key; });
      var filterState = validKeys.indexOf(opts.filter) !== -1 ? opts.filter : 'all';
      var queryState = opts.query ? String(opts.query) : '';
      var pageSize = [10, 20, 50].indexOf(Number(opts.pageSize)) !== -1 ? Number(opts.pageSize) : 10;
      var currentPage = Math.max(1, parseInt(opts.page, 10) || 1);

      if (this.dom.modalCard) {
        this.dom.modalCard.classList.remove('modal-card--wide', 'modal-card--drawer', 'modal-card--journey');
        this.dom.modalCard.classList.add('modal-card--kpi');
      }
      this.dom.modalEyebrow.textContent = 'ALERT MONITORING';
      this.dom.modalTitle.textContent = 'Active System Alerts (' + totalCount + ')';

      var filterPillsHTML = categories.map(function (c) {
        var count = c.key === 'all'
          ? totalCount
          : items.filter(function (i) { return i.category === c.key; }).length;
        var active = filterState === c.key;
        return '<button type="button" class="history-filter-pill' + (active ? ' is-active' : '') + '" data-allerr-filter="' + escapeHtml(c.key) + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '">' + escapeHtml(c.label) + ' (' + count + ')</button>';
      }).join('');

      this.dom.modalBody.innerHTML =
        '<div class="history-modal-body">' +
        '<div class="history-modal-controls">' +
        '<div class="history-filter-pills" role="tablist" aria-label="Filter alert category">' +
        filterPillsHTML +
        '</div>' +
        '<div class="drawer-search-wrap">' +
        '<svg class="drawer-search-icon" width="15" height="15" aria-hidden="true"><use href="#icon-search" /></svg>' +
        '<input type="search" class="drawer-search-input" id="all-errors-modal-search" placeholder="Search category, target ID, details..." value="' + escapeHtml(queryState) + '" aria-label="Search alerts" />' +
        '</div>' +
        '</div>' +
        '<div class="kpi-table-wrap">' +
        '<table class="kpi-table">' +
        '<thead>' +
        '<tr>' +
        '<th>#</th>' +
        '<th>Category</th>' +
        '<th>Target</th>' +
        '<th>Details</th>' +
        '<th>Timestamp</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="all-errors-modal-tbody"></tbody>' +
        '</table>' +
        '</div>' +
        '<div class="kpi-pagination-bar" id="all-errors-pagination-bar">' +
        '<span class="kpi-page-info" id="all-errors-page-info">0 Alerts</span>' +
        '<div class="kpi-page-buttons" id="all-errors-page-buttons"></div>' +
        '<label class="kpi-page-size-wrap">' +
        '<select class="kpi-page-size-select" id="all-errors-page-size" aria-label="Rows per page">' +
        '<option value="10"' + (pageSize === 10 ? ' selected' : '') + '>10 / page</option>' +
        '<option value="20"' + (pageSize === 20 ? ' selected' : '') + '>20 / page</option>' +
        '<option value="50"' + (pageSize === 50 ? ' selected' : '') + '>50 / page</option>' +
        '</select>' +
        '</label>' +
        '</div>' +
        '</div>';

      var self = this;
      this.dom.modalFooter.innerHTML =
        '<span class="drawer-footer-count" id="all-errors-drawer-count">' + totalCount + ' Unhandled Alerts</span>' +
        '<button type="button" class="btn-action btn-action--secondary" data-modal-close>Close</button>';
      this.dom.modalFooter.querySelector('[data-modal-close]').addEventListener('click', function () {
        self.closeDetailModal();
      });

      var tbody = document.getElementById('all-errors-modal-tbody');
      var infoEl = document.getElementById('all-errors-page-info');
      var btnsEl = document.getElementById('all-errors-page-buttons');
      var sizeSelect = document.getElementById('all-errors-page-size');
      var filterBtns = Array.prototype.slice.call(this.dom.modalBody.querySelectorAll('[data-allerr-filter]'));
      var searchInput = document.getElementById('all-errors-modal-search');
      var currentSlice = [];

      function buildPageList(totalPages, activePage) {
        if (totalPages <= 7) {
          var simple = [];
          for (var i = 1; i <= totalPages; i++) simple.push(i);
          return simple;
        }
        var pages = [1];
        if (activePage > 3) pages.push('...');
        var start = Math.max(2, activePage - 1);
        var end = Math.min(totalPages - 1, activePage + 1);
        for (var p = start; p <= end; p++) pages.push(p);
        if (activePage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
        return pages;
      }

      function renderPage() {
        var q = (queryState || '').trim().toUpperCase();
        var filtered = items.filter(function (ev) {
          if (filterState !== 'all' && ev.category !== filterState) return false;
          if (!q) return true;
          var hay = [ev.tag, ev.targetLabel, ev.message, ev.time].filter(Boolean).join(' ').toUpperCase();
          return hay.indexOf(q) !== -1;
        });

        var filteredTotal = filtered.length;
        var totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        var startIdx = (currentPage - 1) * pageSize;
        var endIdx = Math.min(startIdx + pageSize, filteredTotal);
        currentSlice = filtered.slice(startIdx, endIdx);

        if (infoEl) {
          infoEl.textContent = filteredTotal
            ? ((startIdx + 1) + '–' + endIdx + ' of ' + filteredTotal + ' alerts')
            : '0 alerts';
        }

        if (tbody) {
          if (!currentSlice.length) {
            var emptyText = totalCount === 0
              ? 'All systems normal — no active alerts.'
              : 'No alerts match the current filter.';
            tbody.innerHTML = '<tr class="kpi-table-empty"><td colspan="5">' + emptyText + '</td></tr>';
          } else {
            tbody.innerHTML = currentSlice.map(function (ev, idx) {
              return (
                '<tr class="kpi-table-row kpi-table-row--tone-danger" tabindex="0" data-allerr-row-idx="' + idx + '">' +
                '<td><span class="drawer-mono-muted">' + (startIdx + idx + 1) + '</span></td>' +
                '<td><span class="order-history-tag order-history-tag--danger">' + escapeHtml(ev.tag) + '</span></td>' +
                '<td><span class="drawer-item-id drawer-item-id--mono">' + escapeHtml(ev.targetLabel) + '</span></td>' +
                '<td class="kpi-cell-pos">' + escapeHtml(ev.message) + '</td>' +
                '<td><span class="drawer-mono-muted">' + escapeHtml(ev.time) + '</span></td>' +
                '</tr>'
              );
            }).join('');
          }
        }

        if (btnsEl) {
          var pageItems = buildPageList(totalPages, currentPage);
          var prevDisabled = currentPage <= 1 ? ' disabled' : '';
          var nextDisabled = currentPage >= totalPages ? ' disabled' : '';
          btnsEl.innerHTML =
            '<button type="button" class="kpi-page-btn" data-allerr-page="' + (currentPage - 1) + '" aria-label="Previous page"' + prevDisabled + '>&lsaquo;</button>' +
            pageItems.map(function (p) {
              if (p === '...') return '<span class="kpi-page-ellipsis" aria-hidden="true">&hellip;</span>';
              return '<button type="button" class="kpi-page-btn' + (p === currentPage ? ' is-active' : '') + '" data-allerr-page="' + p + '">' + p + '</button>';
            }).join('') +
            '<button type="button" class="kpi-page-btn" data-allerr-page="' + (currentPage + 1) + '" aria-label="Next page"' + nextDisabled + '>&rsaquo;</button>';
        }
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterState = btn.getAttribute('data-allerr-filter') || 'all';
          currentPage = 1;
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderPage();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          queryState = searchInput.value;
          currentPage = 1;
          renderPage();
        });
      }

      if (sizeSelect) {
        sizeSelect.addEventListener('change', function () {
          pageSize = parseInt(sizeSelect.value, 10) || 10;
          currentPage = 1;
          renderPage();
        });
      }

      if (btnsEl) {
        btnsEl.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-allerr-page]');
          if (!btn || btn.disabled) return;
          var nextPage = parseInt(btn.getAttribute('data-allerr-page'), 10);
          if (!isNaN(nextPage)) {
            currentPage = nextPage;
            renderPage();
          }
        });
      }

      if (tbody) {
        var jumpFromRow = function (row) {
          var rIdx = parseInt(row.getAttribute('data-allerr-row-idx'), 10);
          var item = currentSlice[rIdx];
          if (item) self._jumpToAlertTarget(item);
        };
        tbody.addEventListener('click', function (e) {
          var row = e.target.closest('[data-allerr-row-idx]');
          if (row) jumpFromRow(row);
        });
        tbody.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          var row = e.target.closest('[data-allerr-row-idx]');
          if (!row) return;
          e.preventDefault();
          jumpFromRow(row);
        });
      }

      renderPage();
      this._openModalShell();
      this._emit('alerts:list', { total: totalCount });
      return this;
    }

    _updateToolbar() {
      var tab = this._state.activeTab;
      this.dom.tabButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-tab') === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      this.dom.tabMissingCount.textContent = this._state.missingTrolleys.length;

      if (this.dom.searchInput) {
        this.dom.searchInput.placeholder = 'Search Trolley, Order, Bay, or Machine...';
      }

      this.dom.searchClearBtn.hidden = !this._state.searchQuery;
      this._renderAlertBanner();
    }

    _renderSubbar() {
      var tab = this._state.activeTab;

      if (tab === 'produksi') {
        this.dom.floorSubbar.innerHTML =
          '<div class="stage-headers" aria-hidden="true">' +
          '<div class="stage-pill stage-pill--knitting">STAGE 1 : KNITTING MACHINES</div>' +
          '<div class="stage-pill stage-pill--dyeing">STAGE 2 : DYEING MACHINES</div>' +
          '<div class="stage-pill stage-pill--finishing">STAGE 3 : FINISHING MACHINES</div>' +
          '</div>';
        return;
      }

      if (tab === 'storage') {
        var allBays = [];
        this._state.storageAreas.forEach(function (a) {
          allBays = allBays.concat(a.bays);
        });
        var counts = {
          all: allBays.length,
          ready: allBays.filter(function (b) { return b.state === 'ready'; }).length,
          transit: allBays.filter(function (b) { return b.state === 'transit'; }).length,
          empty: allBays.filter(function (b) { return b.state === 'empty'; }).length,
          alert: allBays.filter(function (b) { return b.state === 'alert'; }).length
        };
        var active = this._state.storageFilter;
        this.dom.floorSubbar.innerHTML =
          '<div class="subbar-row">' +
          '<div class="filter-bar" role="group" aria-label="Filter Storage Bays">' +
          '<button type="button" class="filter-pill ' + (active === 'all' ? 'is-active' : '') + '" data-filter-kind="storage" data-filter-val="all">All (' + counts.all + ')</button>' +
          '<button type="button" class="filter-pill ' + (active === 'ready' ? 'is-active' : '') + '" data-filter-kind="storage" data-filter-val="ready"><span class="filter-dot filter-dot--emerald"></span>Ready (' + counts.ready + ')</button>' +
          '<button type="button" class="filter-pill ' + (active === 'transit' ? 'is-active' : '') + '" data-filter-kind="storage" data-filter-val="transit"><span class="filter-dot filter-dot--amber"></span>Transit (' + counts.transit + ')</button>' +
          '<button type="button" class="filter-pill ' + (active === 'empty' ? 'is-active' : '') + '" data-filter-kind="storage" data-filter-val="empty"><span class="filter-hatch-box"></span>Empty Bay (' + counts.empty + ')</button>' +
          '<button type="button" class="filter-pill ' + (active === 'alert' ? 'is-active' : '') + '" data-filter-kind="storage" data-filter-val="alert"><span class="filter-dot filter-dot--red"></span>Low Batt (' + counts.alert + ')</button>' +
          '</div>' +
          '</div>';
        return;
      }

      // Missing view filters
      var list = this._state.missingTrolleys;
      var mCounts = {
        all: list.length,
        overdue: list.filter(function (m) { return m.isOverdue; }).length,
        loaded: list.filter(function (m) { return m.isLoaded; }).length,
        empty: list.filter(function (m) { return !m.isLoaded; }).length,
        storage: list.filter(function (m) { return m.fromStorage; }).length
      };
      var mActive = this._state.missingFilter;
      this.dom.floorSubbar.innerHTML =
        '<div class="subbar-row">' +
        '<div class="filter-bar" role="group" aria-label="Filter Missing Trolleys">' +
        '<button type="button" class="filter-pill ' + (mActive === 'all' ? 'is-active--red' : '') + '" data-filter-kind="missing" data-filter-val="all">All (' + mCounts.all + ')</button>' +
        '<button type="button" class="filter-pill ' + (mActive === 'overdue' ? 'is-active--red' : '') + '" data-filter-kind="missing" data-filter-val="overdue"><span class="filter-dot filter-dot--purple"></span>&gt; 24 Hours (' + mCounts.overdue + ')</button>' +
        '<button type="button" class="filter-pill ' + (mActive === 'loaded' ? 'is-active--red' : '') + '" data-filter-kind="missing" data-filter-val="loaded"><span class="filter-dot filter-dot--red"></span>Loaded (' + mCounts.loaded + ')</button>' +
        '<button type="button" class="filter-pill ' + (mActive === 'empty' ? 'is-active--red' : '') + '" data-filter-kind="missing" data-filter-val="empty"><span class="filter-hatch-box filter-hatch-box--amber"></span>Empty Load (' + mCounts.empty + ')</button>' +
        '<button type="button" class="filter-pill ' + (mActive === 'storage' ? 'is-active--red' : '') + '" data-filter-kind="missing" data-filter-val="storage"><span class="filter-dot filter-dot--sky"></span>From Storage (' + mCounts.storage + ')</button>' +
        '</div>' +
        '<div class="escalation-note">Overdue Escalation: &gt; 24 Hours (Suspended from Active Pool)</div>' +
        '</div>';
    }

    _renderFloor() {
      var tab = this._state.activeTab;
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }

      if (tab === 'produksi') {
        this._renderProduksiView();
      } else if (tab === 'storage') {
        this._renderStorageView();
        this._attachCarouselListeners();
      } else {
        this._renderMissingView();
      }
    }

    /* ------------------------------------------------------------------
       VIEW 1: PRODUKSI RENDERER
       ------------------------------------------------------------------ */

    _renderSlotHTML(slotType, slotData, query, machineId, isOverTargetOut) {
      var isIn = slotType === 'in';
      var heading = isIn ? 'TROLLEY IN' : 'TROLLEY OUT';
      var isOnline = !(slotData && slotData.sensorOnline === false);
      var rawColor = (slotData && slotData.color) || 'empty';
      var idText = isOnline && slotData && slotData.id ? slotData.id : '--';
      var hasId = Boolean(isOnline && slotData && slotData.id);
      var color = hasId ? this._resolveTrolleyVisualColor(idText, rawColor, !isIn && Boolean(isOverTargetOut)) : rawColor;
      var queueList = isIn ? this._getQueueItems({ material: '', trolleyIn: slotData }) : [];
      var queueItemsCount = queueList.length;
      var queueVal = isIn
        ? (slotData && Array.isArray(slotData.queueItems)
          ? queueItemsCount
          : (slotData && typeof slotData.queue === 'number' ? slotData.queue : 0))
        : null;

      var boxColorClass = isOnline ? 'slot-box--sensor-online' : 'slot-box--sensor-offline';

      var queueHTML = '';
      if (isIn) {
        var qClass = 'queue-pill--empty';
        if (!isOnline) {
          qClass = 'queue-pill--red';
        } else if (queueVal > 0) {
          if (color === 'red') qClass = 'queue-pill--red';
          else if (color === 'yellow') qClass = 'queue-pill--amber';
          else qClass = 'queue-pill--sky';
        }
        queueHTML =
          '<button type="button" class="queue-pill ' + qClass + ' queue-pill--btn" data-queue-machine="' + escapeHtml(machineId || '') + '" aria-label="View queue for ' + escapeHtml(machineId || '') + '">' +
          'QUE: ' + queueVal +
          '</button>';
      } else {
        queueHTML = '<span class="queue-spacer" aria-hidden="true"></span>';
      }

      var symbolId = '#trolley-ready';
      var idPillClass = 'trolley-id-pill--empty';
      if (!isOnline) {
        symbolId = '#trolley-offline';
        idPillClass = 'trolley-id-pill--offline';
      } else if (hasId && (color === 'green' || color === 'yellow' || color === 'red')) {
        var isTrolleyEmpty = this._isTrolleyEmpty(idText, slotData && slotData.load, slotData && slotData.isEmpty);
        symbolId = this._getTrolleySymbolHref(color, isTrolleyEmpty);
        idPillClass = 'trolley-id-pill--' + color;
      } else if (color === 'green') {
        symbolId = '#trolley-green';
        idPillClass = 'trolley-id-pill--green';
      } else if (color === 'yellow') {
        symbolId = '#trolley-yellow';
        idPillClass = 'trolley-id-pill--yellow';
      } else if (color === 'red') {
        symbolId = '#trolley-red';
        idPillClass = 'trolley-id-pill--red';
      }

      var matchClass = '';
      if (query) {
        var queueMatches = isIn && queueList.some(function (q) { return q.id && q.id.toUpperCase().indexOf(query) !== -1; });
        var matchesSlot = (hasId && idText.toUpperCase().indexOf(query) !== -1) || queueMatches;
        matchClass = matchesSlot ? 'is-search-match' : 'is-search-dimmed';
      }

      var trolleyAttrs = hasId
        ? ' data-tooltip-trolley="' + escapeHtml(idText.toUpperCase()) + '" data-tooltip-source="produksi-' + escapeHtml(slotType) + '" data-tooltip-machine="' + escapeHtml(machineId || '') + '"'
        : '';

      return (
        '<div class="trolley-slot trolley-slot--' + slotType + (hasId ? ' trolley-slot--clickable' : '') + '" ' +
        (hasId ? 'data-slot-trolley="' + escapeHtml(idText.toUpperCase()) + '" ' : '') +
        'data-tooltip-sensor-machine="' + escapeHtml(machineId || '') + '" ' +
        'data-tooltip-sensor-slot="' + escapeHtml(slotType) + '">' +
        '<span class="slot-heading">' + heading + '</span>' +
        '<div class="slot-box ' + boxColorClass + ' ' + matchClass + '">' +
        queueHTML +
        '<div class="trolley-graphic"' + trolleyAttrs + '>' +
        '<svg class="trolley-svg" aria-hidden="true"><use href="' + symbolId + '" /></svg>' +
        '</div>' +
        '<span class="trolley-id-pill ' + idPillClass + '"' + trolleyAttrs + '>' + escapeHtml(idText) + '</span>' +
        '</div>' +
        '</div>'
      );
    }

    _renderMachineHTML(machine, query) {
      var stage = machine.stage || 'knitting';
      var visualState = this._resolveMachineVisualState(machine);
      var isInactive = visualState === 'inactive';
      var isStandby = visualState === 'standby';
      var isError = visualState === 'error';
      var overTarget = this._isOverTarget(machine);
      var iconHref = '#icon-' + stage;
      var effectiveLed = isInactive ? 'gray' : (isError ? 'red' : (isStandby ? 'amber' : (machine.led || 'green')));
      var ledClass = 'machine-led--' + effectiveLed;
      var effectiveStatusTone = isInactive ? 'gray' : (isError ? 'red' : (isStandby ? 'amber' : (machine.statusTone || 'green')));
      var statusToneClass = 'machine-status-val--' + effectiveStatusTone;
      var stateCardModifier = isInactive
        ? ' machine-card--inactive'
        : (isError
          ? ' machine-card--overtarget machine-card--error'
          : (isStandby ? ' machine-card--standby' : ' machine-card--running'));

      var matches = true;
      if (query) {
        var qIds = Array.isArray(machine.trolleyIn && machine.trolleyIn.queueItems)
          ? machine.trolleyIn.queueItems.map(function (q) { return q.id; })
          : [];
        var haystack = [
          machine.code,
          machine.orderId,
          machine.metricValue,
          machine.material,
          machine.operator,
          machine.title,
          machine.trolleyIn && machine.trolleyIn.id,
          machine.trolleyOut && machine.trolleyOut.id
        ].concat(qIds).filter(Boolean).join(' ').toUpperCase();
        matches = haystack.indexOf(query) !== -1;
      }

      var stationDimClass = query && !matches ? ' is-search-dimmed' : '';
      var machineCardClass = 'machine-card machine-card--' + escapeHtml(stage) + stateCardModifier;
      var targetBoxClass = 'metric-box metric-box--' + escapeHtml(stage);
      var timerBoxClass = 'metric-box metric-box--' + escapeHtml(stage) + (overTarget ? ' metric-box--overtarget' : '');
      var timerValClass = 'metric-time metric-time--' + escapeHtml(stage) + (overTarget ? ' metric-time--overtarget' : '');
      var progressWidth = isInactive ? 0 : (overTarget ? 100 : Math.max(0, Math.min(100, machine.progressPct || 0)));
      var progressClass = 'machine-progress-fill machine-progress-fill--' + escapeHtml(stage) + (overTarget ? ' machine-progress-fill--overtarget' : '');
      var metricLbl = machine.metricLabel || 'ORDER ID';
      var orderText = machine.orderId || machine.metricValue || '-';
      var isOrderMetric = !machine.metricUnit && /order/i.test(metricLbl);
      var metricValClass = 'metric-val' +
        (isOrderMetric ? ' metric-val--order' : '') +
        ((isInactive || orderText === '-') ? ' metric-val--muted' : '');

      return (
        '<div class="machine-station' + stationDimClass + '" id="' + escapeHtml(machine.id) + '">' +
        this._renderSlotHTML('in', machine.trolleyIn, query, machine.id, false) +
        '<article class="' + machineCardClass + '" data-machine-id="' + escapeHtml(machine.id) + '" data-machine-state="' + escapeHtml(visualState) + '">' +
        '<div class="machine-head">' +
        '<div class="machine-head-left">' +
        '<svg class="machine-icon" width="28" height="28" aria-hidden="true"><use href="' + iconHref + '" /></svg>' +
        '<div class="machine-titles">' +
        '<div class="machine-title">' + escapeHtml(machine.title) + '</div>' +
        '<div class="machine-sub">ID: ' + escapeHtml(machine.code) + ' | ' + escapeHtml(machine.material) + '</div>' +
        '</div>' +
        '</div>' +
        '<span class="machine-led ' + ledClass + '" aria-label="Machine status LED"></span>' +
        '</div>' +
        '<div class="machine-body">' +
        '<div class="machine-metrics">' +
        '<div class="metric-box">' +
        '<span class="metric-label">' + escapeHtml(metricLbl) + '</span>' +
        '<span class="' + metricValClass + '" title="' + escapeHtml(orderText) + '">' +
        escapeHtml(orderText) + (machine.metricUnit ? '<span class="metric-unit">' + escapeHtml(machine.metricUnit) + '</span>' : '') +
        '</span>' +
        '</div>' +
        '<div class="' + targetBoxClass + '">' +
        '<div class="metric-label-row">' +
        '<svg width="12" height="12" aria-hidden="true"><use href="#icon-timer" /></svg>' +
        '<span class="metric-label">TARGET</span>' +
        '</div>' +
        '<span class="metric-time" id="' + escapeHtml(machine.id) + '-TARGET-TIME">' + escapeHtml(machine.targetTime) + '</span>' +
        '</div>' +
        '<div class="' + timerBoxClass + '" id="' + escapeHtml(machine.id) + '-TIMER-BOX">' +
        '<div class="metric-label-row">' +
        '<svg width="12" height="12" aria-hidden="true"><use href="#icon-timer" /></svg>' +
        '<span class="metric-label">' + escapeHtml(machine.timerLabel || 'TIMER') + '</span>' +
        '</div>' +
        '<span class="' + timerValClass + '" id="' + escapeHtml(machine.id) + '-TIMER">' + escapeHtml(machine.timerValue) + '</span>' +
        '</div>' +
        '</div>' +
        '<div class="machine-progress-track">' +
        '<div class="' + progressClass + '" id="' + escapeHtml(machine.id) + '-PROGRESS" style="width: ' + progressWidth + '%;"></div>' +
        '</div>' +
        '<div class="machine-foot">' +
        '<span class="machine-status">Status: <span class="' + statusToneClass + '">' + escapeHtml(machine.statusText) + '</span></span>' +
        '<span class="machine-op">Op: <strong>' + escapeHtml(machine.operator) + '</strong></span>' +
        '</div>' +
        '</div>' +
        '</article>' +
        this._renderSlotHTML('out', machine.trolleyOut, query, machine.id, overTarget) +
        '</div>'
      );
    }

    _renderFlowArrowHTML() {
      return (
        '<div class="flow-connector" aria-hidden="true">' +
        '<svg class="flow-arrow-svg flow-arrow-svg--horizontal" width="32" height="16" viewBox="0 0 32 16">' +
        '<line x1="2" y1="8" x2="22" y2="8" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" />' +
        '<path d="M 21 3.5 L 30 8 L 21 12.5 Z" fill="#38bdf8" />' +
        '</svg>' +
        '<svg class="flow-arrow-svg flow-arrow-svg--vertical" width="16" height="22" viewBox="0 0 16 22">' +
        '<line x1="8" y1="1" x2="8" y2="14" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2.5" />' +
        '<path d="M 3.5 13 L 8 21 L 12.5 13 Z" fill="#38bdf8" />' +
        '</svg>' +
        '</div>'
      );
    }

    _renderProduksiView() {
      var self = this;
      var query = (this._state.searchQuery || '').trim().toUpperCase();
      var stages = ['knitting', 'dyeing', 'finishing'];

      var html = this._state.lines.map(function (line) {
        var pillTone = 'line-status-pill--' + (line.statusTone || 'active');
        var buckets = { knitting: [], dyeing: [], finishing: [] };
        (line.machines || []).forEach(function (m) {
          var key = buckets[m.stage] ? m.stage : 'knitting';
          buckets[key].push(m);
        });

        var stageColsHTML = stages.map(function (stageKey, idx) {
          var list = buckets[stageKey];
          var multiClass = list.length > 1 ? ' stage-column--multi' : '';
          var emptyClass = list.length === 0 ? ' stage-column--empty' : '';
          var innerHTML = list.length
            ? list.map(function (m) { return self._renderMachineHTML(m, query); }).join('')
            : '';

          return (
            (idx > 0 ? self._renderFlowArrowHTML() : '') +
            '<div class="stage-column' + multiClass + emptyClass + '" data-stage="' + stageKey + '">' +
            innerHTML +
            '</div>'
          );
        }).join('');

        return (
          '<section class="production-line" id="' + escapeHtml(line.id) + '" aria-label="' + escapeHtml(line.name) + '">' +
          '<div class="line-sidebar">' +
          '<span class="line-name">' + escapeHtml(line.name) + '</span>' +
          '<span class="line-status-pill ' + pillTone + '">' + escapeHtml(line.status) + '</span>' +
          '</div>' +
          stageColsHTML +
          '</section>'
        );
      }).join('');

      this.dom.floorContent.innerHTML = html || '<div class="empty-state">No production lines available.</div>';
    }

    /* ------------------------------------------------------------------
       VIEW 2: TROLI STORAGE RENDERER
       ------------------------------------------------------------------ */

    _renderStorageView() {
      var self = this;
      var filter = this._state.storageFilter;
      var query = (this._state.searchQuery || '').trim().toUpperCase();

      var html = this._state.storageAreas.map(function (area) {
        var occupied = area.bays.filter(function (b) { return b.state !== 'empty'; }).length;
        var cap = area.capacity || area.bays.length;
        var occPct = pct(occupied, cap);
        var lowBattCount = area.bays.filter(function (b) { return b.state === 'alert'; }).length;

        var terisiTone = 'storage-terisi-val--green';
        var pillTone = 'storage-status-pill--normal';
        var pillLabel = 'NORMAL • ' + occPct + '%';

        if (lowBattCount > 0) {
          terisiTone = 'storage-terisi-val--sky';
          pillTone = 'storage-status-pill--alert';
          pillLabel = lowBattCount + ' LOW BATT';
        } else if (occPct >= 75) {
          terisiTone = 'storage-terisi-val--amber';
          pillTone = 'storage-status-pill--warning';
          pillLabel = 'HIGH LOAD • ' + occPct + '%';
        }

        var visibleBays = area.bays.filter(function (bay) {
          return filter === 'all' || bay.state === filter;
        });

        var baysHTML = visibleBays.length
          ? visibleBays.map(function (bay) {
            var state = bay.state || 'empty';
            var bayColor = state === 'ready' ? 'green' : (state === 'transit' ? 'yellow' : (state === 'alert' ? 'red' : 'empty'));
            var symbolHref = '#trolley-empty';
            if (state !== 'empty' && bay.trolleyId) {
              var bayFallbackLoad = bay.footLabel === 'Batch' && bay.footValue ? bay.footValue : 'Empty';
              var bayIsEmpty = self._isTrolleyEmpty(bay.trolleyId, bayFallbackLoad, bay.isEmpty);
              symbolHref = self._getTrolleySymbolHref(bayColor, bayIsEmpty);
            } else if (state === 'ready') {
              symbolHref = '#trolley-green';
            } else if (state === 'transit') {
              symbolHref = '#trolley-yellow';
            } else if (state === 'alert') {
              symbolHref = '#trolley-red';
            }

            var topRight = state === 'empty' ? 'AVAILABLE' : 'BATT ' + bay.battery + '%';
            var idText = bay.trolleyId ? bay.trolleyId : '--';

            var footHTML = escapeHtml(bay.footValue);
            if (bay.footLabel) {
              var accentClass = 'bay-foot-accent--' + state;
              footHTML = escapeHtml(bay.footLabel) + ': <span class="' + accentClass + '">' + escapeHtml(bay.footValue) + '</span>';
            }

            var bayMeta = (bay.trolleyId && self._state.trolleyMeta) ? self._state.trolleyMeta[bay.trolleyId.toUpperCase()] : null;
            var bayOrder = normalizeOrderId(bay.orderId) || normalizeOrderId(bayMeta && bayMeta.orderId);
            var bayHay = [bay.code, bay.trolleyId, bayOrder, bay.footValue].filter(Boolean).join(' ').toUpperCase();
            var bayMatches = !query || bayHay.indexOf(query) !== -1;
            var matchClass = query ? (bayMatches ? ' is-search-match' : ' is-search-dimmed') : '';

            var tooltipAttrs = state !== 'empty' && bay.trolleyId
              ? ' data-tooltip-trolley="' + escapeHtml(bay.trolleyId.toUpperCase()) + '" data-tooltip-source="storage" data-tooltip-bay="' + escapeHtml(bay.id) + '"'
              : '';

            return (
              '<article class="bay-card bay-card--' + escapeHtml(state) + matchClass + '" id="' + escapeHtml(bay.id) + '" data-area-id="' + escapeHtml(area.id) + '" data-bay-id="' + escapeHtml(bay.id) + '" data-bay-code="' + escapeHtml(bay.code) + '"' + tooltipAttrs + '>' +
              '<div class="bay-head">' +
              '<span class="bay-code">BAY ' + escapeHtml(bay.code) + '</span>' +
              '<span class="bay-batt">' + escapeHtml(topRight) + '</span>' +
              '</div>' +
              '<div class="trolley-graphic">' +
              '<svg class="trolley-svg" aria-hidden="true"><use href="' + symbolHref + '" /></svg>' +
              '</div>' +
              '<span class="bay-trolley-id">' + escapeHtml(idText) + '</span>' +
              '<div class="bay-foot">' + footHTML + '</div>' +
              '</article>'
            );
          }).join('')
          : '<div class="empty-state" style="width:100%; padding: 24px;">No bays match the current filter.</div>';

        return (
          '<section class="storage-area" id="' + escapeHtml(area.id) + '" aria-label="' + escapeHtml(area.name) + '">' +
          '<div class="storage-sidebar">' +
          '<h2 class="storage-title">' + escapeHtml(area.name) + '</h2>' +
          '<div class="storage-terisi-box">' +
          '<span class="storage-terisi-label">OCCUPIED</span>' +
          '<span class="storage-terisi-val ' + terisiTone + '">' + occupied + ' / ' + cap + ' <span class="storage-terisi-unit">Bays</span></span>' +
          '</div>' +
          '<span class="storage-status-pill ' + pillTone + '">' + escapeHtml(pillLabel) + '</span>' +
          '</div>' +
          '<div class="storage-carousel" data-carousel-wrap="' + escapeHtml(area.id) + '">' +
          '<div class="carousel-fade carousel-fade--left" aria-hidden="true"></div>' +
          '<div class="carousel-fade carousel-fade--right" aria-hidden="true"></div>' +
          '<button type="button" class="carousel-nav-btn carousel-nav-btn--left" data-carousel-area="' + escapeHtml(area.id) + '" data-carousel-dir="-1" aria-label="Scroll left ' + escapeHtml(area.name) + '">' +
          '<span class="carousel-nav-btn-inner">' +
          '<svg width="16" height="24" viewBox="0 0 16 24" aria-hidden="true"><polyline points="11,4 4,12 11,20" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
          '</span>' +
          '</button>' +
          '<div class="storage-track" data-track-area="' + escapeHtml(area.id) + '">' +
          baysHTML +
          '</div>' +
          '<button type="button" class="carousel-nav-btn carousel-nav-btn--right" data-carousel-area="' + escapeHtml(area.id) + '" data-carousel-dir="1" aria-label="Scroll right ' + escapeHtml(area.name) + '">' +
          '<span class="carousel-nav-btn-inner">' +
          '<svg width="16" height="24" viewBox="0 0 16 24" aria-hidden="true"><polyline points="5,4 12,12 5,20" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
          '</span>' +
          '</button>' +
          '</div>' +
          '</section>'
        );
      }).join('');

      this.dom.floorContent.innerHTML = html || '<div class="empty-state">No storage zones available.</div>';
    }

    _attachCarouselListeners() {
      var self = this;
      var tracks = this.dom.floorContent.querySelectorAll('.storage-track');
      tracks.forEach(function (track) {
        track.addEventListener('scroll', function () {
          self.hideTrolleyTooltip();
          self._syncCarousel(track);
        });
        if (self._resizeObserver) {
          self._resizeObserver.observe(track);
        }
        self._syncCarousel(track);
      });
    }

    _syncAllCarousels() {
      var self = this;
      var tracks = this.dom.floorContent.querySelectorAll('.storage-track');
      tracks.forEach(function (track) {
        self._syncCarousel(track);
      });
    }

    _syncCarousel(track) {
      var wrap = track.closest('.storage-carousel');
      if (!wrap) return;
      var canLeft = track.scrollLeft > 4;
      var canRight = track.scrollLeft + track.clientWidth < track.scrollWidth - 4;
      wrap.classList.toggle('can-scroll-left', canLeft);
      wrap.classList.toggle('can-scroll-right', canRight);
    }

    /* ------------------------------------------------------------------
       VIEW 3: MISSING TROLI RENDERER
       ------------------------------------------------------------------ */

    _renderMissingView() {
      var self = this;
      var filter = this._state.missingFilter;
      var query = (this._state.searchQuery || '').trim().toUpperCase();

      var filtered = this._state.missingTrolleys.filter(function (item) {
        if (filter === 'overdue' && !item.isOverdue) return false;
        if (filter === 'loaded' && !item.isLoaded) return false;
        if (filter === 'empty' && item.isLoaded) return false;
        if (filter === 'storage' && !item.fromStorage) return false;

        if (!query) return true;
        var itemMeta = (item.id && self._state.trolleyMeta) ? self._state.trolleyMeta[item.id.toUpperCase()] : null;
        var itemOrder = normalizeOrderId(item.orderId) || normalizeOrderId(itemMeta && itemMeta.orderId);
        var hay = [
          item.id,
          itemOrder,
          item.mac,
          item.lastPositionTitle,
          item.gateway,
          item.batchTitle
        ].filter(Boolean).join(' ').toUpperCase();
        return hay.indexOf(query) !== -1;
      });

      if (!filtered.length) {
        this.dom.floorContent.innerHTML = '<div class="empty-state">No missing trolleys match the current filter or search.</div>';
        return;
      }

      var html = filtered.map(function (item) {
        var sev = item.severity || 'critical';
        var trolleyHref = item.trolleyVisual === 'empty-missing' ? '#trolley-empty-missing' : '#trolley-red';
        var idBadgeTone = item.trolleyVisual === 'empty-missing' ? 'missing-id-badge--amber' : 'missing-id-badge--red';
        var panel2Tone = item.isOverdue ? ' missing-panel--purple' : '';
        var panel3Tone = item.batteryTone === 'red' ? ' missing-panel--red' : '';
        var rssiColorClass = item.rssiTone === 'green' ? 'text-emerald-bright' : 'text-amber';

        var lastSeenMainHTML = item.lastSeenMode === 'clock'
          ? '<div class="panel-clock">' + escapeHtml(item.lastSeenTitle) + ' <span class="panel-clock-tz">' + escapeHtml(item.lastSeenTz || 'WIB') + '</span></div>' +
          '<div class="panel-sub-muted">' + escapeHtml(item.lastSeenSub) + '</div>'
          : '<div class="panel-title-xl">' + escapeHtml(item.lastSeenTitle) + '</div>' +
          '<div class="panel-sub-neon">' + escapeHtml(item.lastSeenSub) + '</div>';

        var toneMap = {
          red: 'text-red',
          light: 'text-slate-light',
          sky: 'text-sky',
          amber: 'text-amber',
          purple: 'text-purple'
        };

        var battColor = item.batteryTone === 'red' ? 'red' : 'green';
        var primaryBtnClass = item.primaryActionType === 'audit' ? 'btn-action--purple' : 'btn-action--sky';

        return (
          '<article class="missing-card missing-card--' + escapeHtml(sev) + '" data-missing-id="' + escapeHtml(item.id) + '">' +
          '<div class="missing-left" data-tooltip-trolley="' + escapeHtml(item.id.toUpperCase()) + '" data-tooltip-source="missing">' +
          '<div class="trolley-graphic">' +
          '<svg class="trolley-svg" aria-hidden="true"><use href="' + trolleyHref + '" /></svg>' +
          '</div>' +
          '<span class="missing-id-badge ' + idBadgeTone + '">' + escapeHtml(item.id) + '</span>' +
          '<span class="missing-mac">MAC: ' + escapeHtml(item.mac) + '</span>' +
          '<span class="missing-status-pill missing-status-pill--' + escapeHtml(sev) + '">' +
          '<span class="missing-pill-dot missing-pill-dot--' + escapeHtml(sev) + '"></span>' +
          escapeHtml(item.pillText) +
          '</span>' +
          '</div>' +

          '<div class="missing-panels">' +
          '<!-- Panel 1: Last Position -->' +
          '<div class="missing-panel">' +
          '<div class="panel-head"><svg width="16" height="16" aria-hidden="true"><use href="#icon-pin" /></svg><span>LAST POSITION</span></div>' +
          '<div class="panel-main">' +
          '<div class="panel-title-lg">' + escapeHtml(item.lastPositionTitle) + '</div>' +
          '<div class="panel-sub-sky">' + escapeHtml(item.lastPositionSub) + '</div>' +
          '</div>' +
          '<div class="panel-meta-list">' +
          '<div class="panel-meta-line">Gateway: <strong>' + escapeHtml(item.gateway) + '</strong></div>' +
          '<div class="panel-meta-line">Last RSSI: <strong class="' + rssiColorClass + '">' + escapeHtml(item.rssiText) + '</strong></div>' +
          '</div>' +
          '</div>' +

          '<!-- Panel 2: Last Detected -->' +
          '<div class="missing-panel' + panel2Tone + '">' +
          '<div class="panel-head"><svg width="16" height="16" aria-hidden="true"><use href="#icon-clock" /></svg><span>LAST DETECTED</span></div>' +
          '<div class="panel-main">' + lastSeenMainHTML + '</div>' +
          '<div class="panel-meta-list">' +
          '<div class="panel-meta-line">' + escapeHtml(item.meta1Label) + ': <strong class="' + (toneMap[item.meta1Tone] || '') + '">' + escapeHtml(item.meta1Value) + '</strong></div>' +
          '<div class="panel-meta-line">' + escapeHtml(item.meta2Label) + ': <strong class="' + (toneMap[item.meta2Tone] || '') + '">' + escapeHtml(item.meta2Value) + '</strong></div>' +
          '</div>' +
          '</div>' +

          '<!-- Panel 3: Baterai -->' +
          '<div class="missing-panel' + panel3Tone + '">' +
          '<div class="panel-head"><svg width="17" height="16" aria-hidden="true"><use href="#kpi-icon-battery" /></svg><span>' + escapeHtml(item.batteryHeader) + '</span></div>' +
          '<div class="panel-main">' +
          '<div class="panel-batt-row">' +
          '<span class="panel-batt-pct panel-batt-pct--' + battColor + '">' + escapeHtml(item.batteryPct) + '%</span>' +
          '<span class="panel-batt-note' + (battColor === 'red' ? ' panel-batt-note--red' : '') + '">' + escapeHtml(item.batteryNote) + '</span>' +
          '</div>' +
          '<div class="panel-batt-track' + (battColor === 'red' ? ' panel-batt-track--red' : '') + '">' +
          '<div class="panel-batt-fill panel-batt-fill--' + battColor + '" style="width: ' + Math.max(4, Math.min(100, item.batteryPct || 0)) + '%;"></div>' +
          '</div>' +
          '</div>' +
          '<div class="panel-meta-list">' +
          '<div class="panel-meta-line">' + escapeHtml(item.battMeta1Label) + ': <strong class="' + (toneMap[item.battMeta1Tone] || '') + '">' + escapeHtml(item.battMeta1Value) + '</strong></div>' +
          '<div class="panel-meta-line">' + escapeHtml(item.battMeta2Label) + ': <strong>' + escapeHtml(item.battMeta2Value) + '</strong></div>' +
          '</div>' +
          '</div>' +

          '<!-- Panel 4: Load & Actions -->' +
          '<div class="missing-panel">' +
          '<div class="panel-head"><svg width="16" height="16" aria-hidden="true"><use href="#icon-radar" /></svg><span>LOAD &amp; ACTIONS</span></div>' +
          '<div class="panel-main">' +
          '<div class="panel-batch-title' + (!item.isLoaded ? ' panel-batch-title--amber' : '') + '">' + escapeHtml(item.batchTitle) + '</div>' +
          '<div class="panel-batch-sub">' + escapeHtml(item.batchSub) + '</div>' +
          '</div>' +
          '<div class="panel-actions">' +
          '<button type="button" class="btn-action ' + primaryBtnClass + '" data-missing-action="' + escapeHtml(item.primaryActionType) + '" data-trolley-id="' + escapeHtml(item.id) + '"' +
          (item.targetBay ? ' data-target-bay="' + escapeHtml(item.targetBay) + '"' : '') + '>' +
          escapeHtml(item.primaryActionLabel) +
          '</button>' +
          '<button type="button" class="btn-action btn-action--secondary" data-missing-action="resolve" data-trolley-id="' + escapeHtml(item.id) + '">' +
          escapeHtml(item.secondaryActionLabel) +
          '</button>' +
          '</div>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      }).join('');

      this.dom.floorContent.innerHTML = html;
    }
  }

  global.TrolleyDashboardController = TrolleyDashboardController;
  global.TrolleyDashboard = new TrolleyDashboardController(global.TROLLEY_INITIAL_DATA);
})(window);
