import { useEffect, useState } from "preact/hooks";
import { formatBytes } from "./utils";

const POLL_INTERVAL_MS = 3000;

function MagnetItem({ magnet, onReady, onRemove }) {
  const [status, setStatus] = useState({ name: magnet.name });
  const [error, setError] = useState("");

  useEffect(() => {
    let timeout;
    const controller = new AbortController();

    const poll = async () => {
      try {
        const response = await fetch(`/magnet/${magnet.id}`, {
          signal: controller.signal,
        });
        if (response.status === 401) {
          window.location.href = "/login";
          return;
        }
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || `HTTP error ${response.status}`);
        }
        setStatus(data);
        if (data.error) {
          setError(data.error);
          return;
        }
        if (data.results) {
          onReady(magnet.id, data.results);
          return;
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setError(error.message);
        return;
      }
      timeout = setTimeout(poll, POLL_INTERVAL_MS);
    };
    poll();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [magnet.id]);

  const progress = status.size
    ? Math.round((status.downloaded / status.size) * 100)
    : null;

  return (
    <div
      className={`relative rounded-box border-l-4 bg-base-100 p-4 shadow-sm ${error ? "border-error bg-error/10" : "border-warning"}`}
    >
      <button
        className="btn btn-ghost btn-xs btn-circle absolute top-2 right-2 text-lg hover:text-error"
        onClick={() => onRemove(magnet.id)}
      >
        ×
      </button>
      <div className="mb-3 pr-8 font-semibold break-words">
        {status.name || magnet.name}
      </div>
      {error ? (
        <div className="text-sm font-bold text-error">{error}</div>
      ) : (
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2">
            <progress
              className="progress progress-warning w-full"
              value={progress ?? undefined}
              max="100"
            />
            {progress !== null && <div className="text-xs">{progress}%</div>}
          </div>
          <div className="text-right text-xs text-base-content/60">
            {status.status ?? "Waiting for AllDebrid..."}
            {status.downloadSpeed > 0 && (
              <span> ({formatBytes(status.downloadSpeed)}/s)</span>
            )}
            {status.seeders > 0 && <span> - {status.seeders} seeders</span>}
          </div>
        </div>
      )}
    </div>
  );
}

export function MagnetList({ magnets, onReady, onRemove }) {
  if (magnets.length === 0) {
    return;
  }

  return (
    <section className="flex flex-col gap-3">
      {magnets.map((magnet) => (
        <MagnetItem
          key={magnet.id}
          magnet={magnet}
          onReady={onReady}
          onRemove={onRemove}
        />
      ))}
    </section>
  );
}
