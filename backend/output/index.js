var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __publicField = (obj, key, value) => {
  __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  return value;
};

// node_modules/unenv/dist/runtime/_internal/utils.mjs
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
__name(PerformanceEntry, "PerformanceEntry");
var PerformanceMark = /* @__PURE__ */ __name(class PerformanceMark2 extends PerformanceEntry {
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
}, "PerformanceMark");
var PerformanceMeasure = class extends PerformanceEntry {
  entryType = "measure";
};
__name(PerformanceMeasure, "PerformanceMeasure");
var PerformanceResourceTiming = class extends PerformanceEntry {
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
__name(PerformanceResourceTiming, "PerformanceResourceTiming");
var PerformanceObserverEntryList = class {
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
__name(PerformanceObserverEntryList, "PerformanceObserverEntryList");
var Performance = class {
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
__name(Performance, "Performance");
var PerformanceObserver = class {
  __unenv__ = true;
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
__name(PerformanceObserver, "PerformanceObserver");
__publicField(PerformanceObserver, "supportedEntryTypes", []);
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
import { Socket } from "node:net";
var ReadStream = class extends Socket {
  fd;
  constructor(fd) {
    super();
    this.fd = fd;
  }
  isRaw = false;
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
  isTTY = false;
};
__name(ReadStream, "ReadStream");

// node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
import { Socket as Socket2 } from "node:net";
var WriteStream = class extends Socket2 {
  fd;
  constructor(fd) {
    super();
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  columns = 80;
  rows = 24;
  isTTY = false;
};
__name(WriteStream, "WriteStream");

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class extends EventEmitter {
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return "";
  }
  get versions() {
    return {};
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  ref() {
  }
  unref() {
  }
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: () => 0 });
  mainModule = void 0;
  domain = void 0;
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};
__name(Process, "Process");

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var { exit, platform, nextTick } = getBuiltinModule(
  "node:process"
);
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  nextTick
});
var {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  finalization,
  features,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  on,
  off,
  once,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// src/services/email.ts
var EmailService = class {
  apiKey;
  from;
  constructor(apiKey, from = "onboarding@resend.dev") {
    this.apiKey = apiKey;
    this.from = from;
  }
  async send(options) {
    if (!this.apiKey) {
      console.warn("EmailService: No API key provided. Email not sent.");
      return false;
    }
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          from: this.from,
          to: options.to,
          subject: options.subject,
          html: options.html
        })
      });
      if (!response.ok) {
        const error3 = await response.text();
        console.error("EmailService Error:", error3);
        return false;
      }
      return true;
    } catch (error3) {
      console.error("EmailService Exception:", error3);
      return false;
    }
  }
};
__name(EmailService, "EmailService");

