import { Icon } from "./Icon.jsx";

export function StatsRow({ reports }) {
  const items = [
    ["Total titik", reports.length, "pin", ""],
    ["Menunggu", reports.filter((r) => r.status === "wait").length, "clock", "orange"],
    ["Terverifikasi", reports.filter((r) => r.status === "verified").length, "shield", "blue"],
    ["Diperbaiki", reports.filter((r) => r.status === "fixed").length, "check", ""],
  ];

  return (
    <>
      {items.map(([label, value, ico, tone]) => (
        <div className="stat" key={label}>
          <span className={`bubble ${tone}`}>
            <Icon name={ico} />
          </span>
          <div>
            <strong>{value}</strong>
            <small>{label}</small>
          </div>
        </div>
      ))}
    </>
  );
}
