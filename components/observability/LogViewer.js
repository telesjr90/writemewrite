"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogViewer = void 0;
const react_1 = __importStar(require("react"));
const logging_1 = require("../../services/logging");
const LogViewer = () => {
    const [filters, setFilters] = (0, react_1.useState)({});
    const logs = logging_1.logging.getLogs();
    const updateFilters = (update) => {
        setFilters(prev => ({ ...prev, ...update }));
    };
    const logStats = (0, react_1.useMemo)(() => {
        return {
            totalLogs: logs.length,
            byLevel: logs.reduce((acc, log) => {
                acc[log.level] = (acc[log.level] || 0) + 1;
                return acc;
            }, {}),
            errorRate: logs.filter(log => log.level === logging_1.LogLevel.ERROR).length / logs.length,
            timeRange: {
                start: Math.min(...logs.map(log => log.timestamp)),
                end: Math.max(...logs.map(log => log.timestamp))
            }
        };
    }, [logs]);
    const exportLogs = (format) => {
        const data = format === 'json'
            ? JSON.stringify(filteredLogs, null, 2)
            : convertLogsToCSV(filteredLogs);
        const blob = new Blob([data], { type: `text/${format}` });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `logs-export.${format}`;
        a.click();
        URL.revokeObjectURL(url);
    };
    const convertLogsToCSV = (logs) => {
        const headers = ['Timestamp', 'Level', 'Message', 'Context', 'User ID'];
        const rows = logs.map(log => [
            new Date(log.timestamp).toISOString(),
            log.level,
            log.message,
            JSON.stringify(log.context || ''),
            log.userId || ''
        ]);
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    };
    const filteredLogs = (0, react_1.useMemo)(() => {
        let filtered = logs;
        if (filters.level) {
            filtered = filtered.filter(log => log.level === filters.level);
        }
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(log => log.message.toLowerCase().includes(searchLower) ||
                JSON.stringify(log.context).toLowerCase().includes(searchLower));
        }
        if (filters.timeRange) {
            const timeLimit = Date.now() - getTimeRangeInMs(filters.timeRange);
            filtered = filtered.filter(log => log.timestamp >= timeLimit);
        }
        return filtered;
    }, [logs, filters]);
    const getTimeRangeInMs = (range) => {
        switch (range) {
            case '1h': return 60 * 60 * 1000;
            case '6h': return 6 * 60 * 60 * 1000;
            case '24h': return 24 * 60 * 60 * 1000;
            case '7d': return 7 * 24 * 60 * 60 * 1000;
            default: return 60 * 60 * 1000;
        }
    };
    const getLevelColor = (level) => {
        switch (level) {
            case logging_1.LogLevel.ERROR: return 'text-red-600 bg-red-50';
            case logging_1.LogLevel.WARN: return 'text-yellow-600 bg-yellow-50';
            case logging_1.LogLevel.INFO: return 'text-blue-600 bg-blue-50';
            case logging_1.LogLevel.DEBUG: return 'text-gray-600 bg-gray-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };
    return (<div className="space-y-4">
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Total Logs</div>
          <div className="text-2xl font-bold">{logStats.totalLogs}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Error Rate</div>
          <div className={`text-2xl font-bold ${logStats.errorRate > 0.05 ? 'text-red-600' : 'text-green-600'}`}>
            {(logStats.errorRate * 100).toFixed(1)}%
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Time Range</div>
          <div className="text-sm">
            {new Date(logStats.timeRange.start).toLocaleString()} -
            {new Date(logStats.timeRange.end).toLocaleString()}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-600">Export</div>
          <div className="flex space-x-2 mt-2">
            <button onClick={() => exportLogs('json')} className="px-2 py-1 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100">
              JSON
            </button>
            <button onClick={() => exportLogs('csv')} className="px-2 py-1 text-sm bg-green-50 text-green-600 rounded hover:bg-green-100">
              CSV
            </button>
          </div>
        </div>
      </div>

      <div className="flex space-x-4">
        <select value={filters.level || ''} onChange={(e) => updateFilters({ level: e.target.value || undefined })} className="px-2 py-1 border rounded">
          <option value="">All Levels</option>
          {Object.values(logging_1.LogLevel).map(level => (<option key={level} value={level}>{level.toUpperCase()}</option>))}
        </select>
        <input type="text" placeholder="Search logs..." value={filters.search || ''} onChange={(e) => updateFilters({ search: e.target.value })} className="px-2 py-1 border rounded flex-1"/>
        <select value={filters.timeRange || '1h'} onChange={(e) => updateFilters({ timeRange: e.target.value })} className="px-2 py-1 border rounded">
          <option value="1h">Last Hour</option>
          <option value="6h">Last 6 Hours</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-auto max-h-[600px]">
        {filteredLogs.length > 0 ? (<div className="divide-y">
            {filteredLogs.map((log, index) => (<div key={index} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(log.level)}`}>
                    {log.level.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm">{log.message}</div>
                {log.context && (<pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-auto">
                    {JSON.stringify(log.context, null, 2)}
                  </pre>)}
                {log.userId && (<div className="mt-2 text-xs text-gray-500">
                    User ID: {log.userId}
                  </div>)}
              </div>))}
          </div>) : (<div className="p-8 text-center text-gray-500">
            No logs found matching the current filters
          </div>)}
      </div>
    </div>);
};
exports.LogViewer = LogViewer;
