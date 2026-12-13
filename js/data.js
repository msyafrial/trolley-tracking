/**
 * Initial seed dataset mirroring produksi.svg, storage.svg, and missing.svg.
 * Exposed globally as window.TROLLEY_INITIAL_DATA.
 */
(function (global) {
  'use strict';

  global.TROLLEY_INITIAL_DATA = {
    activeTab: 'produksi',
    searchQuery: '',
    storageFilter: 'all',
    missingFilter: 'all',

    kpi: {
      orders: { total: 51, proses: 35, finish: 16 },
      trolleys: { total: 63, used: 53, unused: 10 },
      machines: { total: 19, active: 18, inactive: 1 },
      sensors: { total: 38, online: 36, offline: 2 },
      lowBattery: { nodes: 3, maxNodes: 15 }
    },

    lines: [
      {
        id: 'line-1',
        name: 'LINE 01',
        status: 'ACTIVE',
        statusTone: 'active',
        machines: [
          {
            id: 'L1-M1',
            stage: 'knitting',
            title: 'MACHINE 1 • KNITTING',
            code: 'KNT-01',
            material: 'Cotton 30s',
            led: 'green',
            orderId: 'ORD-080',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-080',
            metricUnit: '',
            targetTime: '01:45',
            timerLabel: 'TIMER',
            timerValue: '01:24',
            progressPct: 78,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Budi',
            trolleyIn: {
              id: 'TR-101',
              color: 'green',
              queue: 2,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-111', orderId: 'ORD-081', color: 'green', batch: '#ORD-2026-081', material: 'Cotton 30s', waitTime: '6 min', battery: 94 },
                { id: 'TR-112', orderId: 'ORD-082', color: 'green', batch: '#ORD-2026-082', material: 'Cotton 30s', waitTime: '2 min', battery: 89 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L1-M2',
            stage: 'dyeing',
            title: 'MACHINE 2A • DYEING',
            code: 'DYE-01A',
            material: 'Navy #14',
            led: 'green',
            orderId: 'ORD-084',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-084',
            metricUnit: '',
            targetTime: '01:20',
            timerLabel: 'TIMER',
            timerValue: '00:48',
            progressPct: 62,
            statusText: 'Dyeing Cycle',
            statusTone: 'green',
            operator: 'Sari',
            trolleyIn: {
              id: 'TR-104',
              color: 'red',
              queue: 3,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-113', orderId: 'ORD-085', color: 'red', batch: '#ORD-2026-085', material: 'Navy #14', waitTime: '18 min', battery: 72 },
                { id: 'TR-114', orderId: 'ORD-086', color: 'green', batch: '#ORD-2026-086', material: 'Navy #14', waitTime: '11 min', battery: 86 },
                { id: 'TR-115', orderId: 'ORD-087', color: 'green', batch: '#ORD-2026-087', material: 'Sky #04', waitTime: '4 min', battery: 95 }
              ]
            },
            trolleyOut: { id: 'TR-105', color: 'green', sensorOnline: true }
          },
          {
            id: 'L1-M2B',
            stage: 'dyeing',
            title: 'MACHINE 2B • DYEING',
            code: 'DYE-01B',
            material: 'Maroon #22',
            led: 'green',
            orderId: 'ORD-088',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-088',
            metricUnit: '',
            targetTime: '01:25',
            timerLabel: 'TIMER',
            timerValue: '00:54',
            progressPct: 64,
            statusText: 'Dyeing Cycle',
            statusTone: 'green',
            operator: 'Rina',
            trolleyIn: {
              id: 'TR-106',
              color: 'green',
              queue: 1,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-116', orderId: 'ORD-088', color: 'green', batch: '#ORD-2026-088', material: 'Maroon #22', waitTime: '5 min', battery: 91 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L1-M3',
            stage: 'finishing',
            title: 'MACHINE 3 • FINISHING',
            code: 'FIN-01',
            material: 'Stenter',
            led: 'green',
            orderId: 'ORD-083',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-083',
            metricUnit: '',
            targetTime: '02:20',
            timerLabel: 'TIMER',
            timerValue: '02:34',
            progressPct: 100,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Dimas',
            trolleyIn: { id: null, color: 'empty', queue: 0, sensorOnline: true, queueItems: [] },
            trolleyOut: { id: 'TR-109', color: 'green', sensorOnline: true }
          }
        ]
      },
      {
        id: 'line-2',
        name: 'LINE 02',
        status: 'ACTIVE',
        statusTone: 'active',
        machines: [
          {
            id: 'L2-M1',
            stage: 'knitting',
            title: 'MACHINE 1 • KNITTING',
            code: 'KNT-02',
            material: 'Poly Mesh',
            led: 'green',
            orderId: 'ORD-090',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-090',
            metricUnit: '',
            targetTime: '02:00',
            timerLabel: 'TIMER',
            timerValue: '00:52',
            progressPct: 45,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Raka',
            trolleyIn: { id: null, color: 'empty', queue: 0, sensorOnline: true, queueItems: [] },
            trolleyOut: { id: 'TR-202', color: 'green', sensorOnline: true }
          },
          {
            id: 'L2-M2',
            stage: 'dyeing',
            title: 'MACHINE 2 • DYEING',
            code: 'DYE-02',
            material: 'Setup',
            led: 'amber',
            status: 'standby',
            standby: true,
            orderId: 'ORD-091',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-091',
            metricUnit: '',
            targetTime: '01:30',
            timerLabel: 'IDLE',
            timerValue: '00:14',
            progressPct: 0,
            statusText: 'Standby / Loading',
            statusTone: 'amber',
            operator: 'Nia',
            trolleyIn: {
              id: 'TR-203',
              color: 'green',
              queue: 2,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-211', orderId: 'ORD-091', color: 'green', batch: '#ORD-2026-091', material: 'Cream #02', waitTime: '14 min', battery: 83 },
                { id: 'TR-212', orderId: 'ORD-093', color: 'green', batch: '#ORD-2026-093', material: 'Sand #05', waitTime: '7 min', battery: 90 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: false }
          },
          {
            id: 'L2-M3',
            stage: 'finishing',
            title: 'MACHINE 3 • FINISHING',
            code: 'FIN-02',
            material: 'Heat Set',
            led: 'green',
            orderId: 'ORD-094',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-094',
            metricUnit: '',
            targetTime: '02:00',
            timerLabel: 'TIMER',
            timerValue: '01:05',
            progressPct: 54,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Bayu',
            trolleyIn: {
              id: 'TR-207',
              color: 'green',
              queue: 1,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-213', orderId: 'ORD-094', color: 'green', batch: '#ORD-2026-094', material: 'Heat Set', waitTime: '4 min', battery: 93 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          }
        ]
      },
      {
        id: 'line-3',
        name: 'LINE 03',
        status: 'ACTIVE',
        statusTone: 'active',
        machines: [
          {
            id: 'L3-M1',
            stage: 'knitting',
            title: 'MACHINE 1 • KNITTING',
            code: 'KNT-03',
            material: 'Spandex',
            led: 'green',
            orderId: 'ORD-095',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-095',
            metricUnit: '',
            targetTime: '02:10',
            timerLabel: 'TIMER',
            timerValue: '01:49',
            progressPct: 84,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Eko',
            trolleyIn: {
              id: 'TR-301',
              color: 'green',
              queue: 1,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-311', orderId: 'ORD-095', color: 'green', batch: '#ORD-2026-095', material: 'Spandex', waitTime: '12 min', battery: 79 }
              ]
            },
            trolleyOut: { id: 'TR-302', color: 'red', sensorOnline: true }
          },
          {
            id: 'L3-M2',
            stage: 'dyeing',
            title: 'MACHINE 2 • DYEING',
            code: 'DYE-03',
            material: 'Off / Idle',
            status: 'inactive',
            inactive: true,
            led: 'gray',
            orderId: '-',
            metricLabel: 'ORDER ID',
            metricValue: '-',
            metricUnit: '',
            targetTime: '01:25',
            timerLabel: 'OFF',
            timerValue: '00:00',
            progressPct: 0,
            statusText: 'Inactive',
            statusTone: 'gray',
            operator: '-',
            trolleyIn: { id: null, color: 'empty', queue: 0, sensorOnline: true, queueItems: [] },
            trolleyOut: { id: null, color: 'empty', sensorOnline: false }
          },
          {
            id: 'L3-M3',
            stage: 'finishing',
            title: 'MACHINE 3 • FINISHING',
            code: 'FIN-03',
            material: 'Packing',
            led: 'green',
            orderId: 'ORD-098',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-098',
            metricUnit: '',
            targetTime: '02:15',
            timerLabel: 'TIMER',
            timerValue: '01:36',
            progressPct: 71,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Agus',
            trolleyIn: {
              id: 'TR-306',
              color: 'green',
              queue: 2,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-312', orderId: 'ORD-098', color: 'green', batch: '#ORD-2026-098', material: 'Packing', waitTime: '9 min', battery: 92 },
                { id: 'TR-313', orderId: 'ORD-099', color: 'green', batch: '#ORD-2026-099', material: 'Packing', waitTime: '3 min', battery: 88 }
              ]
            },
            trolleyOut: { id: 'TR-308', color: 'red', sensorOnline: true }
          }
        ]
      },
      {
        id: 'line-4',
        name: 'LINE 04',
        status: 'ACTIVE',
        statusTone: 'active',
        machines: [
          {
            id: 'L4-M1A',
            stage: 'knitting',
            title: 'MACHINE 1A • KNITTING',
            code: 'KNT-04A',
            material: 'Cotton 24s',
            led: 'green',
            orderId: 'ORD-101',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-101',
            metricUnit: '',
            targetTime: '01:50',
            timerLabel: 'TIMER',
            timerValue: '01:10',
            progressPct: 64,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Andi',
            trolleyIn: {
              id: 'TR-701',
              color: 'green',
              queue: 1,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-721', orderId: 'ORD-101', color: 'green', batch: '#ORD-2026-101', material: 'Cotton 24s', waitTime: '5 min', battery: 96 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L4-M1B',
            stage: 'knitting',
            title: 'MACHINE 1B • KNITTING',
            code: 'KNT-04B',
            material: 'Fleece 280',
            led: 'green',
            orderId: 'ORD-102',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-102',
            metricUnit: '',
            targetTime: '02:05',
            timerLabel: 'TIMER',
            timerValue: '01:32',
            progressPct: 74,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Hendra',
            trolleyIn: {
              id: 'TR-702',
              color: 'green',
              queue: 2,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-722', orderId: 'ORD-102', color: 'green', batch: '#ORD-2026-102', material: 'Fleece 280', waitTime: '11 min', battery: 81 },
                { id: 'TR-723', orderId: 'ORD-103', color: 'green', batch: '#ORD-2026-103', material: 'Fleece 280', waitTime: '3 min', battery: 94 }
              ]
            },
            trolleyOut: { id: 'TR-703', color: 'green', sensorOnline: true }
          },
          {
            id: 'L4-M2A',
            stage: 'dyeing',
            title: 'MACHINE 2A • DYEING',
            code: 'DYE-04A',
            material: 'Charcoal #09',
            led: 'green',
            orderId: 'ORD-104',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-104',
            metricUnit: '',
            targetTime: '01:35',
            timerLabel: 'TIMER',
            timerValue: '00:58',
            progressPct: 61,
            statusText: 'Dyeing Cycle',
            statusTone: 'green',
            operator: 'Maya',
            trolleyIn: {
              id: 'TR-704',
              color: 'green',
              queue: 1,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-724', orderId: 'ORD-104', color: 'green', batch: '#ORD-2026-104', material: 'Charcoal #09', waitTime: '6 min', battery: 90 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L4-M2B',
            stage: 'dyeing',
            title: 'MACHINE 2B • DYEING',
            code: 'DYE-04B',
            material: 'Royal #03',
            led: 'green',
            orderId: 'ORD-105',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-105',
            metricUnit: '',
            targetTime: '01:30',
            timerLabel: 'TIMER',
            timerValue: '00:44',
            progressPct: 49,
            statusText: 'Dyeing Cycle',
            statusTone: 'green',
            operator: 'Dian',
            trolleyIn: {
              id: 'TR-707',
              color: 'green',
              queue: 2,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-725', orderId: 'ORD-105', color: 'green', batch: '#ORD-2026-105', material: 'Royal #03', waitTime: '13 min', battery: 77 },
                { id: 'TR-726', orderId: 'ORD-106', color: 'green', batch: '#ORD-2026-106', material: 'Royal #03', waitTime: '5 min', battery: 92 }
              ]
            },
            trolleyOut: { id: 'TR-708', color: 'green', sensorOnline: true }
          },
          {
            id: 'L4-M2C',
            stage: 'dyeing',
            title: 'MACHINE 2C • DYEING',
            code: 'DYE-04C',
            material: 'Burgundy #18',
            led: 'green',
            orderId: 'ORD-107',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-107',
            metricUnit: '',
            targetTime: '01:20',
            timerLabel: 'TIMER',
            timerValue: '01:28',
            progressPct: 100,
            statusText: 'Dyeing Cycle',
            statusTone: 'green',
            operator: 'Rizky',
            trolleyIn: {
              id: 'TR-709',
              color: 'red',
              queue: 3,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-727', orderId: 'ORD-107', color: 'red', batch: '#ORD-2026-107', material: 'Burgundy #18', waitTime: '21 min', battery: 68 },
                { id: 'TR-728', orderId: 'ORD-108', color: 'green', batch: '#ORD-2026-108', material: 'Burgundy #18', waitTime: '14 min', battery: 84 },
                { id: 'TR-729', orderId: 'ORD-109', color: 'green', batch: '#ORD-2026-109', material: 'Wine #12', waitTime: '6 min', battery: 91 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L4-M2D',
            stage: 'dyeing',
            title: 'MACHINE 2D • DYEING',
            code: 'DYE-04D',
            material: 'Setup',
            led: 'amber',
            status: 'standby',
            standby: true,
            orderId: 'ORD-110',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-110',
            metricUnit: '',
            targetTime: '01:30',
            timerLabel: 'IDLE',
            timerValue: '00:11',
            progressPct: 0,
            statusText: 'Standby / Loading',
            statusTone: 'amber',
            operator: 'Putri',
            trolleyIn: {
              id: 'TR-710',
              color: 'green',
              queue: 1,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-730', orderId: 'ORD-110', color: 'green', batch: '#ORD-2026-110', material: 'Setup', waitTime: '10 min', battery: 85 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L4-M2E',
            stage: 'dyeing',
            title: 'MACHINE 2E • DYEING',
            code: 'DYE-04E',
            material: 'Sage #11',
            led: 'green',
            orderId: 'ORD-109',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-109',
            metricUnit: '',
            targetTime: '01:40',
            timerLabel: 'TIMER',
            timerValue: '01:12',
            progressPct: 72,
            statusText: 'Dyeing Cycle',
            statusTone: 'green',
            operator: 'Lina',
            trolleyIn: { id: null, color: 'empty', queue: 0, sensorOnline: true, queueItems: [] },
            trolleyOut: { id: 'TR-711', color: 'green', sensorOnline: true }
          },
          {
            id: 'L4-M3A',
            stage: 'finishing',
            title: 'MACHINE 3A • FINISHING',
            code: 'FIN-04A',
            material: 'Compactor',
            led: 'green',
            orderId: 'ORD-111',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-111',
            metricUnit: '',
            targetTime: '02:00',
            timerLabel: 'TIMER',
            timerValue: '01:12',
            progressPct: 60,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Tono',
            trolleyIn: {
              id: 'TR-705',
              color: 'green',
              queue: 2,
              sensorOnline: true,
              queueItems: [
                { id: 'TR-731', orderId: 'ORD-111', color: 'green', batch: '#ORD-2026-111', material: 'Compactor', waitTime: '15 min', battery: 80 },
                { id: 'TR-732', orderId: 'ORD-112', color: 'green', batch: '#ORD-2026-112', material: 'Compactor', waitTime: '4 min', battery: 93 }
              ]
            },
            trolleyOut: { id: null, color: 'empty', sensorOnline: true }
          },
          {
            id: 'L4-M3B',
            stage: 'finishing',
            title: 'MACHINE 3B • FINISHING',
            code: 'FIN-04B',
            material: 'Calender',
            led: 'green',
            orderId: 'ORD-112',
            metricLabel: 'ORDER ID',
            metricValue: 'ORD-112',
            metricUnit: '',
            targetTime: '02:10',
            timerLabel: 'TIMER',
            timerValue: '01:44',
            progressPct: 80,
            statusText: 'Running Normal',
            statusTone: 'green',
            operator: 'Fajar',
            trolleyIn: { id: null, color: 'empty', queue: 0, sensorOnline: true, queueItems: [] },
            trolleyOut: { id: 'TR-706', color: 'green', sensorOnline: true }
          }
        ]
      }
    ],

    storageAreas: [
      {
        id: 'storage-area-1',
        name: 'STORAGE A',
        capacity: 8,
        bays: [
          { id: 'SA-B1', code: 'A-01', state: 'ready', trolleyId: 'TR-401', battery: 96, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SA-B2', code: 'A-02', state: 'ready', trolleyId: 'TR-402', battery: 91, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SA-B3', code: 'A-03', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SA-B4', code: 'A-04', state: 'ready', trolleyId: 'TR-404', battery: 88, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SA-B5', code: 'A-05', state: 'ready', trolleyId: 'TR-405', battery: 84, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SA-B6', code: 'A-06', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SA-B7', code: 'A-07', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SA-B8', code: 'A-08', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' }
        ]
      },
      {
        id: 'storage-area-2',
        name: 'STORAGE B',
        capacity: 8,
        bays: [
          { id: 'SB-B1', code: 'B-01', state: 'transit', trolleyId: 'TR-501', orderId: 'ORD-113', battery: 78, footLabel: 'Batch', footValue: 'Cotton 30s' },
          { id: 'SB-B2', code: 'B-02', state: 'transit', trolleyId: 'TR-502', orderId: 'ORD-114', battery: 82, footLabel: 'Batch', footValue: 'Poly Mesh' },
          { id: 'SB-B3', code: 'B-03', state: 'ready', trolleyId: 'TR-503', battery: 94, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SB-B4', code: 'B-04', state: 'transit', trolleyId: 'TR-504', orderId: 'ORD-115', battery: 74, footLabel: 'Batch', footValue: 'Spandex' },
          { id: 'SB-B5', code: 'B-05', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SB-B6', code: 'B-06', state: 'ready', trolleyId: 'TR-506', battery: 89, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SB-B7', code: 'B-07', state: 'transit', trolleyId: 'TR-507', orderId: 'ORD-116', battery: 81, footLabel: 'Batch', footValue: 'Cotton 24s' },
          { id: 'SB-B8', code: 'B-08', state: 'ready', trolleyId: 'TR-508', battery: 92, footLabel: 'Status', footValue: 'Ready' }
        ]
      },
      {
        id: 'storage-area-3',
        name: 'STORAGE C',
        capacity: 8,
        bays: [
          { id: 'SC-B1', code: 'C-01', state: 'ready', trolleyId: 'TR-601', battery: 95, footLabel: 'Status', footValue: 'Ready' },
          { id: 'SC-B2', code: 'C-02', state: 'alert', trolleyId: 'TR-602', battery: 12, footLabel: 'Status', footValue: 'Replace Battery' },
          { id: 'SC-B3', code: 'C-03', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SC-B4', code: 'C-04', state: 'alert', trolleyId: 'TR-604', battery: 15, footLabel: 'Status', footValue: 'Replace Battery' },
          { id: 'SC-B5', code: 'C-05', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SC-B6', code: 'C-06', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SC-B7', code: 'C-07', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' },
          { id: 'SC-B8', code: 'C-08', state: 'empty', trolleyId: null, battery: null, footLabel: '', footValue: 'Empty Parking Slot' }
        ]
      }
    ],

    missingTrolleys: [
      {
        id: 'TR-108',
        mac: 'D4:A9:1C:82:08',
        orderId: '-',
        severity: 'overdue',
        isOverdue: true,
        isLoaded: true,
        fromStorage: false,
        trolleyVisual: 'red',
        pillText: 'OVERDUE • 3D 4H',
        lastPositionTitle: 'LINE 01 • MACHINE 2 OUT',
        lastPositionSub: 'Dyeing Zone (DYE-01 Out)',
        gateway: 'SG10-GW-02 (Dyeing)',
        rssiText: '-89 dBm (Weak Signal)',
        rssiTone: 'amber',
        lastSeenTitle: '08 Dec 2026 • 06:42',
        lastSeenSub: 'Lost 3 days 4 hours 16 min ago',
        lastSeenMode: 'date',
        meta1Label: 'Pool Status',
        meta1Value: 'Suspended (Inactive)',
        meta1Tone: 'red',
        meta2Label: 'Direction',
        meta2Value: 'Toward Shipping Gate',
        meta2Tone: 'light',
        batteryHeader: 'LAST BATTERY',
        batteryPct: 84,
        batteryNote: '(As of 08 Dec)',
        batteryTone: 'green',
        battMeta1Label: 'Probable Cause',
        battMeta1Value: 'Left Building / Sub-Con',
        battMeta1Tone: 'purple',
        battMeta2Label: 'Beacon',
        battMeta2Value: 'MOKO H4 Pro',
        batchTitle: 'Batch: #ORD-2026-089',
        batchSub: 'Cotton 30s Navy • Op: Sari',
        primaryActionLabel: 'View Audit Log',
        primaryActionType: 'audit',
        secondaryActionLabel: 'Mark Found & Reactivate',
        targetBay: null,
        auditLogs: [
          { time: '08 Dec 06:42', event: 'Last detected by SG10-GW-02 (-89 dBm)' },
          { time: '08 Dec 06:39', event: 'Exited TROLLEY OUT slot at DYE-01 (Line 01)' },
          { time: '09 Dec 06:42', event: 'Auto-escalation > 24 Hours (Suspended from Pool)' }
        ]
      },
      {
        id: 'TR-404',
        mac: 'D4:A9:1C:82:44',
        orderId: '-',
        severity: 'warning',
        isOverdue: false,
        isLoaded: false,
        fromStorage: true,
        trolleyVisual: 'empty-missing',
        pillText: 'LOST • 24M',
        lastPositionTitle: 'STORAGE A • BAY A-04',
        lastPositionSub: 'Ready Trolley Parking Bay',
        gateway: 'SG10-GW-03 (Storage A)',
        rssiText: '-62 dBm (Strong at Bay)',
        rssiTone: 'green',
        lastSeenTitle: '10:34:04',
        lastSeenTz: 'WIB',
        lastSeenSub: '11 Dec 2026 • 24 minutes ago',
        lastSeenMode: 'clock',
        meta1Label: 'Park Duration',
        meta1Value: '01:42 at Bay A-04',
        meta1Tone: 'light',
        meta2Label: 'Prior State',
        meta2Value: 'Standby at Storage Bay',
        meta2Tone: 'sky',
        batteryHeader: 'BEACON BATTERY',
        batteryPct: 88,
        batteryNote: '(3.01 V • Normal)',
        batteryTone: 'green',
        battMeta1Label: 'Probable Cause',
        battMeta1Value: 'Obstructed / Out of Zone',
        battMeta1Tone: 'amber',
        battMeta2Label: 'Action',
        battMeta2Value: 'Inspect Bay A-04',
        batchTitle: 'Load: Empty (No Batch)',
        batchSub: 'Unassigned to any production order',
        primaryActionLabel: 'Locate Bay A-04 in Storage',
        primaryActionType: 'locateBay',
        secondaryActionLabel: 'Mark Found & Clear Bay',
        targetBay: 'A-04',
        auditLogs: [
          { time: '10:34:04 WIB', event: 'Signal lost from SG10-GW-03 (Bay A-04)' },
          { time: '08:52:10 WIB', event: 'Parked at STORAGE A • BAY A-04' }
        ]
      },
      {
        id: 'TR-205',
        mac: 'D4:A9:1C:82:19',
        orderId: '-',
        severity: 'critical',
        isOverdue: false,
        isLoaded: true,
        fromStorage: true,
        trolleyVisual: 'red',
        pillText: 'LOST • 13M',
        lastPositionTitle: 'STORAGE B • BAY B-02',
        lastPositionSub: 'Center Transit Zone',
        gateway: 'SG10-GW-04 (Storage B)',
        rssiText: '-64 dBm (Stable)',
        rssiTone: 'green',
        lastSeenTitle: '10:45:11',
        lastSeenTz: 'WIB',
        lastSeenSub: '11 Dec 2026 • 13 minutes ago',
        lastSeenMode: 'clock',
        meta1Label: 'Park Duration',
        meta1Value: '00:50 at Bay B-02',
        meta1Tone: 'light',
        meta2Label: 'Prior State',
        meta2Value: 'Transit Buffer',
        meta2Tone: 'amber',
        batteryHeader: 'BEACON BATTERY',
        batteryPct: 4,
        batteryNote: '(2.12 V • Depleted)',
        batteryTone: 'red',
        battMeta1Label: 'Probable Cause',
        battMeta1Value: 'Beacon Battery Depleted',
        battMeta1Tone: 'amber',
        battMeta2Label: 'Action',
        battMeta2Value: 'Replace Battery at Bay B-02',
        batchTitle: 'Batch: #ORD-2026-092',
        batchSub: 'Poly Mesh • Op: Nia',
        primaryActionLabel: 'Locate Bay B-02 in Storage',
        primaryActionType: 'locateBay',
        secondaryActionLabel: 'Mark Found & Reset',
        targetBay: 'B-02',
        auditLogs: [
          { time: '10:45:11 WIB', event: 'Last packet from SG10-GW-04 (Batt 2.12 V • 4%)' },
          { time: '09:55:00 WIB', event: 'Entered Transit Buffer STORAGE B • BAY B-02' }
        ]
      }
    ],

    trolleyMeta: {
      // Line 01 (Slot IN/OUT + Queue)
      'TR-101': { major: 101, minor: 1, orderId: 'ORD-080', battery: 92, tone: 'ok', status: 'In Slot IN of KNT-01', load: 'Cotton 30s (Batch #080)', lastDetect: '11 Dec 2026 • 18:48:12' },
      'TR-104': { major: 101, minor: 4, orderId: 'ORD-084', battery: 84, tone: 'danger', status: 'Wrong slot at DYE-01A IN (expected DYE-01B)', load: 'Navy #14 • 185 kg', lastDetect: '11 Dec 2026 • 18:48:10' },
      'TR-105': { major: 101, minor: 5, orderId: 'ORD-084', battery: 76, tone: 'ok', status: 'In Slot OUT of DYE-01A', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:09' },
      'TR-106': { major: 101, minor: 6, orderId: 'ORD-088', battery: 88, tone: 'ok', status: 'In Slot IN of DYE-01B', load: 'Maroon #22 • 160 kg', lastDetect: '11 Dec 2026 • 18:48:11' },
      'TR-109': { major: 101, minor: 9, orderId: 'ORD-083', battery: 91, tone: 'warn', status: 'In Slot OUT of FIN-01', load: 'Finish Roll QC Passed', lastDetect: '11 Dec 2026 • 18:48:18' },
      'TR-111': { major: 101, minor: 11, orderId: 'ORD-081', battery: 94, tone: 'ok', status: 'Queued at KNT-01', load: 'Cotton 30s (#ORD-081)', lastDetect: '11 Dec 2026 • 18:47:55' },
      'TR-112': { major: 101, minor: 12, orderId: 'ORD-082', battery: 89, tone: 'ok', status: 'Queued at KNT-01', load: 'Cotton 30s (#ORD-082)', lastDetect: '11 Dec 2026 • 18:48:04' },
      'TR-113': { major: 101, minor: 13, orderId: 'ORD-085', battery: 72, tone: 'danger', status: 'Wrong queue at DYE-01A (expected DYE-01B)', load: 'Navy #14 (#ORD-085)', lastDetect: '11 Dec 2026 • 18:47:30' },
      'TR-114': { major: 101, minor: 14, orderId: 'ORD-086', battery: 86, tone: 'ok', status: 'Queued at DYE-01A', load: 'Navy #14 (#ORD-086)', lastDetect: '11 Dec 2026 • 18:47:48' },
      'TR-115': { major: 101, minor: 15, orderId: 'ORD-087', battery: 95, tone: 'ok', status: 'Queued at DYE-01A', load: 'Sky #04 (#ORD-087)', lastDetect: '11 Dec 2026 • 18:48:02' },
      'TR-116': { major: 101, minor: 16, orderId: 'ORD-088', battery: 91, tone: 'ok', status: 'Queued at DYE-01B', load: 'Maroon #22 (#ORD-088)', lastDetect: '11 Dec 2026 • 18:48:01' },

      // Line 02 (Slot IN/OUT + Queue)
      'TR-202': { major: 102, minor: 2, orderId: 'ORD-090', battery: 90, tone: 'ok', status: 'In Slot OUT of KNT-02', load: 'Polyester Rib 20s', lastDetect: '11 Dec 2026 • 18:48:07' },
      'TR-203': { major: 102, minor: 3, orderId: 'ORD-091', battery: 85, tone: 'ok', status: 'In Slot IN of DYE-02', load: 'Cream #02 • 150 kg', lastDetect: '11 Dec 2026 • 18:47:59' },
      'TR-207': { major: 102, minor: 7, orderId: 'ORD-094', battery: 87, tone: 'ok', status: 'In Slot IN of FIN-02', load: 'Heat Set Roll • 140 kg', lastDetect: '11 Dec 2026 • 18:48:13' },
      'TR-211': { major: 102, minor: 11, orderId: 'ORD-091', battery: 83, tone: 'ok', status: 'Queued at DYE-02', load: 'Cream #02 (#ORD-091)', lastDetect: '11 Dec 2026 • 18:47:40' },
      'TR-212': { major: 102, minor: 12, orderId: 'ORD-093', battery: 90, tone: 'ok', status: 'Queued at DYE-02', load: 'Sand #05 (#ORD-093)', lastDetect: '11 Dec 2026 • 18:47:52' },
      'TR-213': { major: 102, minor: 13, orderId: 'ORD-094', battery: 93, tone: 'ok', status: 'Queued at FIN-02', load: 'Heat Set (#ORD-094)', lastDetect: '11 Dec 2026 • 18:48:03' },

      // Line 03 (Slot IN/OUT + Queue)
      'TR-301': { major: 103, minor: 1, orderId: 'ORD-095', battery: 79, tone: 'ok', status: 'In Slot IN of KNT-03', load: 'Spandex 40s • 110 kg', lastDetect: '11 Dec 2026 • 18:48:02' },
      'TR-302': { major: 103, minor: 2, orderId: 'ORD-095', battery: 64, tone: 'danger', status: 'Wrong route at KNT-03 OUT (expected DYE-02)', load: 'Spandex Roll (Hold)', lastDetect: '11 Dec 2026 • 18:48:04' },
      'TR-306': { major: 103, minor: 6, orderId: 'ORD-098', battery: 86, tone: 'ok', status: 'In Slot IN of FIN-03', load: 'Mixed Packing Batch', lastDetect: '11 Dec 2026 • 18:48:17' },
      'TR-308': { major: 103, minor: 8, orderId: 'ORD-098', battery: 58, tone: 'danger', status: 'Wrong route at FIN-03 OUT (expected Storage A)', load: 'Remaining Roll QC Pending', lastDetect: '11 Dec 2026 • 18:48:19' },
      'TR-311': { major: 103, minor: 11, orderId: 'ORD-095', battery: 79, tone: 'ok', status: 'Queued at KNT-03', load: 'Spandex (#ORD-095)', lastDetect: '11 Dec 2026 • 18:47:44' },
      'TR-312': { major: 103, minor: 12, orderId: 'ORD-098', battery: 92, tone: 'ok', status: 'Queued at FIN-03', load: 'Packing (#ORD-098)', lastDetect: '11 Dec 2026 • 18:47:50' },
      'TR-313': { major: 103, minor: 13, orderId: 'ORD-099', battery: 88, tone: 'ok', status: 'Queued at FIN-03', load: 'Packing (#ORD-099)', lastDetect: '11 Dec 2026 • 18:48:06' },

      // Line 04 (Slot IN/OUT + Queue)
      'TR-701': { major: 104, minor: 1, orderId: 'ORD-101', battery: 93, tone: 'ok', status: 'In Slot IN of KNT-04A', load: 'Cotton 24s • 170 kg', lastDetect: '11 Dec 2026 • 18:48:20' },
      'TR-702': { major: 104, minor: 2, orderId: 'ORD-102', battery: 84, tone: 'ok', status: 'In Slot IN of KNT-04B', load: 'Fleece 280 • 195 kg', lastDetect: '11 Dec 2026 • 18:48:18' },
      'TR-703': { major: 104, minor: 3, orderId: 'ORD-102', battery: 89, tone: 'ok', status: 'In Slot OUT of KNT-04B', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:19' },
      'TR-704': { major: 104, minor: 4, orderId: 'ORD-104', battery: 91, tone: 'ok', status: 'In Slot IN of DYE-04A', load: 'Charcoal #09 • 165 kg', lastDetect: '11 Dec 2026 • 18:48:15' },
      'TR-705': { major: 104, minor: 5, orderId: 'ORD-111', battery: 87, tone: 'ok', status: 'In Slot IN of FIN-04A', load: 'Compactor Roll 210 kg', lastDetect: '11 Dec 2026 • 18:48:21' },
      'TR-706': { major: 104, minor: 6, orderId: 'ORD-112', battery: 94, tone: 'ok', status: 'In Slot OUT of FIN-04B', load: 'Compactor Finish QC', lastDetect: '11 Dec 2026 • 18:48:22' },
      'TR-707': { major: 104, minor: 7, orderId: 'ORD-105', battery: 82, tone: 'ok', status: 'In Slot IN of DYE-04B', load: 'Royal #03 • 175 kg', lastDetect: '11 Dec 2026 • 18:48:14' },
      'TR-708': { major: 104, minor: 8, orderId: 'ORD-105', battery: 88, tone: 'ok', status: 'In Slot OUT of DYE-04B', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:15' },
      'TR-709': { major: 104, minor: 9, orderId: 'ORD-107', battery: 71, tone: 'danger', status: 'Wrong slot at DYE-04C IN (expected DYE-04B)', load: 'Burgundy #18 (Over Target)', lastDetect: '11 Dec 2026 • 18:48:12' },
      'TR-710': { major: 104, minor: 10, orderId: 'ORD-110', battery: 86, tone: 'ok', status: 'In Slot IN of DYE-04D', load: 'Olive #11 • 130 kg', lastDetect: '11 Dec 2026 • 18:48:08' },
      'TR-711': { major: 104, minor: 11, orderId: 'ORD-109', battery: 92, tone: 'ok', status: 'In Slot OUT of DYE-04E', load: 'Stenter Roll Ready to Pack', lastDetect: '11 Dec 2026 • 18:48:12' },
      'TR-721': { major: 104, minor: 21, orderId: 'ORD-101', battery: 96, tone: 'ok', status: 'Queued at KNT-04A', load: 'Cotton 24s (#ORD-101)', lastDetect: '11 Dec 2026 • 18:48:05' },
      'TR-722': { major: 104, minor: 22, orderId: 'ORD-102', battery: 81, tone: 'ok', status: 'Queued at KNT-04B', load: 'Fleece 280 (#ORD-102)', lastDetect: '11 Dec 2026 • 18:47:54' },
      'TR-723': { major: 104, minor: 23, orderId: 'ORD-103', battery: 94, tone: 'ok', status: 'Queued at KNT-04B', load: 'Fleece 280 (#ORD-103)', lastDetect: '11 Dec 2026 • 18:48:09' },
      'TR-724': { major: 104, minor: 24, orderId: 'ORD-104', battery: 90, tone: 'ok', status: 'Queued at DYE-04A', load: 'Charcoal #09 (#ORD-104)', lastDetect: '11 Dec 2026 • 18:48:01' },
      'TR-725': { major: 104, minor: 25, orderId: 'ORD-105', battery: 77, tone: 'ok', status: 'Queued at DYE-04B', load: 'Royal #03 (#ORD-105)', lastDetect: '11 Dec 2026 • 18:47:46' },
      'TR-726': { major: 104, minor: 26, orderId: 'ORD-106', battery: 92, tone: 'ok', status: 'Queued at DYE-04B', load: 'Royal #03 (#ORD-106)', lastDetect: '11 Dec 2026 • 18:48:03' },
      'TR-727': { major: 104, minor: 27, orderId: 'ORD-107', battery: 68, tone: 'danger', status: 'Wrong queue at DYE-04C (expected DYE-04A)', load: 'Burgundy #18 (#ORD-107)', lastDetect: '11 Dec 2026 • 18:47:28' },
      'TR-728': { major: 104, minor: 28, orderId: 'ORD-108', battery: 84, tone: 'ok', status: 'Queued at DYE-04C', load: 'Burgundy #18 (#ORD-108)', lastDetect: '11 Dec 2026 • 18:47:42' },
      'TR-729': { major: 104, minor: 29, orderId: 'ORD-109', battery: 91, tone: 'ok', status: 'Queued at DYE-04C', load: 'Wine #12 (#ORD-109)', lastDetect: '11 Dec 2026 • 18:48:00' },
      'TR-730': { major: 104, minor: 30, orderId: 'ORD-110', battery: 85, tone: 'ok', status: 'Queued at DYE-04D', load: 'Setup (#ORD-110)', lastDetect: '11 Dec 2026 • 18:47:51' },
      'TR-731': { major: 104, minor: 31, orderId: 'ORD-111', battery: 80, tone: 'ok', status: 'Queued at FIN-04A', load: 'Compactor (#ORD-111)', lastDetect: '11 Dec 2026 • 18:47:38' },
      'TR-732': { major: 104, minor: 32, orderId: 'ORD-112', battery: 93, tone: 'ok', status: 'Queued at FIN-04A', load: 'Compactor (#ORD-112)', lastDetect: '11 Dec 2026 • 18:48:07' },

      // Storage Areas A, B, C
      'TR-401': { major: 201, minor: 1, orderId: '-', battery: 96, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:11' },
      'TR-402': { major: 201, minor: 2, orderId: '-', battery: 91, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:09' },
      'TR-404': { major: 201, minor: 4, orderId: '-', battery: 88, tone: 'warn', status: 'Signal lost at Bay A-04', load: 'Empty', lastDetect: '11 Dec 2026 • 10:34:04' },
      'TR-405': { major: 201, minor: 5, orderId: '-', battery: 84, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:05' },
      'TR-501': { major: 202, minor: 1, orderId: 'ORD-113', battery: 78, tone: 'warn', status: 'En route to DYE-01A Slot IN', load: 'Cotton 30s (Greige)', lastDetect: '11 Dec 2026 • 18:47:58' },
      'TR-502': { major: 202, minor: 2, orderId: 'ORD-114', battery: 82, tone: 'warn', status: 'En route to DYE-02 Slot IN', load: 'Poly Mesh Roll', lastDetect: '11 Dec 2026 • 18:48:00' },
      'TR-503': { major: 202, minor: 3, orderId: '-', battery: 94, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:12' },
      'TR-504': { major: 202, minor: 4, orderId: 'ORD-115', battery: 74, tone: 'warn', status: 'En route to DYE-03 Slot IN', load: 'Spandex Batch #07', lastDetect: '11 Dec 2026 • 18:47:55' },
      'TR-506': { major: 202, minor: 6, orderId: '-', battery: 89, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:10' },
      'TR-507': { major: 202, minor: 7, orderId: 'ORD-116', battery: 81, tone: 'warn', status: 'En route to FIN-04A Slot OUT', load: 'Cotton 24s Roll', lastDetect: '11 Dec 2026 • 18:48:02' },
      'TR-508': { major: 202, minor: 8, orderId: '-', battery: 92, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:14' },
      'TR-601': { major: 203, minor: 1, orderId: '-', battery: 95, tone: 'ok', status: 'Ready for use', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:16' },
      'TR-602': { major: 203, minor: 2, orderId: '-', battery: 12, tone: 'danger', status: 'Critical battery — replace battery', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:01' },
      'TR-604': { major: 203, minor: 4, orderId: '-', battery: 15, tone: 'danger', status: 'Critical battery — replace battery', load: 'Empty', lastDetect: '11 Dec 2026 • 18:48:03' },

      // Missing Trolleys (extra entries not already listed)
      'TR-108': { major: 101, minor: 8, orderId: '-', battery: 84, tone: 'danger', status: 'Exited DYE-01A Slot OUT (Overdue 3D 4H)', load: 'Cotton 30s Navy', lastDetect: '08 Dec 2026 • 06:42' },
      'TR-205': { major: 102, minor: 5, orderId: '-', battery: 4, tone: 'danger', status: 'Beacon battery depleted at Bay B-02', load: 'Poly Mesh', lastDetect: '11 Dec 2026 • 10:45:11' }
    },

    sensorMeta: {
      // Line 01
      'L1-M1:in':  { sensorId: 'A3F91C04', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.101', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:12' },
      'L1-M1:out': { sensorId: '7B24E8D1', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.102', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:15' },
      'L1-M2:in':  { sensorId: '4C80F219', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.103', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:10' },
      'L1-M2:out': { sensorId: 'D912A5E7', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.104', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:09' },
      'L1-M2B:in': { sensorId: '1E6B743A', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.105', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:11' },
      'L1-M2B:out':{ sensorId: 'F0539B82', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.106', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:14' },
      'L1-M3:in':  { sensorId: '62D84E9F', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.107', firmware: 'v2.4.9', lastConnected: '11 Dec 2026 • 18:48:16' },
      'L1-M3:out': { sensorId: '9A47C310', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.108', firmware: 'v2.4.9', lastConnected: '11 Dec 2026 • 18:48:18' },

      // Line 02
      'L2-M1:in':  { sensorId: '38E15B6C', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.109', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:05' },
      'L2-M1:out': { sensorId: 'C70F2A4D', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.110', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:07' },
      'L2-M2:in':  { sensorId: '51B983E2', model: 'AR27', connection: 'WIFI',     ip: '192.168.10.111', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:47:59' },
      'L2-M2:out': { sensorId: 'E462D907', model: 'AR27', connection: 'WIFI',     ip: '192.168.10.112', firmware: 'v2.4.6', lastConnected: '11 Dec 2026 • 16:12:05' },
      'L2-M3:in':  { sensorId: '2F9A06C5', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.113', firmware: 'v2.4.9', lastConnected: '11 Dec 2026 • 18:48:13' },
      'L2-M3:out': { sensorId: '8D35F4B8', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.114', firmware: 'v2.4.9', lastConnected: '11 Dec 2026 • 18:48:11' },

      // Line 03
      'L3-M1:in':  { sensorId: 'B17C6E23', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.115', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:02' },
      'L3-M1:out': { sensorId: '09A438DF', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.116', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:48:04' },
      'L3-M2:in':  { sensorId: '76E2C194', model: 'AR27', connection: 'WIFI',     ip: '192.168.10.117', firmware: 'v2.4.8', lastConnected: '11 Dec 2026 • 18:47:56' },
      'L3-M2:out': { sensorId: 'DC489F02', model: 'AR27', connection: 'WIFI',     ip: '192.168.10.118', firmware: 'v2.4.5', lastConnected: '11 Dec 2026 • 15:47:30' },
      'L3-M3:in':  { sensorId: '43F0B75E', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.119', firmware: 'v2.4.9', lastConnected: '11 Dec 2026 • 18:48:17' },
      'L3-M3:out': { sensorId: '95218A6B', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.120', firmware: 'v2.4.9', lastConnected: '11 Dec 2026 • 18:48:19' },

      // Line 04
      'L4-M1A:in':  { sensorId: '6A1DE309', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.121', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:20' },
      'L4-M1A:out': { sensorId: 'F83407C2', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.122', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:20' },
      'L4-M1B:in':  { sensorId: '14C695BA', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.123', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:18' },
      'L4-M1B:out': { sensorId: 'E2074D81', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.124', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:19' },
      'L4-M2A:in':  { sensorId: '59B3F1E6', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.125', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:15' },
      'L4-M2A:out': { sensorId: '81DA204F', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.126', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:16' },
      'L4-M2B:in':  { sensorId: '3F65C874', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.127', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:14' },
      'L4-M2B:out': { sensorId: 'C0927E35', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.128', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:15' },
      'L4-M2C:in':  { sensorId: '27E8B41D', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.129', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:12' },
      'L4-M2C:out': { sensorId: 'A84169F0', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.130', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:13' },
      'L4-M2D:in':  { sensorId: '7D0F52A3', model: 'AR27', connection: 'WIFI',     ip: '192.168.10.131', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:08' },
      'L4-M2D:out': { sensorId: 'B58C3E67', model: 'AR27', connection: 'WIFI',     ip: '192.168.10.132', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:09' },
      'L4-M2E:in':  { sensorId: '04A7D92E', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.133', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:11' },
      'L4-M2E:out': { sensorId: '61F380C9', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.134', firmware: 'v3.0.0', lastConnected: '11 Dec 2026 • 18:48:12' },
      'L4-M3A:in':  { sensorId: '9E2B4715', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.135', firmware: 'v3.0.1', lastConnected: '11 Dec 2026 • 18:48:21' },
      'L4-M3A:out': { sensorId: 'D350A89C', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.136', firmware: 'v3.0.1', lastConnected: '11 Dec 2026 • 18:48:21' },
      'L4-M3B:in':  { sensorId: '4B79F620', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.137', firmware: 'v3.0.1', lastConnected: '11 Dec 2026 • 18:48:22' },
      'L4-M3B:out': { sensorId: '86C1E4D3', model: 'AR27', connection: 'ETHERNET', ip: '192.168.10.138', firmware: 'v3.0.1', lastConnected: '11 Dec 2026 • 18:48:22' }
    },

    orderMeta: {
      'ORD-080': { material: 'Cotton 30s', colorName: 'Sky #04', colorHex: '#38bdf8', startedAt: '11 Dec 2026 • 17:20', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-081': { material: 'Cotton 30s', colorName: 'Navy #14', colorHex: '#1e3a8a', startedAt: '11 Dec 2026 • 18:10', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-082': { material: 'Cotton 30s', colorName: 'Olive #08', colorHex: '#65a30d', startedAt: '11 Dec 2026 • 18:18', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01B', finishing: 'FIN-01' } },
      'ORD-083': { material: 'Cotton 30s', colorName: 'Teal #06', colorHex: '#0d9488', startedAt: '11 Dec 2026 • 14:40', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-084': { material: 'Cotton 30s', colorName: 'Navy #14', colorHex: '#1e3a8a', startedAt: '11 Dec 2026 • 16:05', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-085': { material: 'Cotton 30s', colorName: 'Navy #14', colorHex: '#1e3a8a', startedAt: '11 Dec 2026 • 17:02', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-086': { material: 'Cotton 30s', colorName: 'Navy #14', colorHex: '#1e3a8a', startedAt: '11 Dec 2026 • 17:15', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-087': { material: 'Cotton 30s', colorName: 'Sky #04', colorHex: '#38bdf8', startedAt: '11 Dec 2026 • 17:28', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-088': { material: 'Cotton 30s', colorName: 'Maroon #22', colorHex: '#881337', startedAt: '11 Dec 2026 • 15:58', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01B', finishing: 'FIN-01' } },

      'ORD-090': { material: 'Poly Mesh', colorName: 'Royal #03', colorHex: '#2563eb', startedAt: '11 Dec 2026 • 17:45', route: { lineId: 'line-2', lineName: 'LINE 02', knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' } },
      'ORD-091': { material: 'Poly Mesh', colorName: 'Coral #19', colorHex: '#f97316', startedAt: '11 Dec 2026 • 16:40', route: { lineId: 'line-2', lineName: 'LINE 02', knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' } },
      'ORD-093': { material: 'Poly Mesh', colorName: 'Emerald #05', colorHex: '#10b981', startedAt: '11 Dec 2026 • 17:08', route: { lineId: 'line-2', lineName: 'LINE 02', knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' } },
      'ORD-094': { material: 'Poly Mesh', colorName: 'Charcoal #09', colorHex: '#334155', startedAt: '11 Dec 2026 • 15:10', route: { lineId: 'line-2', lineName: 'LINE 02', knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' } },

      'ORD-095': { material: 'Spandex', colorName: 'Black #02', colorHex: '#18181b', startedAt: '11 Dec 2026 • 16:50', route: { lineId: 'line-3', lineName: 'LINE 03', knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' } },
      'ORD-096': { material: 'Spandex', colorName: 'Olive #08', colorHex: '#65a30d', startedAt: '11 Dec 2026 • 16:12', route: { lineId: 'line-3', lineName: 'LINE 03', knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' } },
      'ORD-098': { material: 'Spandex', colorName: 'Cream #12', colorHex: '#fef3c7', startedAt: '11 Dec 2026 • 14:48', route: { lineId: 'line-3', lineName: 'LINE 03', knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' } },
      'ORD-099': { material: 'Spandex', colorName: 'Burgundy #18', colorHex: '#9f1239', startedAt: '11 Dec 2026 • 16:35', route: { lineId: 'line-3', lineName: 'LINE 03', knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' } },

      'ORD-101': { material: 'Cotton 24s', colorName: 'Mustard #21', colorHex: '#eab308', startedAt: '11 Dec 2026 • 17:30', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04A', dyeing: 'DYE-04A', finishing: 'FIN-04A' } },
      'ORD-102': { material: 'Fleece 280', colorName: 'Slate #07', colorHex: '#64748b', startedAt: '11 Dec 2026 • 17:12', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04B', finishing: 'FIN-04B' } },
      'ORD-103': { material: 'Fleece 280', colorName: 'Forest #16', colorHex: '#15803d', startedAt: '11 Dec 2026 • 18:05', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04B', finishing: 'FIN-04B' } },
      'ORD-104': { material: 'Fleece 280', colorName: 'Charcoal #09', colorHex: '#334155', startedAt: '11 Dec 2026 • 16:00', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04A', finishing: 'FIN-04A' } },
      'ORD-105': { material: 'Cotton 24s', colorName: 'Royal #03', colorHex: '#2563eb', startedAt: '11 Dec 2026 • 16:18', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04A', dyeing: 'DYE-04B', finishing: 'FIN-04B' } },
      'ORD-106': { material: 'Cotton 24s', colorName: 'Cobalt #10', colorHex: '#3b82f6', startedAt: '11 Dec 2026 • 17:14', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04A', dyeing: 'DYE-04B', finishing: 'FIN-04A' } },
      'ORD-107': { material: 'Fleece 280', colorName: 'Burgundy #18', colorHex: '#9f1239', startedAt: '11 Dec 2026 • 15:20', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04C', finishing: 'FIN-04A' } },
      'ORD-108': { material: 'Fleece 280', colorName: 'Plum #24', colorHex: '#7e22ce', startedAt: '11 Dec 2026 • 17:06', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04C', finishing: 'FIN-04B' } },
      'ORD-109': { material: 'Cotton 24s', colorName: 'Sage #11', colorHex: '#84cc16', startedAt: '11 Dec 2026 • 15:48', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04A', dyeing: 'DYE-04E', finishing: 'FIN-04B' } },
      'ORD-110': { material: 'Fleece 280', colorName: 'Crimson #20', colorHex: '#dc2626', startedAt: '11 Dec 2026 • 16:42', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04D', finishing: 'FIN-04B' } },
      'ORD-111': { material: 'Cotton 24s', colorName: 'White #01', colorHex: '#f8fafc', startedAt: '11 Dec 2026 • 15:02', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04A', dyeing: 'DYE-04A', finishing: 'FIN-04A' } },
      'ORD-112': { material: 'Fleece 280', colorName: 'Mocha #13', colorHex: '#92400e', startedAt: '11 Dec 2026 • 14:25', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04B', dyeing: 'DYE-04E', finishing: 'FIN-04B' } },

      'ORD-113': { material: 'Cotton 30s', colorName: 'Denim #15', colorHex: '#1d4ed8', startedAt: '11 Dec 2026 • 17:04', route: { lineId: 'line-1', lineName: 'LINE 01', knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' } },
      'ORD-114': { material: 'Poly Mesh', colorName: 'Amber #17', colorHex: '#f59e0b', startedAt: '11 Dec 2026 • 17:16', route: { lineId: 'line-2', lineName: 'LINE 02', knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' } },
      'ORD-115': { material: 'Spandex', colorName: 'Violet #23', colorHex: '#8b5cf6', startedAt: '11 Dec 2026 • 17:22', route: { lineId: 'line-3', lineName: 'LINE 03', knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' } },
      'ORD-116': { material: 'Cotton 24s', colorName: 'Tosca #06', colorHex: '#14b8a6', startedAt: '11 Dec 2026 • 16:08', route: { lineId: 'line-4', lineName: 'LINE 04', knitting: 'KNT-04A', dyeing: 'DYE-04A', finishing: 'FIN-04A' } }
    },

    completedOrders: [
      { orderId: 'ORD-079', lineId: 'line-1', lineName: 'LINE 01', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-01', material: 'Cotton 30s', colorName: 'Sky #04', colorHex: '#38bdf8', startedAt: '11 Dec 2026 • 14:05', route: { knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' }, trolleyCount: 2, operator: 'Dimas', completedAt: '11 Dec 2026 • 18:24' },
      { orderId: 'ORD-078', lineId: 'line-4', lineName: 'LINE 04', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-04B', material: 'Fleece 280', colorName: 'Charcoal #09', colorHex: '#334155', startedAt: '11 Dec 2026 • 13:50', route: { knitting: 'KNT-04B', dyeing: 'DYE-04B', finishing: 'FIN-04B' }, trolleyCount: 2, operator: 'Fajar', completedAt: '11 Dec 2026 • 18:10' },
      { orderId: 'ORD-077', lineId: 'line-2', lineName: 'LINE 02', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-02', material: 'Poly Mesh', colorName: 'Royal #03', colorHex: '#2563eb', startedAt: '11 Dec 2026 • 13:30', route: { knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' }, trolleyCount: 2, operator: 'Bayu', completedAt: '11 Dec 2026 • 17:52' },
      { orderId: 'ORD-076', lineId: 'line-4', lineName: 'LINE 04', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-04A', material: 'Cotton 24s', colorName: 'Tosca #06', colorHex: '#14b8a6', startedAt: '11 Dec 2026 • 13:15', route: { knitting: 'KNT-04A', dyeing: 'DYE-04A', finishing: 'FIN-04A' }, trolleyCount: 3, operator: 'Tono', completedAt: '11 Dec 2026 • 17:38' },
      { orderId: 'ORD-075', lineId: 'line-3', lineName: 'LINE 03', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-03', material: 'Spandex', colorName: 'Black #02', colorHex: '#18181b', startedAt: '11 Dec 2026 • 12:45', route: { knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' }, trolleyCount: 2, operator: 'Agus', completedAt: '11 Dec 2026 • 17:15' },
      { orderId: 'ORD-074', lineId: 'line-1', lineName: 'LINE 01', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-01', material: 'Cotton 30s', colorName: 'Navy #14', colorHex: '#1e3a8a', startedAt: '11 Dec 2026 • 12:20', route: { knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' }, trolleyCount: 2, operator: 'Dimas', completedAt: '11 Dec 2026 • 16:48' },
      { orderId: 'ORD-073', lineId: 'line-4', lineName: 'LINE 04', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-04B', material: 'Fleece 280', colorName: 'Burgundy #18', colorHex: '#9f1239', startedAt: '11 Dec 2026 • 11:55', route: { knitting: 'KNT-04B', dyeing: 'DYE-04C', finishing: 'FIN-04B' }, trolleyCount: 2, operator: 'Fajar', completedAt: '11 Dec 2026 • 16:22' },
      { orderId: 'ORD-072', lineId: 'line-2', lineName: 'LINE 02', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-02', material: 'Ribbing #02', colorName: 'Cream #12', colorHex: '#fef3c7', startedAt: '11 Dec 2026 • 11:25', route: { knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' }, trolleyCount: 1, operator: 'Bayu', completedAt: '11 Dec 2026 • 15:54' },
      { orderId: 'ORD-071', lineId: 'line-3', lineName: 'LINE 03', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-03', material: 'Spandex', colorName: 'Olive #08', colorHex: '#65a30d', startedAt: '11 Dec 2026 • 11:00', route: { knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' }, trolleyCount: 2, operator: 'Agus', completedAt: '11 Dec 2026 • 15:28' },
      { orderId: 'ORD-070', lineId: 'line-4', lineName: 'LINE 04', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-04A', material: 'Cotton 24s', colorName: 'Royal #03', colorHex: '#2563eb', startedAt: '11 Dec 2026 • 10:25', route: { knitting: 'KNT-04A', dyeing: 'DYE-04B', finishing: 'FIN-04A' }, trolleyCount: 2, operator: 'Tono', completedAt: '11 Dec 2026 • 14:50' },
      { orderId: 'ORD-069', lineId: 'line-1', lineName: 'LINE 01', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-01', material: 'Cotton 30s', colorName: 'Maroon #22', colorHex: '#881337', startedAt: '11 Dec 2026 • 09:50', route: { knitting: 'KNT-01', dyeing: 'DYE-01B', finishing: 'FIN-01' }, trolleyCount: 2, operator: 'Dimas', completedAt: '11 Dec 2026 • 14:15' },
      { orderId: 'ORD-068', lineId: 'line-2', lineName: 'LINE 02', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-02', material: 'Poly Mesh', colorName: 'Emerald #05', colorHex: '#10b981', startedAt: '11 Dec 2026 • 09:15', route: { knitting: 'KNT-02', dyeing: 'DYE-02', finishing: 'FIN-02' }, trolleyCount: 2, operator: 'Bayu', completedAt: '11 Dec 2026 • 13:42' },
      { orderId: 'ORD-067', lineId: 'line-4', lineName: 'LINE 04', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-04B', material: 'Fleece 280', colorName: 'Mocha #13', colorHex: '#92400e', startedAt: '11 Dec 2026 • 08:40', route: { knitting: 'KNT-04B', dyeing: 'DYE-04E', finishing: 'FIN-04B' }, trolleyCount: 3, operator: 'Fajar', completedAt: '11 Dec 2026 • 13:08' },
      { orderId: 'ORD-066', lineId: 'line-3', lineName: 'LINE 03', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-03', material: 'Spandex', colorName: 'Violet #23', colorHex: '#8b5cf6', startedAt: '11 Dec 2026 • 08:10', route: { knitting: 'KNT-03', dyeing: 'DYE-03', finishing: 'FIN-03' }, trolleyCount: 2, operator: 'Agus', completedAt: '11 Dec 2026 • 12:36' },
      { orderId: 'ORD-065', lineId: 'line-1', lineName: 'LINE 01', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-01', material: 'Cotton 30s', colorName: 'White #01', colorHex: '#f8fafc', startedAt: '11 Dec 2026 • 07:35', route: { knitting: 'KNT-01', dyeing: 'DYE-01A', finishing: 'FIN-01' }, trolleyCount: 2, operator: 'Dimas', completedAt: '11 Dec 2026 • 11:55' },
      { orderId: 'ORD-064', lineId: 'line-4', lineName: 'LINE 04', stage: 'finishing', stageLabel: 'Finishing', machineCode: 'FIN-04A', material: 'Cotton 24s', colorName: 'Sage #11', colorHex: '#84cc16', startedAt: '11 Dec 2026 • 06:55', route: { knitting: 'KNT-04A', dyeing: 'DYE-04E', finishing: 'FIN-04A' }, trolleyCount: 2, operator: 'Tono', completedAt: '11 Dec 2026 • 11:18' }
    ]
  };
})(window);

