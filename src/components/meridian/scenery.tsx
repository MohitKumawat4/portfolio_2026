import type { CSSProperties } from "react";

// Trace the Jaipur skyline in 1800 x 1013 source coordinates. Sharing the
// silhouette keeps the dawn and evening fort aligned at every zoom level.
export function SkylineMask() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: "absolute" }}
    >
      <defs>
        <clipPath id="mk-skyline" clipPathUnits="objectBoundingBox">
          <path
            transform="scale(0.00055555556 0.000987167)"
            d={`M0 1013H1800V412L1790 416L1785 407Q1788 388 1767 383
            L1763 373L1761 383L1752 388Q1746 383 1733 379
            L1729 365L1727 378Q1704 384 1704 401L1700 417
            L1681 424L1699 430V443L1617 441L1616 436L1615 442
            L1598 448L1587 448L1570 462L1566 473L1554 480
            L1564 478V493L1552 495Q1551 486 1546 486
            L1545 482L1544 486L1536 495V501L1527 503
            L1527 488L1535 485L1526 482Q1527 464 1514 462
            L1512 455L1511 462Q1499 464 1499 482L1489 485
            L1498 488L1498 513L1490 515L1496 518V534
            Q1478 528 1474 547L1460 557L1454 558L1440 565L1427 565
            Q1426 550 1416 551L1415 546L1414 551Q1404 551 1403 559
            L1399 560L1404 563V567H1371V554L1379 550L1369 548
            Q1371 527 1356 526L1355 520L1354 526
            Q1339 527 1339 548L1329 550L1338 553L1338 580
            L1330 582L1336 586L1332 655L1317 667L1301 663L1292 666
            L1287 677L1264 678L1264 665L1254 658L1245 661
            L1242 665L1232 654L1224 658L1221 665H1216L1220 669
            L1216 705L1201 708L1196 716L1180 725L1167 743L1156 751
            L1143 751L1128 760L1117 778L1069 788V778L1061 774
            L1051 779V786L1044 790L1042 808L950 860L600 966Z`.replace(
              /\s+/g,
              " ",
            )}
          />
        </clipPath>
      </defs>
    </svg>
  );
}

// Each landscape is already behind its ring before the camera reaches it.
// Index is used for geography, fraction for time of day (including CMS work).
export function Passage({ index, count }: { index: number; count: number }) {
  const dusk = index / Math.max(1, count - 1);
  const style = {
    "--dusk": dusk,
    "--direction": index % 2 ? -1 : 1,
    "--horizon": [0, -6, 4, -3, 2][index % 5] + "%",
  } as CSSProperties;
  return (
    <div className="mk-view" style={style}>
      <div className="mk-landscape">
        <div className="mk-sunset">
          <div className="mk-disc" />
          <div className="mk-range" />
          <div className="mk-rocks" />
        </div>
        {index % 3 === 1 && index !== count - 1 && (
          <div className="mk-pass-fort" />
        )}
        <div className="mk-blue-hour" />
        <div className="mk-first-stars" />
        <div className="mk-valley-mist" />
        {count > 1 && index === count - 1 && (
          <div className="mk-lake">
            <div className="mk-shore" />
          </div>
        )}
      </div>
      <div className="mk-exposure" />
    </div>
  );
}

// One persistent rim for the entire journey, including the turn between scenes.
export function SandstoneRing() {
  return (
    <div className="mk-portal">
      <div className="mk-rim">
        <div className="mk-jaali" />
        <div className="mk-glint" />
        <div className="mk-embers">
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} style={{ transform: `rotate(${i * 137.5}deg)` }}>
              <i
                style={{
                  animationDelay: `-${i * 0.71}s`,
                  animationDuration: `${1.6 + (i % 5) * 0.48}s`,
                }}
              />
            </span>
          ))}
        </div>
      </div>
      <div className="mk-spark" />
    </div>
  );
}

export function Birds() {
  return (
    <svg
      viewBox="0 0 170 80"
      className="mk-birds"
      fill="currentColor"
      aria-hidden="true"
    >
      {[
        [0, 30, 1],
        [32, 18, 0.7],
        [63, 38, 1.1],
        [89, 13, 0.84],
        [95, 53, 0.6],
        [123, 29, 0.68],
        [149, 23, 0.56],
      ].map(([x, y, k], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path
            d="M0 0 Q6 0 10 5 Q14 -1 21 0 Q14 1 11 8 L9 8 Q7 3 0 0Z"
            style={{ animationDelay: `-${i * 0.41}s` }}
          />
        </g>
      ))}
    </svg>
  );
}
