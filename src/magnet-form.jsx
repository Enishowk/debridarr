import { useState } from "preact/hooks";
import { useStatus } from "./status-box/status-context";

export function MagnetForm({ addMagnet }) {
  const { setStatus } = useStatus();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const magnet = new FormData(form).get("magnet").trim();

    try {
      setLoading(true);
      const response = await fetch("/magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ magnet }),
      });
      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `HTTP error ${response.status}`);
      }
      addMagnet(data);
      form.reset();
    } catch (error) {
      setStatus("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="mb-5 text-2xl font-semibold">Magnet</h2>
      <form className="join w-full" onSubmit={handleSubmit}>
        <input
          type="text"
          className="input join-item w-full"
          name="magnet"
          placeholder="magnet:?xt=urn:btih:..."
          required
        />
        <button
          type="submit"
          className="btn btn-primary join-item w-36"
          disabled={loading}
        >
          {loading ? <span className="loading loading-spinner" /> : "Add"}
        </button>
      </form>
    </section>
  );
}
