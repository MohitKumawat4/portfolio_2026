"use client";

import { Birds } from "./scenery";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Check,
  Coffee,
  Sunrise,
  X,
  ArrowDownToLine,
} from "lucide-react";
import Script from "next/script";
import type { PortfolioData } from "@/lib/portfolio-data";
import * as analytics from "@/lib/analytics";

function Support() {
  const amounts = [100, 250, 500, 1000];
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Compute active amount (selected preset or custom entry)
  const getAmount = () => selected ?? Number(custom);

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
        <p role="status">Thanks for the coffee!</p>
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

function LakeMorning() {
  return (
    <div className="mk-morning" aria-hidden="true">
      <div className="mk-sunrise" />
      <div className="mk-solar-disc" />
      <Birds />
      <div className="mk-lake-view">
        <div className="mk-aravalli" />
        <div className="mk-morning-mist" />
        <div className="mk-water" />
        <div className="mk-palace">
          <div className="mk-reflection" />
        </div>
        <div className="mk-glimmer" />
      </div>
    </div>
  );
}

export function Contact({ profile, socials }: PortfolioData) {
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const wa = profile.whatsapp_number.replace(/\D/g, "");
  const text = name.trim()
    ? "Hi Mohit! I’m " + name.trim() + ".\n\n" + message.trim()
    : message.trim();
  const composer = useRef<HTMLDialogElement>(null);
  return (
    <footer data-scene="footer" className="mk-end">
      <span className="mk-arrival" id="hire" aria-hidden="true" />
      <span className="mk-arrival" id="contact" aria-hidden="true" />
      <div className="mk-goodbye">
        <section className="mk-postmark">
          <LakeMorning />
          <div className="mk-from">
            <span className="mk-micro">05 &nbsp; / &nbsp; Contact</span>
            <span>
              <Sunrise size={23} strokeWidth={1.45} /> Jaipur, India
            </span>
          </div>
          <h2>
            Say <i>hello.</i>
          </h2>
          <div className="mk-reach">
            <a className="mk-email" href={"mailto:" + profile.email}>
              {profile.email} <ArrowUpRight />
            </a>
            <div className="mk-socials">
              {socials
                .filter(
                  (s) =>
                    s.platform !== "email" &&
                    !(s.platform === "whatsapp" && wa),
                )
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
                      <ArrowUpRight size={14} />
                    </a>
                  ),
                )}
              {wa && (
                <button
                  aria-haspopup="dialog"
                  onClick={() => composer.current?.showModal()}
                >
                  WhatsApp <ArrowUpRight size={14} />
                </button>
              )}
            </div>
            <div className="mk-options">
              <CopyLink label="Copy email" text={profile.email} />
              <a
                href={profile.resume_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Résumé <ArrowDownToLine size={15} />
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
          </div>
        </section>
        <section className="mk-coffee" id="support">
          <div>
            <Coffee size={32} strokeWidth={1.4} />
            <h2>
              Buy me a <i>coffee.</i>
            </h2>
            <p>
              Enjoyed the trip through Jaipur? You can treat me to a coffee
              while I build my next project.
            </p>
          </div>
          <Support />
        </section>
        <div className="mk-colophon">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href="#home">Back to start ↑</a>
        </div>
      </div>
      {wa && (
        <dialog
          className="mk-composer"
          ref={composer}
          aria-label="Message me on WhatsApp"
          onClick={(e) => {
            if (e.target === e.currentTarget) composer.current?.close();
          }}
        >
          <div>
            <form method="dialog">
              <button aria-label="Close">
                <X size={20} />
              </button>
            </form>
            <h3>Say hello on WhatsApp</h3>
            <input
              aria-label="Your name"
              placeholder="Your name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <textarea
              aria-label="Message"
              placeholder="What’s on your mind?"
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
          </div>
        </dialog>
      )}
    </footer>
  );
}