// src/index.ts
var src_default = {
  async fetch(request, env2, ctx) {
    const url = new URL(request.url);
    const method = request.method;
    const userId = request.headers.get("X-User-ID");
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-User-ID"
    };
    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    try {
      if (url.pathname.startsWith("/api")) {
        if (url.pathname === "/api/users/me") {
          if (!userId)
            return new Response("Unauthorized", { status: 401, headers: corsHeaders });
          if (method === "GET") {
            let user = await env2.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
            if (!user) {
              await env2.DB.prepare("INSERT INTO users (id, role) VALUES (?, ?)").bind(userId, "client").run();
              user = await env2.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
            }
            return Response.json(user, { headers: corsHeaders });
          }
          if (method === "POST") {
            const body = await request.json();
            await env2.DB.prepare(`
              UPDATE users 
              SET name = ?, email = ?, phone_number = ?, location = ?, avatar = ?
              WHERE id = ?
            `).bind(body.name, body.email, body.phone_number, body.location, body.avatar, userId).run();
            const updatedUser = await env2.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
            return Response.json(updatedUser, { headers: corsHeaders });
          }
        }
        if (url.pathname === "/api/notifications") {
          if (!userId)
            return new Response("Unauthorized", { status: 401, headers: corsHeaders });
          if (method === "GET") {
            const { results } = await env2.DB.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50").bind(userId).all();
            return Response.json(results, { headers: corsHeaders });
          }
        }
        if (url.pathname.match(/\/api\/notifications\/[\w-]+\/read/)) {
          const id = url.pathname.split("/")[3];
          if (method === "PATCH") {
            await env2.DB.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?").bind(id, userId).run();
            return Response.json({ success: true }, { headers: corsHeaders });
          }
        }
        if (url.pathname === "/api/upload-url") {
          if (!userId)
            return new Response("Unauthorized", { status: 401, headers: corsHeaders });
          if (method === "POST") {
            const body = await request.json();
            const filename = body.filename;
            const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
            const key = `uploads/${userId}/${Date.now()}-${safeFilename}`;
            const response = await fetch("https://storage.youware.me/presign/upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ key })
            });
            const data = await response.json();
            return Response.json({ ...data, file_path: key }, { headers: corsHeaders });
          }
        }
        if (url.pathname === "/api/requests") {
          if (!userId)
            return new Response("Unauthorized", { status: 401, headers: corsHeaders });
          if (method === "GET") {
            const user = await env2.DB.prepare("SELECT role FROM users WHERE id = ?").bind(userId).first();
            const role = user?.role || "client";
            const search = url.searchParams.get("search");
            const status = url.searchParams.get("status");
            const priority = url.searchParams.get("priority");
            const startDate = url.searchParams.get("startDate");
            const endDate = url.searchParams.get("endDate");
            let query = `
              SELECT r.*, u.name as requestor_name 
              FROM requests r 
              LEFT JOIN users u ON r.user_id = u.id
              WHERE 1=1
            `;
            let params = [];
            if (role === "client") {
              query += " AND r.user_id = ?";
              params.push(userId);
            } else if (role === "technician") {
              query += " AND r.technician_id = ?";
              params.push(userId);
            }
            if (search) {
              query += " AND (r.title LIKE ? OR r.description LIKE ? OR r.id LIKE ? OR u.name LIKE ?)";
              const term = `%${search}%`;
              params.push(term, term, term, term);
            }
            if (status && status !== "all") {
              query += " AND r.status = ?";
              params.push(status);
            }
            if (priority && priority !== "all") {
              query += " AND r.priority = ?";
              params.push(priority);
            }
            if (startDate) {
              query += " AND r.created_at >= ?";
              params.push(startDate);
            }
            if (endDate) {
              query += " AND r.created_at <= ?";
              params.push(endDate + " 23:59:59");
            }
            query += " ORDER BY r.created_at DESC";
            const { results } = await env2.DB.prepare(query).bind(...params).all();
            const requestIds = results.map((r) => r.id);
            let mediaMap = {};
            if (requestIds.length > 0) {
              const placeholders = requestIds.map(() => "?").join(",");
              const { results: mediaResults } = await env2.DB.prepare(`SELECT * FROM request_media WHERE request_id IN (${placeholders})`).bind(...requestIds).all();
              mediaResults.forEach((m) => {
                if (!mediaMap[m.request_id]) {
                  mediaMap[m.request_id] = { images: [], videos: [] };
                }
                if (m.type === "image")
                  mediaMap[m.request_id].images.push(m.url);
                if (m.type === "video")
                  mediaMap[m.request_id].videos.push(m.url);
              });
            }
            const mappedResults = results.map((r) => ({
              id: r.id,
              userId: r.user_id,
              title: r.title,
              description: r.description,
              status: r.status,
              priority: r.priority,
              location: r.location,
              contactPhone: r.contact_phone,
              contactEmail: r.contact_email,
              preferredServiceTime: r.preferred_time,
              proposedServiceTime: r.proposed_time,
              isTimeConfirmed: !!r.is_time_confirmed,
              clientSignOff: !!r.client_sign_off,
              completionNotes: r.completion_notes,
              technicianNotes: r.technician_notes,
              technicianId: r.technician_id,
              requestorName: r.requestor_name,
              createdAt: r.created_at,
              updatedAt: r.updated_at,
              images: mediaMap[r.id]?.images || [],
              videos: mediaMap[r.id]?.videos || []
            }));
            return Response.json(mappedResults, { headers: corsHeaders });
          }
          if (method === "POST") {
            const body = await request.json();
            const id = crypto.randomUUID();
            await env2.DB.prepare(`
              INSERT INTO requests (id, user_id, title, description, status, priority, location, contact_phone, contact_email, preferred_time)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
              id,
              userId,
              body.title,
              body.description,
              "pending",
              body.priority,
              body.location,
              body.contactPhone || body.contact_phone,
              body.contactEmail || body.contact_email,
              body.preferredServiceTime || body.preferred_time
            ).run();
            if (body.images && Array.isArray(body.images)) {
              const stmt = env2.DB.prepare("INSERT INTO request_media (request_id, type, url, status) VALUES (?, ?, ?, ?)");
              await env2.DB.batch(body.images.map((url2) => stmt.bind(id, "image", url2, "completed")));
            }
            if (body.videos && Array.isArray(body.videos)) {
              const stmt = env2.DB.prepare("INSERT INTO request_media (request_id, type, url, status) VALUES (?, ?, ?, ?)");
              await env2.DB.batch(body.videos.map((url2) => stmt.bind(id, "video", url2, "pending")));
              ctx.waitUntil((async () => {
                await new Promise((r) => setTimeout(r, 5e3));
                await env2.DB.prepare("UPDATE request_media SET status = 'completed', transcoded_url = url WHERE request_id = ? AND type = 'video'").bind(id).run();
              })());
            }
            const newRequest = await env2.DB.prepare("SELECT * FROM requests WHERE id = ?").bind(id).first();
            const mappedRequest = {
              id: newRequest.id,
              userId: newRequest.user_id,
              title: newRequest.title,
              description: newRequest.description,
              status: newRequest.status,
              priority: newRequest.priority,
              location: newRequest.location,
              contactPhone: newRequest.contact_phone,
              contactEmail: newRequest.contact_email,
              preferredServiceTime: newRequest.preferred_time,
              createdAt: newRequest.created_at,
              updatedAt: newRequest.updated_at,
              images: body.images || [],
              videos: body.videos || []
            };
            if (mappedRequest.contactEmail) {
              const emailService = new EmailService(env2.RESEND_API_KEY || "", env2.EMAIL_FROM);
              ctx.waitUntil(emailService.send({
                to: mappedRequest.contactEmail,
                subject: `Request Received: ${mappedRequest.title}`,
                html: `<p>Hi,</p><p>We received your request: <strong>${mappedRequest.title}</strong>.</p><p>We will get back to you shortly.</p>`
              }));
            }
            const notifId = crypto.randomUUID();
            await env2.DB.prepare("INSERT INTO notifications (id, user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?, ?)").bind(notifId, userId, "Request Created", `Your request "${body.title}" has been created successfully.`, "success", `/requests/${id}`).run();
            return Response.json(mappedRequest, { headers: corsHeaders });
          }
        }
        if (url.pathname.match(/\/api\/requests\/[\w-]+/)) {
          const id = url.pathname.split("/").pop();
          if (method === "GET") {
            const request2 = await env2.DB.prepare(`
              SELECT r.*, u.name as requestor_name 
              FROM requests r 
              LEFT JOIN users u ON r.user_id = u.id
              WHERE r.id = ?
            `).bind(id).first();
            if (!request2)
              return new Response("Not Found", { status: 404, headers: corsHeaders });
            const { results: media } = await env2.DB.prepare("SELECT * FROM request_media WHERE request_id = ?").bind(id).all();
            const mediaWithUrls = await Promise.all(media.map(async (m) => {
              if (m.url.startsWith("http") && !m.url.includes("r2.cloudflarestorage"))
                return m;
              try {
                const response = await fetch("https://storage.youware.me/presign/download", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ key: m.url })
                });
                const data = await response.json();
                return { ...m, signedUrl: data.url };
              } catch (e) {
                return m;
              }
            }));
            const mappedRequest = {
              id: request2.id,
              userId: request2.user_id,
              title: request2.title,
              description: request2.description,
              status: request2.status,
              priority: request2.priority,
              location: request2.location,
              contactPhone: request2.contact_phone,
              contactEmail: request2.contact_email,
              preferredServiceTime: request2.preferred_time,
              proposedServiceTime: request2.proposed_time,
              isTimeConfirmed: !!request2.is_time_confirmed,
              clientSignOff: !!request2.client_sign_off,
              completionNotes: request2.completion_notes,
              technicianNotes: request2.technician_notes,
              technicianId: request2.technician_id,
              requestorName: request2.requestor_name,
              createdAt: request2.created_at,
              updatedAt: request2.updated_at,
              images: mediaWithUrls.filter((m) => m.type === "image").map((m) => m.signedUrl || m.url),
              videos: mediaWithUrls.filter((m) => m.type === "video").map((m) => ({
                url: m.signedUrl || m.url,
                status: m.status || "completed",
                transcodedUrl: m.transcoded_url
              }))
            };
            return Response.json(mappedRequest, { headers: corsHeaders });
          }
          if (method === "PATCH") {
            const body = await request.json();
            const updates = [];
            const params = [];
            const fieldMap = {
              status: "status",
              technicianId: "technician_id",
              proposedServiceTime: "proposed_time",
              isTimeConfirmed: "is_time_confirmed",
              clientSignOff: "client_sign_off",
              completionNotes: "completion_notes",
              technicianNotes: "technician_notes",
              preferredServiceTime: "preferred_time"
            };
            for (const [key, val] of Object.entries(body)) {
              if (fieldMap[key]) {
                updates.push(`${fieldMap[key]} = ?`);
                if (typeof val === "boolean") {
                  params.push(val ? 1 : 0);
                } else {
                  params.push(val);
                }
              }
            }
            if (updates.length > 0) {
              updates.push('updated_at = datetime("now")');
              params.push(id);
              await env2.DB.prepare(`UPDATE requests SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
            }
            const updated = await env2.DB.prepare("SELECT * FROM requests WHERE id = ?").bind(id).first();
            if (body.status && updated.contact_email) {
              const emailService = new EmailService(env2.RESEND_API_KEY || "", env2.EMAIL_FROM);
              ctx.waitUntil(emailService.send({
                to: updated.contact_email,
                subject: `Request Update: ${updated.title}`,
                html: `<p>Your request status has been updated to: <strong>${body.status}</strong>.</p>`
              }));
            }
            if (body.status) {
              const notifId = crypto.randomUUID();
              await env2.DB.prepare("INSERT INTO notifications (id, user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?, ?)").bind(notifId, updated.user_id, "Status Update", `Your request "${updated.title}" is now ${body.status}.`, "info", `/requests/${id}`).run();
            }
            return Response.json(updated, { headers: corsHeaders });
          }
        }
        if (url.pathname === "/api/technicians") {
          const { results } = await env2.DB.prepare("SELECT * FROM users WHERE role = 'technician'").all();
          return Response.json(results, { headers: corsHeaders });
        }
        if (url.pathname.startsWith("/api/admin/users")) {
          if (!userId)
            return new Response("Unauthorized", { status: 401, headers: corsHeaders });
          const currentUser = await env2.DB.prepare("SELECT role FROM users WHERE id = ?").bind(userId).first();
          if (currentUser?.role !== "admin") {
            return new Response("Forbidden", { status: 403, headers: corsHeaders });
          }
          if (url.pathname === "/api/admin/users" && method === "GET") {
            const { results } = await env2.DB.prepare("SELECT * FROM users ORDER BY created_at DESC").all();
            const mappedUsers = results.map((u) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              phoneNumber: u.phone_number,
              location: u.location,
              avatar: u.avatar,
              is2FAEnabled: !!u.is_2fa_enabled,
              createdAt: u.created_at
            }));
            return Response.json(mappedUsers, { headers: corsHeaders });
          }
          if (url.pathname === "/api/admin/users" && method === "POST") {
            const body = await request.json();
            const id = crypto.randomUUID();
            await env2.DB.prepare(`
              INSERT INTO users (id, name, email, role, is_2fa_enabled)
              VALUES (?, ?, ?, ?, ?)
            `).bind(
              id,
              body.name,
              body.email,
              body.role || "client",
              1
            ).run();
            const newUser = await env2.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
            const mappedUser = {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
              phoneNumber: newUser.phone_number,
              location: newUser.location,
              avatar: newUser.avatar,
              is2FAEnabled: !!newUser.is_2fa_enabled,
              createdAt: newUser.created_at
            };
            return Response.json(mappedUser, { headers: corsHeaders });
          }
          const match = url.pathname.match(/\/api\/admin\/users\/([\w-]+)/);
          if (match) {
            const targetId = match[1];
            if (method === "DELETE") {
              await env2.DB.prepare("DELETE FROM users WHERE id = ?").bind(targetId).run();
              return new Response(null, { status: 204, headers: corsHeaders });
            }
            if (url.pathname.endsWith("/reset-password") && method === "POST") {
              return Response.json({ success: true }, { headers: corsHeaders });
            }
          }
        }
      }
      return new Response("Not Found", { status: 404, headers: corsHeaders });
    } catch (e) {
      return new Response(e.message, { status: 500, headers: corsHeaders });
    }
  }
};
export {
  src_default as default
};
//# sourceMappingURL=index.js.map
