// components/DataTable.jsx
import React, { useMemo } from "react";

function DataTable({ data = [] }) {
  if (!data.length) {
    return (
      <div className="p-4 text-gray-500">
        No data available.
      </div>
    );
  }

  // Memoize keys to avoid recalculating on every render
  const keys = useMemo(() => Object.keys(data[0] || {}), [data]);

  return (
    <div className="overflow-auto h-full">
      <table className="min-w-full border-collapse">
        <thead className="sticky top-0 bg-gray-100 z-10">
          <tr>
            {keys.map((key) => (
              <th
                key={key}
                className="border px-3 py-2 text-left text-sm font-semibold"
              >
                {key}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="odd:bg-white even:bg-gray-50"
            >
              {keys.map((key) => (
                <td
                  key={key}
                  className="border px-3 py-2 text-sm whitespace-nowrap"
                >
                  {String(row[key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default React.memo(DataTable);
