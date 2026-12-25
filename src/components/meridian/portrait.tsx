export const portrait = "/meridian/portrait.webp";

// Coordinates trace the full-resolution photo. The mask moves with the picture,
// so the face is always drawn directly from the original, unwarped pixels.
export function Portrait() {
  return (
    <div className="mk-portrait" aria-hidden="true">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <clipPath id="mohit-silhouette" clipPathUnits="objectBoundingBox">
            <path
              transform={`scale(${1 / 1254})`}
              d="M88 1254 Q95 1224 88 1185 L98 1140 114 1040 Q133 944 176 891 Q201 850 243 836 L382 766 448 729 466 699 479 672 486 660 485 598 Q465 574 466 551 Q456 555 450 534 L439 452 Q434 412 456 426 L454 403 449 376 Q442 352 440 317 L435 328 439 306 431 318 434 298 432 304 Q429 274 446 249 L443 251 453 238 Q471 208 511 180 L506 181 Q543 162 575 160 L567 158 Q610 151 644 166 Q668 177 696 203 L723 221 716 216 Q755 246 770 264 L767 257 Q794 283 769 319 Q766 349 756 380 L751 436 Q773 423 775 446 L767 514 Q766 558 746 549 Q740 589 719 618 L719 656 736 681 772 728 811 750 870 773 931 801 1002 836 Q1050 861 1090 946 Q1123 1019 1110 1085 Q1144 1113 1132 1154 L1133 1176 1151 1210 1144 1254 Z"
            />
          </clipPath>
        </defs>
      </svg>
      {/* The loader waits for this exact image to decode. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={portrait}
        alt=""
        fetchPriority="high"
        width="1254"
        height="1254"
        style={{
          clipPath: "url(#mohit-silhouette)",
          width: "100%",
          height: "auto",
        }}
      />
    </div>
  );
}
