import React, { useState, useMemo } from 'react';
import { tracing } from '../../services/tracing';

export const TraceViewer: React.FC = () => {
  const [selectedSpanId, setSelectedSpanId] = useState<string>();
  const spans = tracing.getCompletedSpans();

  const spanTree = useMemo(() => {
    const tree: Record<string, any> = {};
    spans.forEach(span => {
      if (!span.parentId) {
        tree[span.id] = { ...span, children: [] };
      } else if (tree[span.parentId]) {
        tree[span.parentId].children.push(span);
      }
    });
    return tree;
  }, [spans]);

  const renderSpan = (span: any, depth = 0) => (
    <div
      key={span.id}
      className={`p-2 cursor-pointer hover:bg-gray-50 ${
        selectedSpanId === span.id ? 'bg-blue-50' : ''
      }`}
      style={{ marginLeft: `${depth * 20}px` }}
      onClick={() => setSelectedSpanId(span.id)}
    >
      <div className="flex justify-between items-center">
        <div className="font-medium">{span.name}</div>
        <div className="text-sm text-gray-500">
          {((span.endTime - span.startTime) || 0).toFixed(2)}ms
        </div>
      </div>
      {span.children?.map((child: any) => renderSpan(child, depth + 1))}
    </div>
  );

  const selectedSpan = spans.find(s => s.id === selectedSpanId);

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-2 bg-white rounded-lg shadow overflow-auto max-h-[600px]">
        {Object.values(spanTree).map(span => renderSpan(span))}
      </div>
      {selectedSpan && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium mb-4">Span Details</h3>
          <dl className="space-y-2">
            <dt className="text-sm text-gray-500">Name</dt>
            <dd>{selectedSpan.name}</dd>
            <dt className="text-sm text-gray-500">Duration</dt>
            <dd>{((selectedSpan.endTime - selectedSpan.startTime) || 0).toFixed(2)}ms</dd>
            <dt className="text-sm text-gray-500">Status</dt>
            <dd>{selectedSpan.status}</dd>
            <dt className="text-sm text-gray-500">Attributes</dt>
            <dd>
              <pre className="text-sm bg-gray-50 p-2 rounded">
                {JSON.stringify(selectedSpan.attributes, null, 2)}
              </pre>
            </dd>
            <dt className="text-sm text-gray-500">Events</dt>
            <dd>
              <ul className="space-y-2">
                {selectedSpan.events.map((event: any, index: number) => (
                  <li key={index} className="text-sm">
                    {event.name} - {new Date(event.timestamp).toLocaleTimeString()}
                  </li>
                ))}
              </ul>
            </dd>
          </dl>
        </div>
      )}
    </div>
  );
}; 