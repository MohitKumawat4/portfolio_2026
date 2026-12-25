"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Check,
  Coffee,
  ArrowDownToLine,
} from "lucide-react";
import Script from "next/script";
import type { PortfolioData } from "@/lib/portfolio-data";
import * as analytics from "@/lib/analytics";

function Support() {
  const amounts = [100, 500, 1000, 10000];
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Compute active amount (selected preset or custom entry)
  const getAmount = () => selected || parseInt(custom) || 0;

  // Real-time check if user typed a value below 10
  const customNum = custom.trim() !== "" ? Number(custom) : null;
  const isBelowMin = customNum !== null && !isNaN(customNum) && customNum < 10;

  const handlePay = async () => {
    const amount = getAmount();
    if (!amount || amount < 10) {
      setErrorMessage("Minimum support amount is 10.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setErrorMessage(null);
    analytics.trackSupportClick(amount);
    try {
      const res = await fetch("/api/support/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        setErrorMessage(errorData.error || "Payment failed. Try again.");
        setStatus("error");
        return;
      }
      const { order_id, currency, key_id } = await res.json();
      analytics.trackPaymentInitiated(amount);

      // Initialize Razorpay with public key from response or environment
      const razorpayKey =
        key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
      if (!razorpayKey) {
        setErrorMessage("Payment service key missing. Please try again later.");
        setStatus("error");
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: amount * 100,
        currency,
        name: "Support Mohit",
        description: "Thank you for your support!",
        order_id,
        handler: async (response: Record<string, string>) => {
          try {
            const verifyRes = await fetch("/api/support/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...response, amount }),
            });
            if (!verifyRes.ok) {
              setErrorMessage(
                "Payment verification failed. Please contact support.",
              );
              setStatus("error");
              return;
            }
            analytics.trackPaymentSuccess(amount, order_id);
            setStatus("success");
          } catch {
            setErrorMessage(
              "Could not confirm payment. Please contact me before retrying.",
            );
            setStatus("error");
          }
        },
        modal: { ondismiss: () => setStatus("idle") },
        theme: { color: "#4E85BF" },
      });
      rzp.on("payment.failed", () => {
        setErrorMessage("Payment failed or cancelled. Try again.");
        setStatus("error");
      });
      rzp.open();
    } catch {
      setErrorMessage("Unable to connect to payment gateway. Try again.");
      setStatus("error");
    }
  };

  return (
    <div className="mk-support">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      {status === "success" ? (
        <p>Thank you for your support!</p>
      ) : (
        <>
          <div className="mk-amounts">
            {amounts.map((value) => (
              <button
                key={value}
                aria-pressed={selected === value}
                onClick={() => {
                  setSelected(value);
                  setCustom("");
                }}
              >
                ₹{value.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
          <input
            aria-label="Custom amount in rupees"
            placeholder="Custom amount (₹10 minimum)"
            value={custom}
            type="number"
            min={10}
            max={100000}
            onChange={(e) => {
              setCustom(e.target.value);
              setSelected(null);
            }}
          />
          <button
            className="mk-button"
            onClick={handlePay}
            disabled={
              status === "loading" ||
              !getAmount() ||
              isBelowMin ||
              getAmount() > 100000 ||
              Number(custom) % 1 !== 0
            }
          >
            {status === "loading"
              ? "Opening checkout…"
              : "Support with Razorpay"}{" "}
            <ArrowUpRight size={16} />
          </button>
          {status === "error" && <p role="alert">{errorMessage}</p>}
        </>
      )}
    </div>
  );
}

function CopyLink({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState("idle");
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
          setTimeout(() => setState("idle"), 2400);
        } catch {
          setState("manual");
        }
      }}
    >
      {state === "copied" ? (
        <>
          Copied <Check size={14} />
        </>
      ) : state === "manual" ? (
        text
      ) : (
        <>
          {label} <Copy size={14} />
        </>
      )}
    </button>
  );
}

export function Contact({ profile, projects, socials }: PortfolioData) {
  const [support, setSupport] = useState(false);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const wa = profile.whatsapp_number.replace(/\D/g, "");
  const text = name.trim()
    ? "Hi Mohit! I’m " + name.trim() + ".\n\n" + message.trim()
    : message.trim();
  const destinations = projects.filter(
    (p) => p.live_url && !p.live_url.startsWith("#"),
  );
  return (
    <footer id="hire" data-scene="footer" className="mk-end">
      <div className="mk-night" aria-hidden="true" />
      <div className="mk-orbit" aria-hidden="true">
        <div />
        <span />
      </div>
      <section id="contact">
        <span className="mk-micro mk-label">05 &nbsp; / &nbsp; Contact</span>
        <h2>
          Let’s <i>talk.</i>
        </h2>
        <a className="mk-email" href={"mailto:" + profile.email}>
          {profile.email} <ArrowUpRight />
        </a>
        <div className="mk-options">
          <CopyLink label="Copy email" text={profile.email} />
          <a
            href={profile.resume_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Résumé <ArrowDownToLine size={16} />
          </a>
          {profile.booking_url && (
            <a
              href={profile.booking_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book a call <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </section>
      <div className="mk-channels">
        {wa && (
          <details>
            <summary>Message me on WhatsApp</summary>
            <input
              aria-label="Your name"
              placeholder="Your name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <textarea
              aria-label="Project idea"
              placeholder="Tell me about your project"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <a
              className="mk-button"
              target="_blank"
              rel="noopener noreferrer"
              href={"https://wa.me/" + wa + "?text=" + encodeURIComponent(text)}
              onClick={() =>
                analytics.trackContactFormSubmit(name || "Visitor", "whatsapp")
              }
            >
              Open WhatsApp <ArrowUpRight size={16} />
            </a>
          </details>
        )}
        {destinations.length > 0 && (
          <details>
            <summary>Visit the projects</summary>
            <div className="mk-visit">
              {destinations.map((p) => (
                <a
                  key={p.id}
                  href={p.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.title} <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          </details>
        )}
        <details
          id="support"
          onToggle={(e) => setSupport(e.currentTarget.open)}
        >
          <summary>
            Buy me a coffee <Coffee size={16} />
          </summary>
          {support && <Support />}
        </details>
      </div>
      <div className="mk-colophon">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <div>
          {socials
            .filter((s) => s.platform !== "email")
            .map((s) =>
              s.action === "copy" ? (
                <CopyLink key={s.id} text={s.href} label={s.name} />
              ) : (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.name}
                  <ArrowUpRight size={13} />
                </a>
              ),
            )}
        </div>
        <a href="#home">Back to start ↑</a>
      </div>
    </footer>
  );
}
